import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { text } from "node:stream/consumers";
import { startService } from "./helpers.js";
import { PostgresLockProvider } from "../src/storage/postgres.js";
import PostgresS3ContentStorage from "../src/storage/PostgresS3ContentStorage.js";
import { prefixedS3 } from "../src/storage/s3.js";

let service;
let storage;
let libraries;
const user = { id: "1" };
const name = (machineName, majorVersion = 1, minorVersion = 0) => ({
  machineName,
  majorVersion,
  minorVersion
});
const metadata = (main, extra = {}) => ({
  title: "T",
  mainLibrary: main,
  preloadedDependencies: [name(main)],
  ...extra
});
const file = body => Readable.from([Buffer.from(body)]);

before(async () => {
  service = await startService();
  const { config, pool } = service;
  storage = new PostgresS3ContentStorage(
    prefixedS3(config.s3, "content/"),
    pool,
    { s3Bucket: config.bucket }
  );
  libraries = service.libraryStorage;
});
after(() => service.stop());

test("parameters survive a round trip exactly", async () => {
  // A null character is legal JSON, but Postgres' jsonb type refuses it.
  const parameters = { z: 1, a: "é\u0000😀", nested: [{ b: null }] };
  const id = await storage.addContent(metadata("H5P.A"), parameters, user);
  const loaded = await storage.getParameters(id);
  assert.deepEqual(loaded, parameters);
  assert.deepEqual(Object.keys(loaded), ["z", "a", "nested"]);
});

test("updating content that was never saved is an error", async () => {
  await assert.rejects(
    storage.addContent(metadata("H5P.A"), {}, user, randomUUID()),
    { httpStatusCode: 404 }
  );
});

test("ids that aren't UUIDs are missing rather than errors", async () => {
  assert.equal(await storage.contentExists("../../etc"), false);
  await assert.rejects(storage.getMetadata("1"), { httpStatusCode: 404 });
});

test("files sit under the content prefix and go with the content", async () => {
  const id = await storage.addContent(metadata("H5P.A"), {}, user);
  const other = await storage.addContent(metadata("H5P.A"), {}, user);
  await storage.addFile(id, "images/a.txt", file("hello"), user);
  await storage.addFile(other, "images/a.txt", file("other"), user);

  const { s3, config } = service;
  const keys = async () =>
    ((await s3.listObjectsV2({ Bucket: config.bucket })).Contents ?? []).map(
      o => o.Key
    );
  assert.ok((await keys()).includes(`content/${id}/images/a.txt`));
  assert.deepEqual(await storage.listFiles(id, user), ["images/a.txt"]);
  assert.equal(
    await text(await storage.getFileStream(id, "images/a.txt", user, 1, 3)),
    "ell"
  );

  await storage.deleteContent(id);
  assert.equal(await storage.contentExists(id), false);
  assert.deepEqual(await keys(), [`content/${other}/images/a.txt`]);
});

test("content survives if its files can't be deleted", async () => {
  const id = await storage.addContent(metadata("H5P.A"), {}, user);
  const broken = new PostgresS3ContentStorage(
    { listObjectsV2: () => Promise.reject(new Error("S3 is down")) },
    service.pool,
    { s3Bucket: "x" }
  );
  await assert.rejects(broken.deleteContent(id));
  assert.equal(await storage.contentExists(id), true);
});

test("usage separates main libraries from dependencies", async () => {
  await storage.addContent(metadata("H5P.Main"), {}, user);
  await storage.addContent(
    metadata("H5P.Other", { dynamicDependencies: [name("H5P.Main")] }),
    {},
    user
  );
  assert.deepEqual(await storage.getUsage(name("H5P.Main")), {
    asMainLibrary: 1,
    asDependency: 1
  });
  assert.deepEqual(await storage.getUsage(name("H5P.Main", 2)), {
    asMainLibrary: 0,
    asDependency: 0
  });
});

test("libraries keep `restricted` through an update", async () => {
  const library = { ...name("H5P.Lib"), patchVersion: 1, title: "Lib", runnable: 1 };
  await libraries.addLibrary(library, true);
  await assert.rejects(libraries.addLibrary(library, false));
  const updated = await libraries.updateLibrary({ ...library, patchVersion: 2 });
  assert.equal(updated.patchVersion, 2);
  assert.equal(updated.restricted, true);
  assert.equal(
    await libraries.updateAdditionalMetadata(library, { restricted: true }),
    false
  );
  const json = await libraries.getFileAsJson(library, "library.json");
  assert.equal(json.patchVersion, 2);
});

test("an editor widget's dependency on its content type isn't counted", async () => {
  const type = { ...name("H5P.Type"), editorDependencies: [name("H5PEditor.Type")] };
  const widget = {
    ...name("H5PEditor.Type"),
    preloadedDependencies: [name("H5P.Type"), name("H5P.Lib")]
  };
  await libraries.addLibrary(type, false);
  await libraries.addLibrary(widget, false);
  assert.deepEqual(await libraries.getAllDependentsCount(), {
    "H5PEditor.Type-1.0": 1,
    "H5P.Lib-1.0": 1
  });
});

test("a lock excludes others, times out, and is released", async () => {
  const locks = new PostgresLockProvider(service.config.databaseUrl);
  const rival = new PostgresLockProvider(service.config.databaseUrl);
  after(() => Promise.all([locks.end(), rival.end()]));
  const options = { timeout: 100, maxOccupationTime: 5000 };
  let finish;
  const first = locks.acquire(
    "k",
    () => new Promise(resolve => (finish = resolve)),
    options
  );
  while (!finish) await new Promise(resolve => setTimeout(resolve, 5));
  // Both in the same process and from another one.
  for (const other of [locks, rival])
    await assert.rejects(other.acquire("k", async () => {}, options), {
      message: "timeout"
    });
  finish("done");
  assert.equal(await first, "done");

  await assert.rejects(
    locks.acquire("k", () => new Promise(() => {}), {
      timeout: 100,
      maxOccupationTime: 50
    }),
    { message: "occupation-time-exceeded" }
  );
  assert.equal(await rival.acquire("k", async () => "ok", options), "ok");
});

test("many nested locks don't deadlock", async () => {
  // This is how a package with many libraries is installed.
  const { lockProvider } = service;
  const options = { timeout: 5000, maxOccupationTime: 5000 };
  const results = await Promise.all(
    Array.from({ length: 60 }, (_, i) =>
      lockProvider.acquire(
        `outer:${i}`,
        () => lockProvider.acquire(`inner:${i}`, async () => i, options),
        options
      )
    )
  );
  assert.equal(results.length, 60);
});
