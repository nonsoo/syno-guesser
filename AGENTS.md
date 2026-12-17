# AGENTS

This repository uses this file as the agent entry point.

## Required Context

Read these files before making code changes:

- [.agents/context/codebase-summary.md](.agents/context/codebase-summary.md)
- [.agents/context/tech-stack.md](.agents/context/tech-stack.md)

## First-Read Order

Use this order to reduce mistakes and duplicate effort:

1. Read [.agents/context/codebase-summary.md](.agents/context/codebase-summary.md) for domain and architecture context.
2. Read [.agents/context/tech-stack.md](.agents/context/tech-stack.md) for tools, scripts, and constraints.
3. Open the route or store relevant to the task (`app/`, `Components/`, `utils/store/`).
4. Check matching tests in `__tests__/` before changing behavior.

## Working Rules

- Keep changes focused and minimal.
- Preserve current app behavior unless a task explicitly asks for behavior changes.
- Prefer existing patterns in `app/`, `Components/`, and `utils/`.
- Add or update tests in `__tests__/` when changing behavior.
- Run relevant checks before finishing:
  - `npm run typecheck`
  - `npm run test:ci`
  - `npm run lint`

## Primary Areas

- App routes and server helpers: `app/`
- Reusable UI components: `Components/` and `app/components/`
- Shared logic, stores, hooks, and helpers: `utils/`
- Styling: `styles/`
- Tests: `__tests__/`

## Task Playbooks

### Bug Fix Flow

1. Reproduce the issue locally or via existing tests.
2. Locate ownership: route/component/store/helper responsible for behavior.
3. Add or update a failing test first when practical.
4. Implement the smallest fix that resolves the issue.
5. Run `npm run test:ci`, `npm run typecheck`, and `npm run lint`.
6. Confirm no related regressions in archive/daily game behavior.

### Feature Flow

1. Map feature impact across UI (`app/`, `Components/`) and state (`utils/store/`).
2. Reuse existing helper/store patterns before adding new abstractions.
3. Keep public behavior and naming consistent with current game vocabulary.
4. Add tests for new logic and user-visible behavior.
5. Run `npm run test:ci`, `npm run typecheck`, and `npm run lint`.

### Refactor Flow

1. Avoid behavior changes unless explicitly required.
2. Preserve current types and external APIs where possible.
3. Move logic in small steps with test coverage in place.
4. Run full checks and verify unchanged gameplay behavior.

## Code Standards

`npm run lint` is the enforceable source of coding standards. ESLint combines the
TypeScript, React, React Hooks, and Next.js rules with repository-specific rules
in `utils/eslint/rules/`. Add or update lint rules there when a standard has no
existing ESLint rule; cover each custom rule with a test.

Use the lint, typecheck, and test scripts above when validating changes. Keep
review judgment for requirements that cannot be reliably checked statically,
such as whether a module has a cohesive responsibility or a behavior change has
the right level of test coverage.

## Notes

- Use path alias `@/*` from `tsconfig.json` where helpful.
- The app is a daily word/synonym guessing game; avoid introducing unrelated complexity.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
