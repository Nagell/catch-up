# Design

## Context

The repo is empty apart from OpenSpec. Everything runs in the browser; there is no server. The three analysis libraries were checked for browser use:

- `@guidepup/virtual-screen-reader` (0.33) has a browser ESM build. One module-level `virtual` instance: `start({ container })`, `next()`, `previous()`, `press(key)`, `act()`, `spokenPhraseLog()`, `stop()`. Key presses go through `@testing-library/user-event`, which emulates browser default actions (Tab moves focus, Enter on a button clicks).
- `axe-core` (4.14) audits the document it is loaded into; auditing another frame needs axe loaded inside that frame.
- `dom-accessibility-api` (0.7) gives `getRole`, `computeAccessibleName` and `computeAccessibleDescription` for any element.

**Spike passed (task 1.2, `tests/spike.test.ts`):** the virtual screen reader reads a same-origin `srcdoc` iframe body, and `press('Tab')` moves focus inside the frame. Observed phrasing: a collapsed disclosure is announced as "button, Menu, not expanded" (not "collapsed"), and `next()` wraps past "end of document" back to the start, so read-through stops at the first "end of document". The shadow-root fallback is not needed.

See proposal.md for motivation and the specs for required behaviour.

## Goals / Non-Goals

**Goals:**
- One exercise engine used by the workspace, the checks and the tests, so the tests prove what the learner sees.
- Courses and lessons as Markdown content, so adding either needs no app code changes.

**Non-Goals:**
- Running learner code in a separate process or worker (see Risks: infinite loops).
- A general-purpose check DSL; the helper set covers these 14 lessons and grows with new lessons.

## Decisions

### App shell

Vite + Vue 3 + TypeScript, Vue Router with hash history (works from any static host or `file://` later without server rewrites), plain CSS with custom properties and `prefers-color-scheme`. pnpm. Chosen over Slidev during exploration: the workspace needs five panels visible at once (two rows below 1800 px, one row above) and saved state, which a 16:9 slide does not suit. The engine has no dependency on the shell, so a Slidev deck could embed it later.

### Content format (Slidev-style, with memory)

```
content/
  aria-basics/
    course.md                 frontmatter: id, title, order, description
    01-semantics/
      lesson.md
      checks.ts
```

`lesson.md`:

````md
---
id: semantics
title: Semantics first
order: 1
sources:
  - { title: "MDN: button element", url: "https://developer.mozilla.org/..." }
---

# Why native elements win
Theory slide 1...

---

# The first rule of ARIA
Theory slide 2...

## Exercise: Fix the fake button
Intro text for the exercise.

```html starter
<div class="btn" onclick="save()">Save</div>
```

```html solution
<button type="button" onclick="save()">Save</button>
```
````

Everything before the first `## Exercise:` is theory, split into slides on lines that are exactly `---` (outside code fences). Each `## Exercise: <title>` section holds intro Markdown plus fenced blocks with info strings `html starter`, `html solution`, `js starter`, `js solution`. Exercise ids are the slugified titles. `checks.ts` default-exports `defineChecks({ "<exercise-id>": [ ...checks ] })`.

A small Vite plugin turns `lesson.md` into a JS module at build time: it parses frontmatter (`gray-matter`), splits slides and exercises, renders Markdown with `markdown-it` (code blocks highlighted as plain `<pre><code>`), and validates the result, throwing an error naming the file on problems (lesson-authoring spec). The app loads lessons with `import.meta.glob('/content/*/*/lesson.md')` and checks with `import.meta.glob('/content/*/*/checks.ts')`, so `lessons.test.ts` and the app see the same set. The parser is a plain Node function, unit-tested in the node test project.

Why this shape: one file per lesson keeps theory and code side by side like a Slidev deck, while checks stay in TypeScript with type checking and helper imports. Slidev itself remains rejected as the host (see App shell); the plugin borrows only its authoring style. Rejected: per-file starter/solution folders (more files per lesson, harder to scan), checks inside Markdown fences (no type checking).

**Content rules** (from the plan-update grill):
- Ids (course, lesson, exercise) match `^[a-z0-9][a-z0-9-]*$`; exercise ids are title slugs, and an empty slug is an error. Renaming a title changes its id; the checks-key mismatch makes that loud, and saved data for unknown ids is ignored, not deleted. No `{#id}` syntax.
- `order` sorts lessons and courses; duplicates are an error; the displayed number is the position. Folder prefixes are cosmetic.
- `\r\n` is normalised to `\n` before parsing. Code blocks keep indentation; only leading and trailing blank lines are dropped.
- A fence tagged `starter`/`solution` with a language other than `html`/`js` is an error (CSS goes in `<style>` in the html block). `---` after the first exercise heading is a horizontal rule; empty slides are dropped.
- Headings: page `h1` is the lesson title, slide `#` renders as `h2`, exercise titles are `h2`, intro headings start at `h3`. A slide whose first heading is deeper than `##`, or that skips a level, is an error. On slide change, focus goes to the first heading (`tabindex="-1"`), or to the slide container named "Slide N of M" when there is none.
- Content is trusted repo code: markdown-it keeps `html: true`, no sanitiser; fenced code is escaped. `sources[].url` must start with `http://` or `https://`. `.visually-hidden` is global CSS because `v-html` ignores scoped styles.
- Content changes in dev trigger a full reload (no custom HMR); saved position and edits restore the state.

