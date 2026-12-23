# Tasks

## 1. Setup and iframe spike

- [x] 1.1 Scaffold Vite + Vue 3 + TS with pnpm, Vue Router (hash history), and add dependencies (`@guidepup/virtual-screen-reader`, `dom-accessibility-api`, `axe-core`, CodeMirror 6 with HTML/JS languages, `markdown-it`, `diff`, `vitest` with browser mode and Playwright Chromium, oxlint, `eslint-plugin-oxlint`) and Vitest `projects` (browser + node, `tests/node/**`); verify `pnpm dev`, `pnpm build` and an empty `pnpm test` all succeed
- [x] 1.2 Spike: render `<label for="e">Email</label><input id="e"><button aria-expanded="false">Menu</button>` into a same-origin `srcdoc` iframe, run the virtual screen reader on its body, read the spoken log, `press('Tab')` and check focus moves; verify with a browser-mode test asserting the transcript names the textbox "Email" and announces the button as `not expanded`
- [x] 1.3 Code quality: `.oxlintrc.json` + ESLint flat config (typescript-eslint, eslint-plugin-vue, eslint-plugin-vuejs-accessibility, `eslint-plugin-oxlint` before prettier, `no-restricted-imports` for Node-only modules), Prettier, `vue-tsc` strict; scripts `lint` (`oxlint . && eslint .`), `lint:oxlint`, `lint:eslint`, `format`, `typecheck`; verify `pnpm lint` and `pnpm typecheck` pass, and that an `any` in a `.ts` file is caught by oxlint and an `<img>` without `alt` in a `.vue` template by ESLint
- [x] 1.4 If the spike fails, switch the design to the shadow-root fallback through `openspec-update-change` (design + the "Isolated preview" scenario) before continuing; otherwise record "spike passed" in design.md Context

## 2. Exercise engine

- [x] 2.1 Runner: render code into a fresh hidden iframe (doc wrapper with `lang` and `<title>`, learner JS as classic script, error forwarding, wait load + 2 frames, safe-mode flag skips scripts); verify with tests for render, forwarded JS error and safe mode
- [x] 2.2 Accessibility tree extraction (role, name, description, `aria-*` states); verify with a test on the "Element with a description" spec scenario
- [x] 2.3 Spoken read-through behind a single async mutex, plus stale-run cancellation by generation counter; verify with tests that two overlapping runs never interleave and the older result is discarded
- [x] 2.4 axe audit inside the frame (inject `axe.source`, default exclusion of page-level rules); verify with a test where duplicate ids fail and name the rule
- [x] 2.5 Check helpers `hasRole`, `noRole`, `spoken`, `notSpoken`, `noAxeViolations`, `afterKeys`, `focusIs` with try/catch and 5 s timeout per check; verify with unit tests covering every lesson-checks spec scenario (alternative solutions, missing name, hidden icon, duplicate id, tabs arrow key, Escape closes dialog, throwing keydown handler)
- [x] 2.6 Native-first tips; verify with a test where `<div role="button" tabindex="0">` passes a button check and yields a tip

## 3. Lesson format and verification harness

- [x] 3.1 Lesson parser (pure function): frontmatter, slides split on `---` outside fences, `## Exercise:` sections with `starter`/`solution` blocks, Markdown to HTML, starter hash, validation errors naming file and problem; verify with node-project unit tests for a single-exercise lesson, a two-part lesson, a `---` inside a code fence, CRLF input, an indented first code line, and each validation error (empty slug, heading skip, `css starter`, bad source URL, `id: 15`)
- [x] 3.2 Register `contentPlugin()` in `vite.config.ts` (errors via `this.error`, sibling `checks.ts` must exist); `src/engine/check-builders.ts` (Node-safe `defineChecks` and builders); `src/content/catalog.ts` `buildCatalog` with all cross-file rules; app loader over the globs; verify with node tests feeding `buildCatalog` fixtures from `tests/fixtures/` (one per rule), a node test running it over the real `content/`, and one manual `pnpm build` on a temporarily broken lesson
- [x] 3.3 `verifyExercise` and `lessons.test.ts` (lazy glob, one test per lesson, scaffold template included): for every exercise of every course (discovered, not listed), starter fails at least one check and solution passes all, failures name exercise and check; verify it fails on a deliberately broken fixture and passes once fixed
- [x] 3.4 `scripts/template/{lesson.md,checks.ts}`, `scripts/scaffold.ts` (`scaffoldLesson`) and CLI `scripts/new-lesson.ts` (`pnpm new-lesson <course> <slug>`); verify with node tests in a temp folder: creates a lesson that parses, refuses overwrite and changes nothing, rejects bad slug and unknown course, assigns next order
- [x] 3.5 Document the content format and check helpers in `README.md` (courses, `lesson.md` layout, slides and `#` = slide title, `---` rules, exercise blocks and CSS in `<style>`, id and order rules, content is trusted, `checks.ts` helpers, `pnpm new-lesson`, press Reset after changing a starter, how to run tests and lint, `?safe`); verify by scaffolding a throwaway lesson that follows only the README and passes `lessons.test.ts`, then delete it

