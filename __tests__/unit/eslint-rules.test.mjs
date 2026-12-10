import path from "node:path";

import { RuleTester } from "eslint";

import noLiveClockInTests from "../../utils/eslint/rules/no-live-clock-in-tests.mjs";
import noReactClassComponents from "../../utils/eslint/rules/no-react-class-components.mjs";
import preferProjectAlias from "../../utils/eslint/rules/prefer-project-alias.mjs";
import projectCssModules from "../../utils/eslint/rules/project-css-modules.mjs";
import zustandStoreBoundaries from "../../utils/eslint/rules/zustand-store-boundaries.mjs";

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
  },
});
const projectFile = (...segments) => path.join(process.cwd(), ...segments);

ruleTester.run("no-live-clock-in-tests", noLiveClockInTests, {
  valid: [
    {
      code: 'const today = Temporal.PlainDate.from("2025-01-03");',
      filename: projectFile("__tests__", "date.test.ts"),
    },
    {
      code: "const today = Temporal.Now.plainDateISO();",
      filename: projectFile("utils", "helpers", "dates.ts"),
    },
  ],
  invalid: [
    {
      code: "const today = Temporal.Now.plainDateISO();",
      filename: projectFile("__tests__", "date.test.ts"),
      errors: [{ messageId: "liveClock" }],
    },
    {
      code: "const timestamp = Date.now();",
      filename: projectFile("__tests__", "date.test.ts"),
      errors: [{ messageId: "liveClock" }],
    },
    {
      code: "const today = new Date();",
      filename: projectFile("__tests__", "date.test.ts"),
      errors: [{ messageId: "liveClock" }],
    },
  ],
});

ruleTester.run("no-react-class-components", noReactClassComponents, {
  valid: [
    {
      code: 'import { Component } from "other-library"; class Example extends Component {}',
    },
    {
      code: 'import { useState } from "react"; const Example = () => useState(0);',
    },
  ],
  invalid: [
    {
      code: 'import { Component as ReactComponent } from "react"; class Example extends ReactComponent {}',
      errors: [{ messageId: "functionComponent" }],
    },
    {
      code: 'import * as React from "react"; class Example extends React.PureComponent {}',
      errors: [{ messageId: "functionComponent" }],
    },
    {
      code: 'import React from "react"; class Example extends React.Component {}',
      errors: [{ messageId: "functionComponent" }],
    },
  ],
});

ruleTester.run("prefer-project-alias", preferProjectAlias, {
  valid: [
    {
      code: 'import helper from "../helpers/helper";',
      filename: projectFile("Components", "Example.tsx"),
    },
  ],
  invalid: [
    {
      code: 'import helper from "../../utils/helpers/helper";',
      filename: projectFile("Components", "nested", "Example.tsx"),
      output: 'import helper from "@/utils/helpers/helper";',
      errors: [{ messageId: "alias" }],
    },
  ],
});

ruleTester.run("project-css-modules", projectCssModules, {
  valid: [
    {
      code: 'import styles from "@/styles/Component.module.css";',
      filename: projectFile("Components", "Example.tsx"),
    },
    {
      code: 'import "@/styles/layout.css";',
      filename: projectFile("app", "layout.tsx"),
    },
    {
      code: 'import "react-day-picker/style.css";',
      filename: projectFile("Components", "DateSelector.tsx"),
    },
  ],
  invalid: [
    {
      code: 'import "@/styles/legacy.css";',
      filename: projectFile("Components", "Example.tsx"),
      errors: [{ messageId: "module" }],
    },
  ],
});

ruleTester.run("zustand-store-boundaries", zustandStoreBoundaries, {
  valid: [
    {
      code: 'import { createStore } from "zustand"; createStore(() => ({}));',
      filename: projectFile("utils", "store", "gameStore.ts"),
    },
    {
      code: "gameStore.setState({ value: 1 });",
      filename: projectFile("__tests__", "store.test.ts"),
    },
  ],
  invalid: [
    {
      code: 'import { createStore as makeStore } from "zustand"; makeStore(() => ({}));',
      filename: projectFile("app", "page.tsx"),
      errors: [{ messageId: "create" }],
    },
    {
      code: "gameStore.setState({ value: 1 });",
      filename: projectFile("app", "page.tsx"),
      errors: [{ messageId: "mutate" }],
    },
  ],
});
