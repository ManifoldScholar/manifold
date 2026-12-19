/* eslint-disable no-console */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequestHandler } from "@react-router/express";
import compression from "compression";
import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import morgan from "morgan";

// eslint-disable-next-line import/no-unresolved, import/extensions
import * as build from "./build/server/index.js";

const SHUTDOWN_TIMEOUT = 10000;

const enabled = value => /^(true|1)$/i.test(value ?? "");

const {
  CLIENT_SERVER_PORT,
  CLIENT_SERVER_SOCKET,
  CLIENT_SERVER_API_URL,
  CLIENT_SERVER_PROXIES,
  CLIENT_URL,
  DOMAIN,
  ENFORCE_CANONICAL_DOMAIN,
  SSL_ENABLED
} = process.env;

const defaultUrl = `${enabled(SSL_ENABLED) ? "https" : "http"}://${DOMAIN}`;
const clientUrl = CLIENT_URL || defaultUrl;
const apiUrl = CLIENT_SERVER_API_URL || defaultUrl;

const assets = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "build/client"
);

const app = express();

app.disable("x-powered-by");
// Actions compare the Origin header with the request's host, so use the
// visitor's original host and protocol when a proxy reports them.
app.set("trust proxy", true);

app.get("/up", (req, res) => {
  res.type("text/plain").send("OK");
});

app.use(morgan("combined"));

// Generally the API is reached through a reverse proxy instead.
if (enabled(CLIENT_SERVER_PROXIES)) {
  app.use(
    createProxyMiddleware(["/system", "/api/proxy"], {
      target: apiUrl,
      changeOrigin: true,
      logLevel: "warn"
    })
  );
}

app.use(compression());

app.use(
  "/assets",
  express.static(path.join(assets, "assets"), { immutable: true, maxAge: "1y" })
);
app.use(express.static(assets, { index: false, maxAge: "1h" }));
// Earlier releases served these files from /static. Keep those URLs working for
// emails that have already been sent.
app.use("/static", express.static(assets, { index: false, maxAge: "1h" }));

const site = new URL(clientUrl);

// Actions fail unless the request's scheme, host, and port match its Origin.
// Restore the visitor's host in full, since React Router would otherwise add
// the port from an internal `Host`, and use this site's scheme when a proxy
// handles HTTPS without saying so.
app.use((req, res, next) => {
  const originalHost = req
    .get("x-forwarded-host")
    ?.split(",")[0]
    .trim();
  if (originalHost) req.headers.host = originalHost;
  if (req.headers.host === site.host) {
    req.headers["x-forwarded-proto"] ??= site.protocol.slice(0, -1);
  }
  next();
});

if (enabled(ENFORCE_CANONICAL_DOMAIN)) {
  app.use((req, res, next) => {
    const host = (req.headers.host ?? "").replace(/:\d+$/, "");
    if (host.toLowerCase() === site.hostname) return next();
    // Not `new URL(req.url, …)`: a path like //example.com would change host.
    return res.redirect(302, `${site.origin}${req.originalUrl}`);
  });
}

// The client forwards this to the API; see app/lib/middleware/clientIp.server.js
app.use((req, res, next) => {
  req.headers["x-forwarded-for"] ??= req.socket.remoteAddress;
  next();
});

app.use(createRequestHandler({ build, mode: "production" }));

const servers = [];

function listen(address, onListening) {
  const server = http.createServer(app);
  server.listen(address, () => {
    console.log(`Manifold client is listening on ${address}`);
    if (onListening) onListening();
  });
  servers.push(server);
}

if (CLIENT_SERVER_SOCKET) {
  fs.rmSync(CLIENT_SERVER_SOCKET, { force: true });
  listen(CLIENT_SERVER_SOCKET, () => fs.chmodSync(CLIENT_SERVER_SOCKET, 0o777));
}
if (CLIENT_SERVER_PORT || !CLIENT_SERVER_SOCKET) {
  listen(parseInt(CLIENT_SERVER_PORT, 10) || 3000);
}

function shutdown(signal) {
  console.log(`Received ${signal}; finishing open requests`);
  servers.forEach(server => server.close());
  setTimeout(() => process.exit(0), SHUTDOWN_TIMEOUT).unref();
}

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));