**Validation split:** `parseLesson`/`parseCourse` check one file; the plugin also checks a sibling `checks.ts` exists, and reports `ContentError` with `this.error` so the dev overlay and build name the file. Cross-file rules live in a pure `buildCatalog({ courses, lessons, checks })` in `src/content/catalog.ts` (lesson without `course.md` or `checks.ts`, checks keys not equal to exercise ids in either direction, exercise with zero checks, duplicate course/lesson/check ids, duplicate `order`). The app calls it on the `import.meta.glob` results; tests feed it fixtures from `tests/fixtures/` (never from `content/`). Check builders (`defineChecks`, `hasRole`, ...) live in `src/engine/check-builders.ts` with no DOM, axe or screen-reader imports at module top level, so `checks.ts` loads in Node.

**Scaffold:** `scripts/scaffold.ts` exports `scaffoldLesson({ contentRoot, course, slug })`; `scripts/new-lesson.ts` is the CLI (`tsx`). The template is two real, valid files in `scripts/template/` (`id: new-lesson`, `title: New lesson`, `order: 0`, one exercise whose starter fails and solution passes); only those three frontmatter values are replaced. Rules: slug matches the id pattern; the course must have `course.md`; refuse if the folder exists; lesson id is the slug minus a leading `\d+-`; `order` = highest sibling + 1; files written with flag `wx`.

### Preview: same-origin iframe

The preview is an `<iframe srcdoc>` with no `sandbox` attribute, so it is same-origin with the app: the virtual screen reader, `dom-accessibility-api` and the check runner read its DOM directly, while the learner's CSS and global scripts stay inside it. The learner's JS is appended as a classic `<script>`; `error` and `unhandledrejection` listeners inside the frame report errors to the parent. Rejected: a sandboxed cross-origin iframe, because the analysis libraries need direct DOM access.

