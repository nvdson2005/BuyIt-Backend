import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    // Exclude config files from commonjs rule
    files: ["**/*.{js,mjs,cjs}"],
    ignores: ["eslint.config.mjs"],  // Ignore the config file itself
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.es2021
      },
      sourceType: "commonjs",
      ecmaVersion: 2021
    },
    rules: {
      ...js.configs.recommended.rules,
      "no-undef": "error",
      "no-unused-vars": ["warn", { "argsIgnorePattern": "^_" }]
    },
  },
  {
    // Separate config for .mjs files (like this config file)
    files: ["**/*.mjs"],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.es2021
      },
      sourceType: "module",
      ecmaVersion: 2021
    }
  },
  {
    // Config for test files - allow ES modules
    files: ["tests/**/*.js"],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.es2021
      },
      sourceType: "module",
      ecmaVersion: 2021
    },
    rules: {
      ...js.configs.recommended.rules,
      "no-undef": "error",
      "no-unused-vars": ["warn", { "argsIgnorePattern": "^_" }]
    }
  }
]);
