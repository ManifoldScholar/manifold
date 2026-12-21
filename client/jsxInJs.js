import { transformWithOxc } from "vite";

// The app writes JSX in .js files, which Vite only parses in .jsx files.

/** Compiles JSX in a .js file, keeping imports as they are. */
export async function compileJsx(code, path) {
  return transformWithOxc(code, path, {
    lang: "jsx",
    jsx: { runtime: "automatic" }
  });
}

/** A Vite plugin that compiles JSX in the app's .js files. */
export default function jsxInJs() {
  return {
    name: "jsx-in-js",
    enforce: "pre",
    transform(code, id) {
      if (!/\.jsx?$/.test(id) || id.includes("node_modules")) return null;
      return compileJsx(code, id);
    }
  };
}
