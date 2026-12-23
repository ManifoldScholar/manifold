import os from "node:os";
import { rm } from "node:fs/promises";
import express from "express";
import fileUpload from "express-fileupload";
import { ContentPermission, H5pError } from "@lumieducation/h5p-server";
import { h5pAjaxExpressRouter } from "@lumieducation/h5p-express";
import { authenticate, setTokenCookie, verifyToken } from "./auth.js";
import { translate } from "./messages.js";
import { isContentId } from "./storage/PostgresS3ContentStorage.js";
import { CLIENT_PATH, CORE_PATH, EDITOR_PATH } from "./h5p.js";

const page = (kind, id, origin) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="referrer" content="no-referrer">
<title>H5P activity</title>
<style>body{margin:0;font-family:sans-serif}p:empty{display:none}</style>
</head>
<body data-activity="${id}" data-manifold-origin="${origin}">
<script src="/client/${kind}.js"></script>
</body>
</html>`;

export function createApp({ config, h5p, pool, permissionSystem }) {
  const { editor, player, contentStorage } = h5p;
  const app = express();
  app.disable("x-powered-by");

  app.get("/health", async (req, res) => {
    await pool.query("SELECT 1");
    res.json({ ok: true });
  });
  app.use("/client", express.static(CLIENT_PATH));

  app.use(authenticate(config.secret));
  app.use((req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    // The H5P router expects a translate function and a language.
    req.t = translate;
    req.language = "en";
    next();
  });
  app.param("id", (req, res, next, id) =>
    isContentId(id) ? next() : res.status(404).json({ error: "Not found" })
  );

  const only = test => (req, res, next) =>
    test(req) ? next() : res.status(403).json({ error: "Forbidden" });
  const canEdit = only(req => req.user.editable.has(req.params.id));
  const adminOnly = only(req => req.user.admin);

  // Pages, shown in iframes by Manifold.
  app.get("/edit/:id", canEdit, (req, res) => {
    const claims = verifyToken(req.user.token, config.secret);
    if (claims) setTokenCookie(res, claims, req.user.token);
    res
      .set("Content-Security-Policy", `frame-ancestors ${config.manifoldOrigin}`)
      .set("Cache-Control", "no-store")
      .send(page("edit", req.params.id, config.manifoldOrigin));
  });
  app.get("/embed/:id", (req, res) => {
    const claims = verifyToken(req.user.token, config.secret);
    if (claims?.cid) setTokenCookie(res, claims, req.user.token);
    res.send(page("embed", req.params.id, config.manifoldOrigin));
  });

  // Data for those pages.
  app.get("/activities/:id/play", async (req, res) => {
    res.json(await player.render(req.params.id, req.user, "en"));
  });
  app.get("/activities/:id/edit", canEdit, async (req, res) => {
    const { id } = req.params;
    const exists = await contentStorage.contentExists(id);
    const model = await editor.render(exists ? id : undefined, "en", req.user);
    if (!exists) {
      const installed = await h5p.libraryStorage.getInstalledLibraryNames();
      res.json({ ...model, noContentTypes: installed.length === 0 });
      return;
    }
    const { library, params } = await editor.getContent(id, req.user);
    res.json({ ...model, library, ...params });
  });
  app.put(
    "/activities/:id",
    canEdit,
    express.json({ limit: "20mb" }),
    async (req, res) => {
      const { id } = req.params;
      const { library, params } = req.body ?? {};
      if (!library || !params?.params || !params?.metadata) {
        res.status(400).json({ error: "Malformed request" });
        return;
      }
      const exists = await contentStorage.contentExists(id);
      const saved = await editor.saveOrUpdateContentReturnMetaData(
        // A new activity takes the id in the token: see `newId` in h5p.js.
        exists ? id : undefined,
        params.params,
        params.metadata,
        library,
        req.user
      );
      res.json({ contentId: saved.id, metadata: saved.metadata });
    }
  );
  app.delete("/activities/:id", async (req, res) => {
    await editor.deleteContent(req.params.id, req.user);
    res.status(204).end();
  });

  const uploads = fileUpload({
    useTempFiles: true,
    tempFileDir: os.tmpdir(),
    limits: { fileSize: editor.config.maxTotalSize },
    abortOnLimit: true
  });
  const removeUploads = (req, res, next) => {
    res.on("close", () => {
      for (const file of Object.values(req.files ?? {}).flat())
        rm(file.tempFilePath, { force: true }).catch(() => {});
    });
    next();
  };

  // Content types.
  app.get("/libraries", adminOnly, async (req, res) => {
    const names = await h5p.libraryStorage.getInstalledLibraryNames();
    const libraries = await Promise.all(
      names.map(name => h5p.libraryStorage.getLibrary(name))
    );
    res.json(
      libraries
        .filter(library => library.runnable)
        .map(({ title, machineName, majorVersion, minorVersion, patchVersion }) => ({
          title,
          machineName,
          version: `${majorVersion}.${minorVersion}.${patchVersion}`
        }))
    );
  });
  app.post("/libraries", adminOnly, uploads, removeUploads, async (req, res) => {
    const file = req.files?.h5p;
    if (!file || Array.isArray(file)) {
      res.status(400).json({ error: "Send one .h5p file in the h5p field" });
      return;
    }
    const { installedLibraries } = await editor.uploadPackage(
      file.tempFilePath,
      req.user,
      { onlyInstallLibraries: true }
    );
    res.json({
      changed: installedLibraries.filter(library => library.type !== "none").length
    });
  });

  // Endpoints and files used by H5P's own client code. Only signed-in editors
  // get as far as having an upload parsed.
  app.post(
    "/h5p/ajax",
    only(req => req.user.admin || req.user.editable.size > 0),
    uploads,
    removeUploads,
    express.json({ limit: "20mb" }),
    express.urlencoded({ extended: true, limit: "20mb" })
  );
  // Some activities ask for saved progress even though saving it is off.
  app.get("/h5p/contentUserData/*path", (req, res) =>
    res.json({ success: true, data: false })
  );
  // Not every version of Lumi's library checks this one itself.
  app.get("/h5p/download/:id", async (req, res, next) => {
    const allowed = await permissionSystem.checkForContent(
      req.user,
      ContentPermission.View,
      req.params.id
    );
    if (allowed) next();
    else res.status(404).json({ error: "Not found" });
  });
  app.use(
    "/h5p",
    h5pAjaxExpressRouter(
      editor,
      CORE_PATH,
      EDITOR_PATH,
      { routeContentUserData: false, routeFinishedData: false },
      "en"
    )
  );

  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    const status =
      (error instanceof H5pError && error.httpStatusCode) || error.status || 500;
    if (status >= 500) console.error(error);
    const message =
      error instanceof H5pError
        ? translate(error.errorId, error.replacements)
        : error.message;
    res
      .status(status)
      .json({ error: status >= 500 ? "Something went wrong" : message });
  });
  return app;
}
