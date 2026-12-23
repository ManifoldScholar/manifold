import pg from "pg";
import { loadConfig } from "./config.js";
import { migrate } from "./storage/schema.js";
import { createH5P } from "./h5p.js";
import { createApp } from "./app.js";
import { PermissionSystem, publicViewCheck } from "./auth.js";

const config = loadConfig();
const pool = new pg.Pool({ connectionString: config.databaseUrl, max: 10 });
pool.on("error", error => console.error(error));

await migrate(pool);
const permissionSystem = new PermissionSystem(
  publicViewCheck(config.viewCheckUrl)
);
const h5p = await createH5P({ config, pool, permissionSystem });
const app = createApp({ config, h5p, pool, permissionSystem });
const server = app.listen(config.port, () =>
  console.log(`H5P service listening on ${config.port}`)
);

const stop = () =>
  server.close(async () => {
    await Promise.all([pool.end(), h5p.lockProvider.end()]);
    process.exit(0);
  });
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