**Spike first (task 1):** confirm `virtual.start({ container: iframe.contentDocument.body })` works across the frame boundary (user-event and focus tracking use the container's `ownerDocument`/`defaultView`). Fallback if not: an in-page container inside a shadow root (CSS isolated), with learner JS run through `new Function` and `document` shadowed to the shadow root. JS isolation would then be partial, so the "Isolated preview" scenario would be reduced to CSS and the spec updated.

### Engine pipeline

```
code (debounced 400 ms)
  |
  v
render(code) -> fresh hidden runner iframe, wait load + 2 animation frames
  |
  +--> tree:     walk DOM, getRole / computeAccessibleName / Description, aria-* states
  +--> spoken:   virtual.start(body); next() until end; spokenPhraseLog(); stop()
  +--> audit:    inject axe.source into frame; frame.axe.run(body)
  |
  v
static checks over {tree, spoken, audit}
  |
  v
keyboard checks: each one renders its own fresh runner iframe, runs keys via virtual.press,
                 then asserts focus / tree / spoken
  |
  v
result: { tree, transcript, audit, checks[] }  -> panels + checklist
```

The visible preview iframe is separate from the hidden runner iframes, so checks never disturb what the learner is looking at or step mode.

**Concurrency:** the virtual screen reader is a single instance, so every use goes through one async mutex. A new code change cancels the pending run (a generation counter discards stale results). Step mode holds the mutex on the visible preview; a code change ends step mode, runs the pipeline, then restarts step mode from the top (per spec).

### Checks API

```ts
interface Check {
  id: string
  label: string             // shown in the checklist
  hint: string
  run(ctx: CheckContext): Promise<CheckResult> | CheckResult
}
```

Helpers build `Check`s: `hasRole(role, { name?, description?, states? })`, `noRole(...)`, `spoken(pattern)`, `notSpoken(pattern)`, `noAxeViolations({ rules? })`, `afterKeys({ focus?, keys, setup? }, ...assertions)`, `focusIs(role, { name })`. Names and patterns accept a string or RegExp. `noAxeViolations` failures list the rule ids. Each check runs in try/catch with a 5 s timeout so one failure never stops the rest.

**Native-first tips:** after checks run, the engine scans the tree for elements whose explicit `role` has a native equivalent (`button`, `link`, `checkbox`, `heading`, `list`...) and adds a non-failing tip. This sits outside `Check` so every lesson gets it for free.

### Progress storage

One localStorage key `a11y-training:v1` holding `{ last: { course, lesson }, lessons: { [courseId/lessonId]: { slide, exercise } }, exercises: { [courseId/lessonId/exerciseId]: { code: { html, js }, starterHash, done } } }`. Routes are `#/<course>/<lesson>/<exercise?>`; `#/` redirects to `last` or the first lesson. `load()` validates the shape inside try/catch; on failure it starts empty and keeps the raw value once under `a11y-training:v1:corrupt`. Missing lessons, exercises or slides fall back to the first valid one. Writes are debounced and flushed on `pagehide`. `starterHash` is a short hash of the starter at save time; a mismatch on load shows the "lesson updated" notice. A version prefix in the key allows a later migration.

### Safe mode

`?safe` in the URL sets a flag read once at startup: the visible preview and the runners render HTML without the learner's `<script>`, and a banner explains how to leave safe mode. Starter and solution JS never contain loops, so they are unaffected.

### Editor and diff

CodeMirror 6 (`@codemirror/lang-html`, `@codemirror/lang-javascript`), with the default Escape-then-Tab behaviour of its tab-focus handling documented in the UI. Solution diff: `diff` (jsdiff) line diff rendered as a list of added/removed lines in a dialog. Monaco was rejected: heavier, and its value was only for the Slidev option.

### Tests

Two Vitest projects run by `pnpm test`: `browser` (Playwright, Chromium; everything except `tests/node/**`) and `node` (`browser.enabled: false`; parser, `buildCatalog` over fixtures and over the real `content/`, plugin transform, scaffold in a `mkdtemp` folder). Browser suites:
- `lessons.test.ts` uses a lazy `import.meta.glob` over `content/*/*/lesson.md` plus `scripts/template/lesson.md`, one test per lesson, importing inside the test so one broken lesson fails only its own test. A pure `verifyExercise(exercise, checks)` returns the failed checks for starter and solution. It loops over every exercise, runs the engine on starter (expects at least one failed check) and on solution (expects all pass), and reports exercise id and check id on failure.
- `app.a11y.test.ts` mounts the app with a lesson open, runs axe on the app document excluding the preview iframes, in light and dark scheme (emulated media), and fails on any violation.

jsdom was rejected: no layout, partial focus handling and some axe rules skipped, so tests could pass where the app fails.

### Code quality

oxlint first, then ESLint (`"lint": "oxlint . && eslint ."`, plus `lint:oxlint`, `lint:eslint`). oxlint only lints the `<script>` of `.vue` files and its ESLint-plugin support is alpha, so ESLint keeps Vue templates and accessibility (eslint-plugin-vue, eslint-plugin-vuejs-accessibility, typescript-eslint). `.oxlintrc.json` (correctness = error, typescript plugin, the project's TS rules) is the single source for overlapping rules; `eslint.config.ts` spreads `eslint-plugin-oxlint`'s `buildFromOxlintConfigFile` after the other configs and before `prettier`, which switches off the ESLint duplicates. `no-restricted-imports` blocks `src/content/parse` and `src/content/vite-plugin` (Node-only) from `src/{components,views,engine}`. Prettier formats; `vue-tsc --noEmit` with `strict`. Engine modules and check helpers carry TSDoc comments on their public API; other comments only where the why is not obvious.

## Risks / Trade-offs

- [Virtual screen reader may not work across the iframe boundary] → task 1 spike; shadow-root fallback described above.
- [A rule configured in both oxlint and ESLint is switched off on the ESLint side, so differing options would go unnoticed] → rule options live only in `.oxlintrc.json`.
- [Focusing an element inside a runner iframe moves the page's focus to that iframe (measured in Chromium), which would pull focus out of the editor] → the runner saves `document.activeElement` (and the editor selection, which CodeMirror keeps) before keyboard checks and restores it after; keyboard checks run only after the 400 ms pause and take tens of milliseconds, so a keystroke typed in that window can at worst be lost, not misplaced into the app.
- [The virtual reader's html-aria dependency tests `instanceof Element` against the app's globals, so elements inside the runner iframe (another realm) lost their input types] → `src/engine/cross-realm.ts` makes the app's DOM constructors also accept same-origin iframe elements, keeping the native answer for subclasses; covered by tests.
- [Simulated output differs from NVDA/VoiceOver/JAWS] → lessons note known differences (lesson-content spec); checks avoid asserting exact phrasing where readers commonly differ, matching on role/name/state words instead.
- [user-event emulates default actions, which can differ slightly from real browsers] → keyboard checks assert outcomes (focus, state), not event sequences; widget solutions are also tried by hand in the browser during verification.
- [Synchronous infinite loop in learner JS freezes the tab] → safe mode (`?safe`); part 2 theory mentions it. Accepted trade-off of same-origin rendering.
- [Running the full pipeline on every pause costs time on widget lessons with several keyboard checks] → hidden runners and the stale-run counter keep the UI responsive; if a lesson exceeds about 1 s, keyboard checks run after the static ones and stream in.
- [axe-core inside the preview reports issues caused by snippet context (e.g. missing `<main>` landmark, page title)] → the runner wraps learner HTML in a document with `lang` and `<title>`, and `noAxeViolations` disables page-level rules (`region`, `landmark-one-main`, `page-has-heading-one`) except in the landmarks lesson.

## Migration Plan

None: new app, no existing users or data.
