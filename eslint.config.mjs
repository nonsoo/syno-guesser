import perfectionist from "eslint-plugin-perfectionist";
import { dirname } from "path";
import { fileURLToPath } from "url";

import prettier from "eslint-config-prettier";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";

import { defineConfig, globalIgnores } from "eslint/config";

import tseslint, { parser } from "typescript-eslint";

import nextPlugin from "@next/eslint-plugin-next";
import noLiveClockInTests from "./utils/eslint/rules/no-live-clock-in-tests.mjs";
import noReactClassComponents from "./utils/eslint/rules/no-react-class-components.mjs";
import preferProjectAlias from "./utils/eslint/rules/prefer-project-alias.mjs";
import projectCssModules from "./utils/eslint/rules/project-css-modules.mjs";
import zustandStoreBoundaries from "./utils/eslint/rules/zustand-store-boundaries.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig([
  globalIgnores([
    "node_modules",
    "dist",
    "build",
    "coverage",
    "public",
    "scripts",
    "test",
    "tests",
    "tmp",
    "vendor",
    ".next",
    ".vercel",
    "next-env.d.ts",
    "prisma/seed.ts",
    "generated/**",
  ]),
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser,
      parserOptions: {
        project: "./tsconfig.json",
        tsconfigRootDir: __dirname,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      perfectionist,
      react,
      "@next/next": nextPlugin,
      "react-hooks": reactHooks,
      syno: {
        rules: {
          "no-live-clock-in-tests": noLiveClockInTests,
          "no-react-class-components": noReactClassComponents,
          "prefer-project-alias": preferProjectAlias,
          "project-css-modules": projectCssModules,
          "zustand-store-boundaries": zustandStoreBoundaries,
        },
      },
    },
    extends: [tseslint.configs.recommended, prettier],
    rules: {
      ...reactHooks.configs.recommended.rules,
      "block-scoped-var": "error",
      "default-case-last": "error",
      eqeqeq: "error",
      "no-alert": "error",
      "no-eval": "error",
      "no-return-assign": "error",
      "no-useless-concat": "error",
      "no-useless-return": "warn",
      "prefer-const": "warn",
      "no-unneeded-ternary": "error",
      "prefer-object-spread": "warn",
      "no-undef-init": "warn",
      "@typescript-eslint/no-require-imports": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/explicit-module-boundary-types": "error",
      "syno/no-live-clock-in-tests": "error",
      "syno/no-react-class-components": "error",
      "syno/prefer-project-alias": "error",
      "syno/project-css-modules": "error",
      "syno/zustand-store-boundaries": "error",
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: "variable",
          format: ["camelCase", "PascalCase", "UPPER_CASE"],
          types: ["array", "string", "number", "boolean"],
          leadingUnderscore: "allow",
          trailingUnderscore: "forbid",
        },
        {
          selector: "typeLike",
          format: ["PascalCase"],
        },
        {
          selector: "enumMember",
          format: ["UPPER_CASE"],
        },
        {
          selector: "function",
          format: ["camelCase", "PascalCase"],
          leadingUnderscore: "allow",
        },
      ],
      "max-classes-per-file": ["error", 1],
      "no-empty-function": [
        "error",
        {
          allow: ["arrowFunctions", "functions", "methods"],
        },
      ],
      "max-classes-per-file": ["error", 1],
      "no-empty-function": [
        "error",
        {
          allow: ["arrowFunctions", "functions", "methods"],
        },
      ],
      "perfectionist/sort-imports": [
        "error",
        {
          type: "alphabetical",
          order: "asc",
          fallbackSort: { type: "unsorted" },
          ignoreCase: true,
          specialCharacters: "keep",
          internalPattern: ["^~/.+"],
          partitionByComment: false,
          partitionByNewLine: false,
          newlinesBetween: 1,
          groups: [
            "type",
            "type-internal",
            "absolute-internal-module-type",
            "next",
            "react",
            { group: ["builtin", "external"], type: "alphabetical" },
            "internal",
            "absolute-internal-module",
            { group: ["parent", "sibling", "index"], type: "alphabetical" },
            "style",
            "unknown",
          ],
          customGroups: [
            {
              groupName: "react",
              elementNamePattern: ["^react$", "^react-.+"],
            },
            {
              groupName: "next",
              elementNamePattern: ["^next$", "^next/.+"],
            },
            {
              groupName: "absolute-internal-module-type",
              elementNamePattern: ["^@/.+"],
              selector: "type",
            },
            {
              groupName: "absolute-internal-module",
              elementNamePattern: ["^@/.+"],
            },
          ],
          environment: "node",
        },
      ],
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
    },
  },
  {
    files: ["**/*.tsx"],
    rules: {
      "@typescript-eslint/explicit-module-boundary-types": "off",
    },
  },
]);
