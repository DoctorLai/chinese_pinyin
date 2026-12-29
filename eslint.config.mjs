import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";

export default defineConfig([
  globalIgnores(["_site/", "coverage/"]),
  js.configs.recommended,
  {
    rules: {
      eqeqeq: "error",
      "no-var": "error",
      "prefer-const": "error",
    },
  },
  {
    // This code runs on every supported Node.js version, so newer syntax is an error.
    files: [
      "index.js",
      "sample.js",
      "bin/**",
      "data/**",
      "lib/**",
      "scripts/smoke.js",
    ],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: "commonjs",
      globals: globals.node,
    },
  },
  {
    files: ["scripts/**/*.mjs", "test/**/*.js"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["site/**/*.js", "test/app.test.js"],
    languageOptions: { globals: globals.browser },
  },
]);
