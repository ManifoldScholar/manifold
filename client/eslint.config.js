import path from "node:path";
import { fixupPluginRules } from "@eslint/compat";
import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import importX, { createNodeResolver } from "eslint-plugin-import-x";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";

const app = path.resolve(import.meta.dirname, "app");

// Keep in step with `resolve.alias` in vite.config.js.
const alias = {
  app: [app],
  lib: [path.join(app, "lib")],
  contexts: [path.join(app, "contexts")],
  components: [path.join(app, "components")],
  helpers: [path.join(app, "lib/helpers")],
  hooks: [path.join(app, "hooks")],
  api: [path.join(app, "lib/api")],
  utils: [path.join(app, "lib/utils")],
  theme: [path.join(app, "theme")]
};

const coreRules = {
  // Off: existing code relies on these, and the team has chosen to allow them.
  "getter-return": "off",
  "no-prototype-builtins": "off",

  "array-callback-return": ["error", { allowImplicit: true }],
  camelcase: ["error", { properties: "never" }],
  "default-case": "error",
  "dot-notation": "error",
  eqeqeq: ["error", "always", { null: "ignore" }],
  "guard-for-in": "error",
  "no-alert": "error",
  "no-await-in-loop": "error",
  "no-console": ["error", { allow: ["debug", "warn", "error"] }],
  "no-eval": "error",
  "no-extend-native": "error",
  "no-implied-eval": "error",
  "no-lonely-if": "error",
  "no-loop-func": "error",
  "no-multi-assign": "error",
  "no-new": "error",
  "no-new-func": "error",
  "no-new-wrappers": "error",
  "no-param-reassign": [
    "error",
    {
      props: true,
      ignorePropertyModificationsFor: [
        // accumulators
        "acc",
        "map",
        "memo",
        "previous",
        "result",
        // objects whose APIs are extended or updated in place
        "context",
        "ctx",
        "e",
        "editor",
        "event",
        "exports",
        "req",
        "res"
      ]
    }
  ],
  "no-return-assign": "error",
  "no-script-url": "error",
  "no-self-compare": "error",
  "no-sequences": "error",
  "no-shadow": "error",
  "no-template-curly-in-string": "error",
  "no-throw-literal": "error",
  "no-unneeded-ternary": "error",
  "no-unused-expressions": ["error", { allowTernary: true }],
  "no-unused-vars": [
    "error",
    {
      args: "after-used",
      argsIgnorePattern: "^_|[iI]gnored",
      ignoreRestSiblings: true,
      // JSX no longer needs React in scope, but most files still import it.
      varsIgnorePattern: "^(_.*|React)$"
    }
  ],
  "no-use-before-define": "error",
  "no-useless-computed-key": "error",
  "no-useless-concat": "error",
  "no-useless-constructor": "error",
  "no-useless-rename": "error",
  "no-useless-return": "error",
  "no-var": "error",
  "object-shorthand": ["error", "always", { avoidQuotes: true }],
  "prefer-const": "error",
  "prefer-object-spread": "error",
  "prefer-rest-params": "error",
  "prefer-spread": "error",
  radix: "error"
};

const reactRules = {
  // Off: props are documented with PropTypes by choice, not everywhere.
  "react/prop-types": "off",
  // Off: reports components returned by functions, which don't need a name.
  "react/display-name": "off",
  // Off: reports every `buttons={[<Button />]}` prop, where the list adds keys.
  "react/jsx-key": "off",

  "react/jsx-boolean-value": "error",
  "react/jsx-fragments": "error",
  "react/no-array-index-key": "error",
  "react/no-this-in-sfc": "error",
  "react/no-typos": "error",
  "react/self-closing-comp": "error",
  "react/void-dom-elements-no-children": "error",

  // The plugin's recommended config also enables the React Compiler's rules.
  // This app doesn't use the compiler.
  "react-hooks/rules-of-hooks": "error",
  "react-hooks/exhaustive-deps": "error"
};

const accessibilityRules = {
  // Off: search dialogs move focus to their input deliberately.
  "jsx-a11y/no-autofocus": "off",
  // Off: videos come from ingested texts, which supply their own tracks.
  "jsx-a11y/media-has-caption": "off",

  "jsx-a11y/lang": "error"
};

const importRules = {
  // Off: the app has about 200 cycles, mostly through `hooks` and `api`.
  "import-x/no-cycle": "off",

  "import-x/export": "error",
  "import-x/extensions": [
    "error",
    "never",
    { ignorePackages: true, pattern: { css: "always", json: "always" } }
  ],
  "import-x/first": "error",
  "import-x/named": "error",
  "import-x/newline-after-import": "error",
  "import-x/no-duplicates": "error",
  "import-x/no-extraneous-dependencies": "error",
  "import-x/no-mutable-exports": "error",
  "import-x/no-self-import": "error",
  "import-x/no-unresolved": "error",
  "import-x/no-useless-path-segments": "error"
};

export default defineConfig([
  globalIgnores([
    ".react-router",
    "build",
    "tmp",
    "router-migration-guides",
    // Third-party code
    "app/components/reader/Annotatable/helpers/text-fragments-polyfill",
    "app/lib/react-router/recursiveFlatRoutes.js"
  ]),
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx}"],
    plugins: {
      "import-x": importX,
      // These two don't support ESLint 10 yet without this wrapper.
      "jsx-a11y": fixupPluginRules(jsxA11y),
      react: fixupPluginRules(react),
      "react-hooks": reactHooks
    },
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } }
    },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    settings: {
      react: { version: "18.3" },
      "import-x/extensions": [".js", ".jsx"],
      "import-x/resolver-next": [
        createNodeResolver({ alias, extensions: [".js", ".jsx", ".json"] })
      ]
    },
    rules: {
      ...react.configs.flat.recommended.rules,
      ...react.configs.flat["jsx-runtime"].rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      ...coreRules,
      ...reactRules,
      ...accessibilityRules,
      ...importRules
    }
  },
  {
    // The server logs to the console, and its build doesn't exist until
    // `pnpm build`.
    files: ["server.js"],
    rules: {
      "import-x/extensions": "off",
      "import-x/no-unresolved": "off",
      "no-console": "off"
    }
  },
  // Turns off rules that would conflict with oxfmt; keep this last.
  prettier
]);
