import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { fixture, startService, token } from "./helpers.js";

let service;
const id = randomUUID();
const edit = (cid = id) => token({ scope: "edit", cid });
const admin = () => token({ scope: "admin" });

const call = (path, { as, ...options } = {}) =>
  fetch(service.url + path, {
    ...options,
    headers: { ...options.headers, ...(as && { Authorization: `Bearer ${as}` }) }
  });
const status = async (...args) => (await call(...args)).status;

const body = greeting =>
  JSON.stringify({
    library: "H5P.GreetingCard1 1.0",
    params: {
      params: { greeting },
      metadata: { title: greeting, license: "U", defaultLanguage: "en" }
    }
  });
const save = (cid, as, greeting = "Hi") =>
  call(`/activities/${cid}`, {
    as,
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: body(greeting)
  });

before(async () => {
  service = await startService();
});
after(() => service.stop());

const hasNoContentTypes = async () =>
  (await (await call(`/activities/${id}/edit`, { as: edit() })).json())
    .noContentTypes;

test("only admins can install content types", async () => {
  assert.equal(await hasNoContentTypes(), true);
  const upload = async as =>
    call("/libraries", { as, method: "POST", body: await fixture("greetingcard.h5p") });
  assert.equal((await upload()).status, 403);
  assert.equal((await upload(edit())).status, 403);
  assert.deepEqual(await service.libraryStorage.getInstalledLibraryNames(), []);

  // The editor's own upload tab must not be a way around that, and says why.
  const refused = await call("/h5p/ajax?action=library-upload", {
    as: edit(),
    method: "POST",
    body: await fixture("greetingcard.h5p")
  });
  assert.match(
    (await refused.json()).message,
    /libraries are not installed on this system: H5P.GreetingCard1/
  );
  assert.deepEqual(await service.libraryStorage.getInstalledLibraryNames(), []);

  // Two at once, to exercise the lock.
  const results = await Promise.all([upload(admin()), upload(admin())]);
  assert.deepEqual(results.map(r => r.status), [200, 200]);
  const list = await (await call("/libraries", { as: admin() })).json();
  assert.deepEqual(list.map(l => l.machineName), ["H5P.GreetingCard1"]);
  assert.equal(await hasNoContentTypes(), false);
});

test("an editor who may install content types can do it by uploading", async () => {
  const { rows } = await service.pool.query("SELECT ubername FROM h5p.libraries");
  await service.pool.query("DELETE FROM h5p.libraries");
  const upload = async as =>
    call(`/h5p/ajax?action=library-upload`, {
      as,
      method: "POST",
      body: await fixture("greetingcard.h5p")
    });
  await upload(token({ scope: "view", cid: id, libraries: true }));
  assert.deepEqual(await service.libraryStorage.getInstalledLibraryNames(), []);
  await upload(token({ scope: "edit", cid: id, libraries: true }));
  const names = await service.libraryStorage.getInstalledLibraryNames();
  assert.equal(names.length, rows.length);
});

test("a new activity takes the id in its token, then updates in place", async () => {
  const first = await save(id, edit());
  assert.equal(first.status, 200);
  assert.equal((await first.json()).contentId, id);
  assert.equal((await save(id, edit(), "Changed")).status, 200);
  assert.deepEqual(await service.contentStorage.listContent(), [id]);
  const model = await (await call(`/activities/${id}/edit`, { as: edit() })).json();
  assert.equal(model.params.greeting, "Changed");
});

test("a token is only good for its own activity and scope", async () => {
  const other = edit(randomUUID());
  assert.equal((await save(id, other)).status, 403);
  assert.equal((await save(id, token({ scope: "view", cid: id }))).status, 403);
  assert.equal((await save(id)).status, 403);
  assert.equal(await status(`/edit/${id}`, { as: other }), 403);
  assert.equal(await status(`/activities/${id}`, { as: other, method: "DELETE" }), 403);
});

test("bad tokens are refused", async () => {
  const claims = { scope: "edit", cid: id };
  for (const bad of [
    "nonsense",
    token(claims, { secret: "x".repeat(40) }),
    token(claims, { audience: "manifold" }),
    token(claims, { expiresIn: -10 }),
    token({ scope: "edit" }),
    token({ scope: "root", cid: id })
  ])
    assert.equal(await status(`/edit/${id}`, { as: bad }), 401);
});

test("a cookie can read but never write", async () => {
  const page = await call(`/edit/${id}?t=${edit()}`);
  const cookie = page.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly; Secure; SameSite=None; Partitioned/);
  assert.equal(
    page.headers.get("content-security-policy"),
    "frame-ancestors http://manifold.test"
  );
  const Cookie = cookie.split(";")[0];
  assert.equal(await status(`/activities/${id}/play`, { headers: { Cookie } }), 200);
  assert.equal(
    await status(`/activities/${id}`, {
      method: "PUT",
      headers: { Cookie, "Content-Type": "application/json" },
      body: body("Forged")
    }),
    403
  );
});

test("the public only sees what Manifold says is published", async () => {
  await service.contentStorage.addFile(
    id,
    "a.txt",
    (await import("node:stream")).Readable.from([Buffer.from("draft")]),
    { id: "1" }
  );
  const paths = [
    `/activities/${id}/play`,
    `/h5p/content/${id}/a.txt`,
    `/h5p/params/${id}`,
    `/h5p/download/${id}`
  ];
  for (const path of paths)
    assert.ok([403, 404].includes(await status(path)), path);
  assert.equal(
    await status(paths[0], { as: token({ scope: "view", cid: id }) }),
    200
  );
  service.published.add(id);
  assert.equal(await status(paths[0]), 200);
  assert.equal(await status(paths[1]), 200);
  assert.equal(await status(paths[3]), 200);
  service.published.delete(id);
  assert.equal(await status(paths[0]), 404);
});

test("the H5P Hub is never contacted unless it is enabled", async t => {
  const requests = [];
  const http = await import("node:http");
  const https = await import("node:https");
  for (const module of [http.default, https.default])
    t.mock.method(module, "request", options => {
      requests.push(options);
      throw new Error("blocked");
    });
  for (const action of ["content-type-cache", "content-hub-metadata-cache"])
    assert.equal(
      await status(`/h5p/ajax?action=${action}`, { as: edit() }),
      200,
      action
    );
  assert.deepEqual(requests, []);
});

test("deleting removes the activity", async () => {
  assert.equal(await status(`/activities/${id}`, { as: edit(), method: "DELETE" }), 204);
  assert.deepEqual(await service.contentStorage.listContent(), []);
});
