# Proposal

## Why

Reading the ARIA spec and blog posts does not teach how markup sounds to a screen-reader user, and most tutorials stop at `aria-label`. An interactive app where the learner fixes broken code and immediately sees what a screen reader would announce, with automatic checks, makes ARIA learnable by doing.

## What Changes

- New static Vite + Vue 3 + TypeScript app in an empty repo, run locally with `pnpm dev`.
- A course "ARIA basics" of 14 lessons (18 exercises), from HTML semantics to ARIA widgets, freely navigable with done marks.
- Content as Markdown, Slidev-style: courses are folders, each lesson is one `lesson.md` (frontmatter, theory split into slides by `---`, exercises with fenced starter/solution code) plus a `checks.ts`; `pnpm new-lesson` scaffolds one. New lessons and courses need no app code changes and are verified by the tests automatically.
- An exercise workspace per lesson: Markdown theory, CodeMirror editor, live preview, simulated screen-reader output (read-through and step mode), an accessible name/role/state tree, and a live checklist with hints, solution diff and reset.
- Lesson checks that test the accessibility tree, spoken output, axe-core results and simulated keyboard behaviour, never the exact markup.
- Progress, edits and position (lesson, theory slide, exercise) saved in localStorage.
- Widget lessons (tabs, modal dialog, combobox, menu button) in two parts: ARIA markup with JS given, then the learner writes the keyboard and focus JS.
- Lint with oxlint plus ESLint (ESLint only for what oxlint cannot do: Vue templates and accessibility), Prettier and `vue-tsc`.
- Tests in Vitest browser mode (real Chromium) prove every starter fails and every solution passes its checks, and that the app itself is axe-clean.

Non-goals: backend or accounts, real screen readers (NVDA, VoiceOver, JAWS), languages other than English, deployment (static build only; hosting is a later change), and Slidev integration.

## Capabilities

### New Capabilities
- `lesson-catalog`: the course and lesson list, free navigation, done marks, and saving progress, edits and position.
- `lesson-authoring`: the content format (courses, single-file Markdown lessons, slides, validation, scaffold command) that lets new lessons be added without app code changes.
- `lesson-content`: the first batch of 14 lessons, their order, topics, sources and the two-part widget structure.
- `exercise-workspace`: the per-lesson workspace: theory, editor, live preview, screen-reader panel, accessibility tree, hints, solution diff and reset.
- `lesson-checks`: how a learner's code is evaluated (accessibility tree, spoken output, axe, simulated keys) and how each lesson's starter and solution are verified.
- `app-accessibility`: the training app's own accessibility (WCAG 2.2 AA, keyboard use, landmarks, labelled panels).

### Modified Capabilities
- None (no existing specs).

## Impact

- New code: the whole app (`src/`), course content (`content/`), a scaffold script, tests, Vite/Vitest config.
- New dependencies: `vue`, `vite`, `codemirror` (v6), `@guidepup/virtual-screen-reader`, `dom-accessibility-api`, `axe-core`, `markdown-it`, `gray-matter`, `diff`, `tsx` (scaffold script), `vue-router`, `@testing-library/user-event`, oxlint + `eslint-plugin-oxlint`, ESLint (typescript-eslint, eslint-plugin-vue, eslint-plugin-vuejs-accessibility), Prettier, `vue-tsc`, `vitest` with browser mode and Playwright (Chromium download, one time).
- No external services; everything runs in the browser.
