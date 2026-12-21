import { reactRouter } from "@react-router/dev/vite";
import babel from "vite-plugin-babel";
import { defineConfig, loadEnv, transformWithEsbuild } from "vite";
import path from "path";
import fs from "node:fs/promises";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Plugin to transform JSX in .js files BEFORE import analysis
function jsxInJsPlugin() {
  return {
    name: "jsx-in-js",
    enforce: "pre",
    async transform(code, id) {
      // Process .js and .jsx files that aren't in node_modules
      if (!/\.(js|jsx)$/.test(id) || id.includes("node_modules")) {
        return null;
      }

      // Use esbuild to transform JSX
      return transformWithEsbuild(code, id, {
        loader: "jsx",
        jsx: "automatic"
      });
    }
  };
}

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

// CommonJS packages whose default export Node can't see when the dev server
// leaves them external. Vite converts them instead.
const ssrInteropDeps = [
  "react-text-mask",
  "text-mask-addons/dist/createNumberMask"
];

export default defineConfig(({ command, mode }) => {
  if (command === "serve") loadDevEnvironment(mode);

  return {
    assetsInclude: ["**/*.woff", "**/*.woff2"],
    plugins: [
      jsxInJsPlugin(),
      reactRouter(),
      babel({
        filter: /\.(js|jsx)$/,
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
      alias: {
        app: path.resolve(__dirname, "app"),
        lib: path.resolve(__dirname, "app/lib"),
        contexts: path.resolve(__dirname, "app/contexts"),
        components: path.resolve(__dirname, "app/components"),
        helpers: path.resolve(__dirname, "app/lib/helpers"),
        hooks: path.resolve(__dirname, "app/hooks"),
        api: path.resolve(__dirname, "app/lib/api"),
        utils: path.resolve(__dirname, "app/lib/utils"),
        theme: path.resolve(__dirname, "app/theme")
      }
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
      esbuildOptions: {
        // The loader map REPLACES esbuild defaults rather than merging, so
        // the .jsx/.ts/.tsx entries are required even though they look
        // tautological — without them, those extensions fall through to the
        // unknown-extension fallback ("js") and fail to parse.
        loader: {
          ".js": "jsx",
          ".jsx": "jsx",
          ".ts": "ts",
          ".tsx": "tsx"
        },
        // The optimizeDeps scanner runs its own bare esbuild that does not
        // honor the loader option for files it parses while crawling for
        // imports — only for files it loads. This plugin forces app .js
        // files (not node_modules) to be loaded as JSX during the scan,
        // eliminating "JSX syntax not enabled" noise on cold-cache startup.
        plugins: [
          {
            name: "load-app-js-as-jsx",
            setup(build) {
              build.onLoad(
                { filter: /\.jsx?$/, namespace: "file" },
                async args => {
                  if (args.path.includes("/node_modules/")) return null;
                  return {
                    loader: "jsx",
                    contents: await fs.readFile(args.path, "utf8")
                  };
                }
              );
            }
          }
        ]
      }
    },
    environments: {
      ssr: {
        resolve: {
          // The server build must bundle its dependencies rather than leave them
          // external: several (reakit/Menu among them) rely on directory imports
          // that Node's ESM resolver rejects, so an externalized SSR build fails
          // at request time on those routes while still building cleanly.
          //
          // `command` rather than `isSsrBuild`: under future.v8_viteEnvironmentApi
          noExternal:
            command === "build"
              ? true
              : ["styled-components", "react-text-mask", "text-mask-addons"]
        },
        optimizeDeps: { include: ssrInteropDeps },
        build: { sourcemap: true }
      }
    },
    build: {
      chunkSizeWarningLimit: 1500
    },
    ...(command === "serve" ? { server: devServerConfig() } : {})
  };
});
