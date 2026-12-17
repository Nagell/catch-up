# Tasks

## 1. Preconditions and spike

- [ ] 1.1 Confirm the lesson-screen redesign is merged into this branch (workspace components and DESIGN.md exist); verify `pnpm lint`, `pnpm typecheck` and `pnpm test` pass before starting
- [ ] 1.2 Spike in a browser-mode test: inside a runner iframe, Tab via user-event to a button styled with `:focus-visible { outline: 2px solid }` and assert the computed outline matches; also try `focus({ focusVisible: true })`; record the result and the chosen mechanism in design.md Context
- [ ] 1.3 Spike in a browser-mode test: rewrite one `@media (prefers-reduced-motion: reduce)` rule through the CSSOM (delete + insert with an always-true condition) inside a runner iframe and assert the rule applies; record the result in design.md Context

## 2. Panel configuration

- [ ] 2.1 `PanelId` type and `panels` parsing in `parseCourse`/`parseLesson` with validation (unknown, duplicate, missing `preview` or `checks`); verify with node unit tests for each error and for a valid list
- [ ] 2.2 `buildCatalog` resolves each lesson's effective panels (lesson, course, default); verify with node tests covering override, course list and default
- [ ] 2.3 Workspace renders panels from `lesson.panels` (editor always present); verify with app tests: an ARIA lesson shows today's panels, a fixture course with `[preview, inspect, checks]` hides speech and tree, a lesson override adds speech
- [ ] 2.4 Document `panels` in README (course and lesson frontmatter, catalogue, default); verify by following it for a fixture course

## 3. Preview simulation

- [ ] 3.1 `SimulationSettings` and the CSSOM media rewrite in the runner (recursing into grouping rules, bare-feature handling) plus `matchMedia` wrapping in the frame bootstrap; verify with browser tests for each feature, opposite values not matching, and learner JS seeing the simulated `matchMedia`
- [ ] 3.2 Dark scheme `color-scheme`, forced-colours approximation stylesheet (respecting `forced-color-adjust: none`), larger default text, WCAG text spacing; verify with browser tests per setting (colour-only selection disappears, `rem` text doubles while `px` does not, spacing values applied)
- [ ] 3.3 Simulate row on the preview (labelled switches, "approximation" wording, combinations) and per-exercise persistence in progress storage; verify the "Turning on reduced motion", "Combining settings" and "Coming back with reduced motion on" scenarios in app tests, and axe-clean in light and dark

## 4. Contrast and Inspect panel

- [ ] 4.1 `src/engine/contrast.ts` (luminance, ratio, background resolution with alpha, image/gradient = cannot compute, placeholder colour); verify with unit tests on known pairs (`#aaa`/white 2.32:1, `#767676`/white 4.54:1) and a gradient case
- [ ] 4.2 Inspect panel: pick-mode toggle (capture-phase click, no activation), `focusin` selection, computed styles list, contrast with AA result, focus-indicator flag, selection kept across re-renders by element path; verify the "Inspecting a link", "Contrast cannot be computed", "Inspecting the focus ring by keyboard" and "Pick mode does not activate links" scenarios in app tests; keyboard operable and axe-clean

## 5. CSS check builders

- [ ] 5.1 Extend `CheckContext.fresh` with `{ settings, width }` and add `styleIs`, `contrastAtLeast`, `focusIndicatorVisible`, `under`, `reflows` (Node-safe, TSDoc, learner-friendly messages); verify with browser tests for every lesson-checks scenario in this change (outline removed, low-contrast placeholder, focus visible, animation off under reduced motion, fixed width breaks reflow)
- [ ] 5.2 Document the new builders and `target` forms in README; verify the README examples compile in a fixture checks.ts

## 6. CSS for accessibility course

Each lesson via `pnpm new-lesson`; theory slides, WCAG Understanding + MDN sources, simulation caveats; verified by `tests/lessons.test.ts` (starter fails, solution passes) plus a manual run.

- [ ] 6.1 `content/css-for-accessibility/course.md` (order 2, `panels: [preview, inspect, checks]`) and lesson 1 Focus styles
- [ ] 6.2 Lesson 2 Visually hidden text (lesson `panels` adds `speech`; check the hidden text is still spoken) and lesson 3 Reduced motion (uses `under({ reducedMotion: true })`)
- [ ] 6.3 Lesson 4 Contrast and not relying on colour, and lesson 5 Forced colours (approximation caveat, how to test the real mode)
- [ ] 6.4 Lesson 6 Text spacing, zoom and reflow (uses `reflows` and `under({ textSpacing: true })`)
- [ ] 6.5 Fact-check the six lessons' claims against WCAG Understanding documents and MDN, and confirm every source URL resolves

## 7. Integration check

- [ ] 7.1 `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test`; then in the browser complete one CSS lesson by keyboard, toggle every Simulate switch, and inspect an element by Tab and by pick mode; note any spec gaps

## Workflow follow-up

- Run `openspec-verify-change`, open the PR, then `base:review-mr` and `base:resolve-review`.
- After merge: `openspec-archive-change`.
- Next change right after this one: Vue lessons (in-browser SFC compilation).
