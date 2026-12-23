import jwt from "jsonwebtoken";
import {
  ContentPermission,
  GeneralPermission
} from "@lumieducation/h5p-server";
import { isContentId } from "./storage/PostgresS3ContentStorage.js";

export const AUDIENCE = "manifold-h5p";
const SCOPES = ["view", "edit", "admin"];
const COOKIE = "h5p_";

/**
 * Tokens are minted by Rails: HS256, `aud: "manifold-h5p"`, an `exp`, and
 *   sub    the Manifold user id
 *   name   shown in H5P metadata
 *   scope  "view" or "edit" one activity, or "admin" for content types
 *   cid    the activity id; required for view and edit
 *   libraries  true in an "edit" token whose user may also install content
 *          types, by uploading a package that contains them
 */
export function verifyToken(token, secret) {
  try {
    const claims = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      audience: AUDIENCE
    });
    const valid =
      claims.sub &&
      claims.exp &&
      SCOPES.includes(claims.scope) &&
      (claims.scope === "admin" || isContentId(claims.cid));
    return valid ? claims : null;
  } catch {
    return null;
  }
}

function cookieTokens(req) {
  return (req.headers.cookie ?? "")
    .split(/;\s*/)
    .filter(pair => pair.startsWith(COOKIE))
    .map(pair => pair.slice(pair.indexOf("=") + 1));
}

/**
 * Sets `req.user`. Images inside the editor can't send a header or a query
 * parameter, so the editor page also stores its token in a cookie. Cookies only
 * count for reads: anything that changes data needs the token itself, which
 * another site can't supply.
 */
export function authenticate(secret) {
  return (req, res, next) => {
    // The H5P editor client repeats query parameters, so take the first.
    const explicit =
      [].concat(req.query.t ?? [])[0] ??
      req.headers.authorization?.replace(/^Bearer /, "");
    const isRead = req.method === "GET" || req.method === "HEAD";
    const tokens = [
      ...(explicit ? [explicit] : []),
      ...(isRead ? cookieTokens(req) : [])
    ];
    const claims = tokens.map(t => verifyToken(t, secret));
    if (explicit && !claims[0]) {
      res.status(401).json({ error: "Invalid or expired token" });
      return;
    }

    const grants = claims.filter(Boolean);
    const activities = scope =>
      new Set(grants.filter(g => g.scope === scope).map(g => g.cid));
    const editable = activities("edit");
    req.user = {
      id: grants[0]?.sub ?? "anonymous",
      name: grants[0]?.name ?? "",
      email: "",
      type: "local",
      admin: grants.some(g => g.scope === "admin"),
      // Only from the token itself: see above about cookies.
      installer:
        Boolean(explicit) &&
        claims[0].scope === "edit" &&
        claims[0].libraries === true,
      editable,
      viewable: activities("view"),
      token: explicit,
      newContentId: explicit && claims[0].scope === "edit" ? claims[0].cid : null
    };
    next();
  };
}

export function setTokenCookie(res, { cid, exp }, token) {
  res.append(
    "Set-Cookie",
    [
      `${COOKIE}${cid}=${token}`,
      "Path=/",
      `Expires=${new Date(exp * 1000).toUTCString()}`,
      "HttpOnly",
      "Secure",
      "SameSite=None",
      "Partitioned"
    ].join("; ")
  );
}

/** Asks Manifold whether the public may see an activity. Fails closed. */
export function publicViewCheck(urlTemplate, { ttl = 15_000 } = {}) {
  const cache = new Map();
  return async id => {
    if (!urlTemplate || !isContentId(id)) return false;
    const hit = cache.get(id);
    if (hit && hit.expires > Date.now()) return hit.result;
    // Cached because one activity means dozens of requests for its files.
    const result = fetch(urlTemplate.replace(":id", id), {
      redirect: "error",
      signal: AbortSignal.timeout(5000)
    }).then(
      response => response.status === 200,
      () => false
    );
    if (cache.size > 5000) cache.clear();
    cache.set(id, { result, expires: Date.now() + ttl });
    return result;
  };
}

export class PermissionSystem {
  constructor(isPublic) {
    this.isPublic = isPublic;
  }

  async checkForContent(user, permission, id) {
    if (permission === ContentPermission.List) return Boolean(user?.admin);
    if (permission === ContentPermission.Create)
      return Boolean(user?.newContentId);
    if (user?.admin || user?.editable?.has(id)) return true;
    if (permission !== ContentPermission.View) return false;
    return Boolean(user?.viewable?.has(id)) || this.isPublic(id);
  }

  async checkForTemporaryFile(user) {
    return Boolean(user?.editable?.size);
  }

  // Content types are code that runs for every reader, so only admins may add
  // or update them.
  async checkForGeneralAction(user, permission) {
    return (
      Boolean(user?.admin || user?.installer) &&
      [
        GeneralPermission.UpdateAndInstallLibraries,
        GeneralPermission.InstallRecommended
      ].includes(permission)
    );
  }

  // Saving learners' progress is not supported yet.
  async checkForUserData() {
    return false;
  }
}
