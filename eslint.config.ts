import vue from "eslint-plugin-vue";
import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["**/node_modules/**", "**/dist/**", "**/.types/**"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...vue.configs["flat/essential"],
  {
    files: ["packages/vue/**/*.vue"],
    languageOptions: {
      globals: {...globals.browser, FocusOptions: "readonly"},
      parserOptions: {parser: tseslint.parser},
    },
    rules: {"vue/multi-word-component-names": "off"},
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  },
  {
    files: ["packages/core/src/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^(?!\\.\\.?/)",
              message:
                "Core modules must stay independent of runtime packages.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["**/scripts/**/*.mjs"],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
);