## 4. App shell and workspace

- [x] 4.1 Layout: course and lesson list (courses in order, lesson numbers, titles, done marks as text, partly done "1 of 2"), routes `#/<course>/<lesson>/<exercise>`, landmarks, headings, skip link to editor, light/dark via `prefers-color-scheme`, global `.visually-hidden`; verify by keyboard in the browser and a reload keeping the open lesson
- [x] 4.2 Theory panel as slides (previous/next, "2 of 4", focus to slide heading or to the named slide container, shortcuts inactive in the editor) with source links; verify the "Paging the theory" and "Slide without a heading" scenarios
- [x] 4.3 CodeMirror editor with HTML tab and JS tab when present, Escape-then-Tab hint shown near the editor; verify focus leaves the editor with Escape, Tab
- [x] 4.4 Visible preview iframe with error display next to it; verify the `<style>body{display:none}</style>` and throwing-JS spec scenarios in the browser
- [x] 4.5 Wire the 400 ms debounced pipeline to the screen-reader transcript, accessibility tree panel and checklist (pass/fail as text + icon, per-check hint on demand, completion message and a single summary announcement in a polite live region); verify the lesson 1 "Fixing a button" scenario and that ten seconds of typing produce one summary
- [x] 4.6 Step mode on the visible preview (next, previous, Tab, Shift+Tab, Enter, Space, arrows, Home, End, Escape; current item highlighted; restarts after edits); verify the "Stepping into a disclosure" scenario
- [x] 4.7 "Show solution" (confirm, diff dialog, code unchanged) and "Reset" (confirm, restores starter); verify both scenarios including cancel
- [x] 4.8 Progress in localStorage (`a11y-training:v1`): edits, done marks that stay set, last lesson, slide and exercise per lesson, fallbacks for missing positions, corrupt-data backup, debounced writes flushed on `pagehide`, stale-starter notice with reset, `?safe` banner; verify "Coming back later", "Returning to the app", "Saved position no longer exists", "Corrupt saved data", "Breaking a solved lesson", "Lesson updated after saving" and the saved infinite-loop recovery scenario
- [x] 4.9 `app.a11y.test.ts`: axe on the app document with a lesson open, preview excluded, light and dark scheme; verify it passes, and fails when the Reset button's name is removed

## 5. Lessons 1 to 10 (course `aria-basics`)

Each lesson created with `pnpm new-lesson`: `lesson.md` (theory slides, APG/MDN sources, real-screen-reader caveats where relevant, exercise with starter and solution) and `checks.ts`. Verify each with `lessons.test.ts` plus a manual run in the browser.

- [x] 5.1 Lesson 1 Semantics first and lesson 2 Landmarks and headings (page-level axe rules enabled for lesson 2)
- [x] 5.2 Lesson 3 Accessible names and lesson 4 `aria-label` vs `aria-labelledby`
- [x] 5.3 Lesson 5 `aria-describedby`, `aria-invalid` and form errors, and lesson 6 Hiding content
- [x] 5.4 Lesson 7 `aria-expanded` (disclosure) and lesson 8 `aria-pressed`, `aria-checked`, `role="switch"`
- [x] 5.5 Lesson 9 Live regions (includes the "inserted with its message" caveat) and lesson 10 Focus, `tabindex`, skip link

## 6. Widget lessons 11 to 14

Each lesson has part 1 (fix ARIA, JS given) and part 2 (write keyboard/focus JS, markup given), following the matching WAI-ARIA Authoring Practices pattern; part 2 theory mentions `?safe`. Verify each with `lessons.test.ts` and by doing both parts by hand in the browser, including step mode.

- [x] 6.1 Lesson 11 Tabs (roving `tabindex`, arrows, Home, End, `aria-selected`, `aria-controls`)
- [x] 6.2 Lesson 12 Modal dialog (native `<dialog>` vs `role="dialog"` + `aria-modal`, focus on open, focus trap, Escape, focus return)
- [x] 6.3 Lesson 13 Combobox with listbox (`aria-expanded`, `aria-controls`, `aria-activedescendant`, arrows, Enter, Escape)
- [x] 6.4 Lesson 14 Menu button (`aria-haspopup`, `aria-expanded`, `role="menu"`/`menuitem`, arrows, Escape returns focus)

## 7. Integration check

- [x] 7.1 Full run: `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test` (both suites green), then complete one basics lesson and one widget part 2 using only the keyboard in the built app (`pnpm preview`); note any spec gaps found

## Workflow follow-up

- Run `openspec-verify-change`, open the PR, then `base:review-mr` and `base:resolve-review`.
- After merge: `openspec-sync-specs` if needed, then `openspec-archive-change`.
