import { compileJsx as compile } from "./jsxInJs.js";

// Knip doesn't parse JSX in .js files, so it would miss whatever those files
// use. Compile it first, as vite.config.js does. (Line numbers in reports refer
// to the compiled code.)
const compileJsx = async (code, path) => (await compile(code, path)).code;

export default {
  project: ["app/**/*.{js,jsx,ts,tsx}", "*.js"],
  ignore: [
    // Kept for when the interface is available in more than one language
    "app/components/global/LanguageSelect/**",
    "app/components/global/atomic/form/**"
  ],
  ignoreDependencies: [
    // The API runs it to convert Word documents
    "mammoth"
  ],
  asyncCompilers: { js: compileJsx }
};
