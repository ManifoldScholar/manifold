import path from "node:path";

const app = path.resolve(import.meta.dirname, "app");

/** Import aliases, shared by Vite, Vitest, and ESLint. */
export default {
  app,
  lib: path.join(app, "lib"),
  contexts: path.join(app, "contexts"),
  components: path.join(app, "components"),
  helpers: path.join(app, "lib/helpers"),
  hooks: path.join(app, "hooks"),
  api: path.join(app, "lib/api"),
  utils: path.join(app, "lib/utils"),
  theme: path.join(app, "theme")
};
