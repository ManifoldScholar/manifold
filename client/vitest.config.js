import { defineConfig } from "vitest/config";
import aliases from "./aliases.js";
import jsxInJs from "./jsxInJs.js";

// Separate from vite.config.js because React Router's plugin doesn't work in
// Vitest.
const shared = {
  plugins: [jsxInJs()],
  resolve: { alias: aliases }
};

export default defineConfig({
  test: {
    projects: [
      {
        // Loaders, actions, and helpers, as they run on the server
        ...shared,
        test: {
          name: "server",
          environment: "node",
          include: ["app/**/*.test.{js,ts}"],
          setupFiles: ["app/test/setup.js"],
          env: { CLIENT_SERVER_API_URL: "http://api.test" }
        }
      },
      {
        // Components and hooks, in a simulated browser
        ...shared,
        test: {
          name: "browser",
          environment: "jsdom",
          include: ["app/**/*.test.{jsx,tsx}"],
          setupFiles: ["app/test/setup.js", "app/test/setupBrowser.js"],
          env: { CLIENT_SERVER_API_URL: "http://api.test" }
        }
      }
    ]
  }
});
