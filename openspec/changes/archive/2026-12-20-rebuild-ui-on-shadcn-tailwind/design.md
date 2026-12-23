# Design

## Context

See proposal.md for why. Current state:

- All styling lives in `src/styles/main.css` (1,843 lines): colour tokens for light and dark (`prefers-color-scheme`), self-hosted Figtree and JetBrains Mono, global element rules (`button`, `a`, `:focus-visible`), component rules for about ten components, CodeMirror overrides (`.cm-*`), slide Markdown, a phone `@media (max-width: 1099px)` block and a reduced-motion block.
- Components: `LessonNav`, `TheoryPanel`, `ChecklistPanel`, `CodeEditor`, `PreviewPanel`, `TranscriptPanel`, `TreePanel`, `SolutionDialog`, `SplitHandle`, `ExerciseWorkspace`, plus `LessonView` and `App`. Icons come from `@lucide/vue`; `@vueuse/core` is already a dependency.
- `tests/app/*` (88 tests) find elements by role and name mostly, plus 24 CSS-class selectors. Several tests assert computed colours (orange splitter, dark-mode contrast with axe in both schemes) and layout (column widths at 1440 px).
- Versions checked: `@tailwindcss/vite` 4.3.5 supports Vite 8; `reka-ui` 2.12 needs Vue 3.5.22 or later (installed: 3.5.47).

## Goals / Non-Goals

**Goals:**
- One source for each shared part's look and states (rest, hover, pressed, focus, disabled, open).
- `main.css` ends with tokens, fonts, base rules and slide Markdown only.
- Every intermediate step builds, lints, typechecks and passes the tests, so steps can be committed and reverted alone.

**Non-Goals:**
- No new layout system: the three columns, `SplitHandle` and `usePaneSizes` stay; only their styling and the critique's tweaks change.
- No `@tailwindcss/typography`, no CSS-in-JS, no Tailwind config file (v4 CSS-first configuration only).

## Decisions

### Tailwind v4, CSS-first, with the old CSS in a cascade layer during migration

`main.css` starts with `@import "tailwindcss"` and declares the layer order `theme, base, legacy, components, utilities`. The current rules move into `@layer legacy` unchanged. Without this, the old unlayered rules (for example the global `button {}` rule) would beat every Tailwind utility and shadcn class. The legacy layer shrinks component by component and is deleted at the end.

Alternative: rewrite all at once. Rejected: the owner chose incremental steps with green tests.

### shadcn-vue components, copied, using shadcn token names

`components.json` targets `src/components/ui`; the copied files are linted like the rest (oxlint, ESLint with the Vue accessibility rules) and fixed to pass, never added to the ignore lists; style "new-york", icon library swapped to `@lucide/vue`. Components used: Button, Toggle, Tabs, Dialog, AlertDialog, Collapsible, Badge, DropdownMenu (radio items), Tooltip. Tokens use shadcn's names (`--background`, `--foreground`, `--card`, `--muted`, `--muted-foreground`, `--border`, `--input`, `--ring`, `--primary`, `--primary-foreground`, `--secondary`, `--accent`, `--destructive`, `--radius`) filled with today's values. Our extras get their own tokens: `--orange`, `--on-orange`, `--orange-tint`, `--pass`, `--pass-tint`, `--code-*`, `--rail-*`, mapped into `@theme inline` so they work as utilities (`bg-orange`, `text-pass`).

Alternative: keep our token names and edit each copied component. Rejected: it makes every future `shadcn-vue add` a manual merge.

### Dark scheme: class on `<html>`, driven by VueUse `useColorMode`

`useColorMode({ storageKey: 'a11y-training:theme', storage })`, where `storage` is the app's injected `Storage` (tests pass an in-memory one, so the real localStorage is never touched), with modes `auto`, `light` and `dark` puts the resolved class on `<html>`. Tailwind's dark variant becomes `@custom-variant dark (&:where(.dark, .dark *))`, and the dark token block moves from the `prefers-color-scheme` media query to `.dark`. An inline script in `index.html` reads the same key before the bundle loads. If the key is `dark`, or is missing or `auto` and the system prefers dark, it adds `dark` to `<html>` and sets `color-scheme`. This keeps the first paint right (no flash). The theme menu sits in the rail header: an icon button labelled "Theme: <current>" opens a DropdownMenu with System, Light and Dark radio items.

The preview iframe keeps no `color-scheme` and gets no class, so the learner's page renders with browser defaults whatever the app scheme is.

Alternative: OS-only (no switch). Rejected by the owner.

### Confirmations become AlertDialog

`Show solution` and `Reset` open an AlertDialog (title, one sentence, Cancel and a confirm button). Cancel or Escape returns focus to the button that opened it. The existing "after a confirmation" spec wording holds.

### Slide Markdown keeps a small styles block

The slide HTML comes from Markdown via `v-html`, so it cannot take utility classes. A `@layer components` block in `main.css` styles it under the existing `.slide` class: heading sizes, paragraph and list rhythm, links, inline code chips (`white-space: nowrap` as today), code blocks.

### CodeMirror theme moves into TypeScript

The `.cm-*` rules move into `EditorView.theme()` in `CodeEditor.vue`, still reading CSS variables, so light and dark keep working without re-creating the editor. The task block widget and the `overflow: clip` fix for the measuring line move with them.

### Motion tokens and reduced motion

Two durations (`--duration-fast: 120ms` for hover and press, `--duration: 180ms` for disclosure, dialog and menu) and one easing (`cubic-bezier(0.2, 0, 0, 1)`), exposed as Tailwind theme values. `tw-animate-css` provides the enter and exit animations the shadcn components use. One base rule under `prefers-reduced-motion: reduce` sets transitions and animations to none for every element.

### Tests target roles, not classes

The 24 class selectors are replaced by `getByRole`/accessible names. `data-testid` is used only where no role fits (the visually hidden spoken text, the column container). Computed-colour, contrast and layout assertions stay as they are. Tests that stub `window.confirm` click the AlertDialog instead. The dark-scheme axe tests emulate the system preference as today; that still works because `auto` mode applies the class from the system. Tests remove the `dark`/`light` class from `<html>` after each run so the scheme never leaks between tests.

### Critique drives the work

Task 1 runs the impeccable critique on the current screen at 1440 px, 1280 px and phone width, light and dark. It writes `critique.md` in this change folder with numbered findings. Each finding becomes a checkbox in tasks group 8. A layout finding that would hide a panel at 1440 px, break keyboard splitters or saved sizes, or the phone fixes is listed for the owner instead of being applied.

## Risks / Trade-offs

- [Tailwind preflight changes element defaults (headings, lists, buttons) that the old CSS relied on without styling them] → Slide Markdown block lands in the setup step, before any component moves; the full test suite and screenshots at the three widths are compared before and after setup.
- [Two styling systems coexist during migration] → The legacy layer is below utilities, so new classes always win; one component per step keeps conflicts local.
- [shadcn-vue components carry shadcn's default spacing and radii, which may not match ours] → Tokens set `--radius` and spacing; component files are ours to edit after copying.
- [The theme class can briefly disagree with the inline script if the keys diverge] → One constant for the storage key, shared by the script and `useColorMode`, covered by a test.
- [Saved pane sizes from older layouts] → If a layout tweak changes pane defaults or limits, bump `LAYOUT_VERSION` in `src/progress.ts` as before.

## Migration Plan

Each task group ends green (lint, typecheck, tests, build) and is committed. Rollback is reverting the group's commits. The backup tag is the commit before setup.
