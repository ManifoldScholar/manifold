import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import jwt from "jsonwebtoken";
import pg from "pg";
import { S3 } from "@aws-sdk/client-s3";
import { loadConfig } from "../src/config.js";
import { migrate } from "../src/storage/schema.js";
import { deletePrefix } from "../src/storage/s3.js";
import { createH5P } from "../src/h5p.js";
import { createApp } from "../src/app.js";
import { AUDIENCE, PermissionSystem, publicViewCheck } from "../src/auth.js";

const SECRET = "test-secret-test-secret-test-secret!";

const listen = handler =>
  new Promise(resolve => {
    const server = createServer(handler).listen(0, () =>
      resolve({ server, url: `http://localhost:${server.address().port}` })
    );
  });

/** Runs the whole service against real Postgres and S3, which it empties. */
export async function startService() {
  const published = new Set();
  const manifold = await listen((req, res) => {
    res.statusCode = published.has(req.url.slice(1)) ? 200 : 404;
    res.end();
  });

  const config = loadConfig({
    DATABASE_URL:
      process.env.TEST_DATABASE_URL ??
      "postgres://postgres:postgres@localhost:5432/h5p_test",
    H5P_BUCKET: "h5p-test",
    H5P_TOKEN_SECRET: SECRET,
    H5P_MANIFOLD_ORIGIN: "http://manifold.test",
    H5P_VIEW_CHECK_URL: `${manifold.url}/:id`,
    S3_ENDPOINT: process.env.S3_ENDPOINT ?? "http://localhost:13115",
    S3_ACCESS_KEY_ID: process.env.S3_ACCESS_KEY_ID ?? "manifold",
    S3_SECRET_ACCESS_KEY:
      process.env.S3_SECRET_ACCESS_KEY ?? "manifold-dev-secret"
  });
  const pool = new pg.Pool({ connectionString: config.databaseUrl });
  const s3 = new S3(config.s3);

  await pool.query("DROP SCHEMA IF EXISTS h5p CASCADE");
  await Promise.all([migrate(pool), migrate(pool)]);
  await s3.createBucket({ Bucket: config.bucket }).catch(() => {});
  await deletePrefix(s3, config.bucket, "");

  const permissionSystem = new PermissionSystem(
    publicViewCheck(config.viewCheckUrl, { ttl: 0 })
  );
  const h5p = await createH5P({ config, pool, permissionSystem });
  const service = await listen(
    createApp({ config, h5p, pool, permissionSystem })
  );

  return {
    ...h5p,
    config,
    pool,
    s3,
    published,
    url: service.url,
    async stop() {
      service.server.close();
      service.server.closeAllConnections();
      manifold.server.close();
      manifold.server.closeAllConnections();
      await Promise.all([pool.end(), h5p.lockProvider.end()]);
    }
  };
}

export const token = (claims, { secret = SECRET, ...options } = {}) =>
  jwt.sign({ sub: "user-1", name: "Test", ...claims }, secret, {
    audience: AUDIENCE,
    expiresIn: "5m",
    ...options
  });

export async function fixture(name) {
  const file = path.join(import.meta.dirname, "fixtures", name);
  const form = new FormData();
  form.append("h5p", new Blob([await readFile(file)]), name);
  return form;
}
