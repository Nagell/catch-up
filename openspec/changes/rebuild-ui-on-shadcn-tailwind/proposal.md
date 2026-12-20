# Proposal

## Why

The owner is happy with the colours but not with the details: margins, frames, hover and active states and motion are inconsistent, because 1,843 lines of one-off rules in `src/styles/main.css` style every piece separately. This change rebuilds the interface on shadcn-vue and Tailwind CSS v4, so shared parts come from one source, before the CSS course (`add-course-panels-and-css-course`) adds new panels on top.

## What Changes

- An impeccable critique of the current interface runs first; its findings (spacing, frames, states, motion) become the checklist the rebuild must clear.
- Tailwind CSS v4 (through `@tailwindcss/vite`) styles every template with utility classes. `main.css` becomes the Tailwind entry file: colour tokens for light and dark, fonts, base rules and the slide Markdown styles. All component rules move out of it.
- shadcn-vue components (copied into the repo, built on Reka UI) replace the hand-made shared parts: buttons, the step mode toggle, the HTML/JS editor tabs, the solution dialog, the accessibility tree disclosure and the status badges.
- The browser's `window.confirm` before Show solution and Reset is replaced by an in-app confirmation dialog.
- New: a theme switch (System, Light, Dark) in the lesson rail header. System is the default and the choice is remembered.
- CodeMirror styles move from `main.css` into the editor's `EditorView.theme()`.
- Layout tweaks from the critique (spacing, proportions, alignment, headers, pane order) are in scope, within guardrails: all five panels stay visible at 1440 px, the splitters stay keyboard-operable and keep their saved sizes, and the phone fixes keep working. A finding that would break one of these goes to the owner first.
- Kept, restyled: our `SplitHandle` window splitter and `usePaneSizes`, the lesson rail, the CodeMirror editor. The live preview stays neutral: it does not follow the app theme.
- Kept: the colour roles (grey and graphite ground, orange for current and speaking, green only for passed) and WCAG 2.2 AA in both schemes.
- Non-goals: no lesson content or engine changes.
- Motion gets one set of durations and easings, and respects reduced motion.
- Typography: Inter replaces Figtree for the interface and prose (closest free match to the SF Pro look); JetBrains Mono stays for code with ligatures off so learners see the exact characters; a typeset pass fixes the cramped feel.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `app-accessibility`: interface motion respects the reduced-motion preference; the colour scheme follows the operating system by default, can be set to light or dark, is remembered and applies before the first paint.

## Impact

- Code: `src/styles/main.css` (shrinks to tokens, fonts, base, Markdown), every component in `src/components/`, `src/views/LessonView.vue`, `src/App.vue`, `CodeEditor.vue` theme; new `src/components/ui/*` from shadcn-vue; `components.json`.
- New dependencies: `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css`, `reka-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, and shadcn-vue's CLI for copying components (dev only).
- Tests: `tests/app/*` selectors that use CSS classes move to roles and names where they can; computed colour and layout assertions stay and must still pass.
- DESIGN.md and `.impeccable/design.json` are refreshed after the build.
- `add-course-panels-and-css-course` waits for this change, then is updated through `openspec-update-change` and plan-checked before it is applied.
- `index.html` gets a small inline script that applies the saved theme before the app loads.
