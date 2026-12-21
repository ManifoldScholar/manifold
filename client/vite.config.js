import { reactRouter } from "@react-router/dev/vite";
import babel from "vite-plugin-babel";
import { defineConfig, loadEnv } from "vite";
import path from "path";
import fs from "node:fs/promises";
import { fileURLToPath } from "url";
import aliases from "./aliases.js";
import jsxInJs from "./jsxInJs.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The app reads its configuration from the environment at runtime (see
// app/lib/config.js), so load the .env files for the dev server. Variables that
// are already set take precedence.
function loadDevEnvironment(mode) {
  const prefixes = ["CLIENT_", "DEV_SERVER_", "DOMAIN", "SSL_ENABLED"];
  Object.assign(process.env, loadEnv(mode, __dirname, prefixes));
}

function devServerConfig() {
  const {
    CLIENT_SERVER_API_URL,
    CLIENT_SERVER_PORT,
    DEV_SERVER_HOST,
    DEV_SERVER_POLL,
    DOMAIN
  } = process.env;

  const proxy = { target: CLIENT_SERVER_API_URL, changeOrigin: true };

  return {
    host: DEV_SERVER_HOST || "localhost",
    port: parseInt(CLIENT_SERVER_PORT, 10),
    strictPort: true,
    allowedHosts: DOMAIN ? [DOMAIN] : [],
    watch: { usePolling: DEV_SERVER_POLL === "true" },
    proxy: { "/api": proxy, "/system": proxy, "/auth": proxy }
  };
}

export default defineConfig(({ command, mode }) => {
  if (command === "serve") loadDevEnvironment(mode);

  return {
    assetsInclude: ["**/*.woff", "**/*.woff2"],
    plugins: [
      jsxInJs(),
      reactRouter(),
      babel({
        include: /\.(js|jsx)$/,
        exclude: [/node_modules/],
        babelConfig: {
          babelrc: false,
          configFile: false,
          plugins: [
            [
              "babel-plugin-styled-components",
              {
                displayName: true,
                fileName: true,
                ssr: true,
                pure: true,
                meaninglessFileNames: ["index", "styles"]
              }
            ]
          ]
        }
      })
    ],
    resolve: {
      alias: aliases
    },
    optimizeDeps: {
      include: [
        "styled-components",
        "@emotion/is-prop-valid",
        "lodash-es",
        "date-fns",
        "date-fns/locale/en-US",
        "recharts",
        "react-ace",
        "slate"
      ],
      rolldownOptions: {
        // The scanner that crawls the app for imports has to read app .js
        // files as JSX, or a cold start logs "JSX syntax not enabled".
        plugins: [
          {
            name: "load-app-js-as-jsx",
            async load(id) {
              if (!/\.jsx?$/.test(id) || id.includes("/node_modules/"))
                return null;
              return { code: await fs.readFile(id, "utf8"), moduleType: "jsx" };
            }
          }
        ]
      }
    },
    environments: {
      ssr: {
        resolve: {
          // The server build must bundle its dependencies rather than leave them
          // external: some rely on directory imports
          // that Node's ESM resolver rejects, so an externalized SSR build fails
          // at request time on those routes while still building cleanly.
          //
          // `command` rather than `isSsrBuild`, which the Vite Environment API
          // build path that React Router uses doesn't set for this environment.
          noExternal: command === "build" ? true : ["styled-components"]
        },
        build: { sourcemap: true }
      }
    },
    build: {
      chunkSizeWarningLimit: 1500
    },
    ...(command === "serve" ? { server: devServerConfig() } : {})
  };
});
