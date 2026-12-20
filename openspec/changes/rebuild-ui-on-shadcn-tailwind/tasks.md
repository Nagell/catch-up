# Tasks

## 1. Critique

- [x] 1.1 Run the impeccable critique on the current lesson screen (1440 px, 1280 px and 412 px wide, light and dark, step mode on and off) and write numbered findings to `critique.md` in this change folder; mark each layout finding that would break a guardrail (five panels visible at 1440 px, keyboard splitters with saved sizes, phone fixes) as "owner decides". Verify: `critique.md` exists and every finding names the element, the problem and the screenshot it was seen in.
- [x] 1.2 Add one checkbox per finding under group 8 of this file (owner-decides findings listed separately, unchecked, for the owner). Verify: group 8 has a checkbox for each finding number in `critique.md`.

## 2. Setup

- [x] 2.1 Install `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css`, `reka-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`; add the Vite plugin; add `components.json` (style new-york, `src/components/ui`, `@` alias, `@lucide/vue` icons) and the `cn()` helper in `src/lib/utils.ts`. Verify: `pnpm build` succeeds.
- [x] 2.2 Restructure `main.css`: `@import "tailwindcss"` and `tw-animate-css`, layer order `theme, base, legacy, components, utilities`, all current rules moved into `@layer legacy` unchanged. Verify: lint, typecheck and the full test suite pass; screenshots at 1440 px and 412 px, light and dark, match the pre-change ones apart from preflight differences, which are listed in `progress.md`.
- [x] 2.3 Define tokens with shadcn names plus our extras (orange, pass, code, rail) for light and `.dark`, map them in `@theme inline`, and add the motion tokens (two durations, one easing) with the reduced-motion base rule. Verify: the colour and contrast tests in `tests/app` pass in both schemes.
- [x] 2.4 Move slide Markdown styles into a `@layer components` block under the existing `.slide` class. Verify: theory slide tests pass and a 1440 px screenshot of lesson 1 shows unbroken code chips.

## 3. Shared components

- [x] 3.1 Add the shadcn-vue components Button, Toggle, Tabs, Dialog, AlertDialog, Collapsible, Badge, DropdownMenu and Tooltip to `src/components/ui`, with icon imports from `@lucide/vue`; fix any lint findings in the copied files instead of ignoring them. Verify: `pnpm typecheck` and `pnpm lint` pass.
- [x] 3.2 Replace the hand-made buttons (pager, Show solution, Reset, Previous/Next item, rail toggle) with Button variants, and remove their legacy rules. Verify: the affected `tests/app` tests pass; hover, pressed, focus and disabled states are visible in a screenshot set.

## 4. Component migration (one component per step, legacy rules deleted as each one moves)

- [x] 4.1 `LessonNav` (rail, stops, sections, collapse) in Tailwind, phone rail rows kept. Verify: navigation tests pass; 412 px screenshot shows aligned rows.
- [x] 4.2 `TheoryPanel` and `ChecklistPanel` in Tailwind; check status uses Badge; the icon-only pager below 300 px moves to Tailwind `@container` variants. Verify: theory and checklist tests pass and a 300 px wide theory column shows the icon-only pager.
- [x] 4.3 `CodeEditor`: HTML/JS switch uses Tabs, all `.cm-*` rules move into `EditorView.theme()`, task block and the measuring-line clip kept. Verify: editor tests pass; line numbers align with code at 412 px and 1440 px.
- [x] 4.4 `PreviewPanel`, `TranscriptPanel` (Step mode uses Toggle, Speaking uses Badge) and `TreePanel` (Collapsible). Verify: preview, step mode and tree tests pass; the pressed Step mode stays readable on touch emulation.
- [x] 4.5 `ExerciseWorkspace`, `LessonView`, `App` and `SplitHandle` styling in Tailwind, including the phone stacking rules as responsive utilities. Verify: layout and splitter tests pass; the 1440 px layout test still sees all five panels.
- [x] 4.6 Move the 24 class-based test selectors to roles, names or `data-testid`. Verify: `rg "querySelector\\(['\"]\\." tests/app` finds none and the suite passes.

## 5. Confirmation dialogs

- [x] 5.1 Replace `window.confirm` for Show solution and Reset with AlertDialog (Cancel, Escape and confirm; focus returns to the opener), and move the solution diff into the shadcn Dialog. Update the `window.confirm` stubs in `tests/app/workspace.test.ts` and `tests/app/app.a11y.test.ts`. Verify: the updated tests cover confirm and cancel for both actions, focus return, and the page staying still behind an open dialog.

## 6. Theme switch

- [x] 6.1 Add the theme menu (icon button "Theme: <current>", DropdownMenu with System, Light, Dark radio items) to the rail header with `useColorMode` reading and writing the app's injected storage and one shared storage-key constant; tests reset the `<html>` scheme class after each run. Verify: tests for the spec scenarios Default follows the system, Choosing light on a dark system, Choice remembered and Back to system pass.
- [x] 6.2 Add the inline script to `index.html` that applies the saved scheme before the bundle loads; keep the preview iframe free of the app scheme. Verify: tests for No flash of the wrong scheme (class present before the app mounts) and Preview unaffected pass.

## 7. Motion

- [x] 7.1 Apply the motion tokens to hover and press transitions, Collapsible, Dialog, AlertDialog and DropdownMenu. Verify: a reduced-motion test (emulated `prefers-reduced-motion: reduce`) finds no running transition or animation when opening the tree and pressing a button.

## 8. Critique findings

- [x] 8.1 F1: The splitters sit on top of real controls and steal their clicks. Verify: the fix described under F1 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.2 F2: The live preview gets the smallest slice of the right column. Verify: the fix described under F2 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.3 F3: The slide is cut off mid-line with no sign that it scrolls. Verify: the fix described under F3 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.4 F4: The header changes height between lessons and parts, so every pane top jumps. Verify: the fix described under F4 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.5 F5: The phone header wraps into a misaligned stack (owner decided: apply). Verify: the fix described under F5 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.6 F6: The task comes last in the hierarchy: the most important instruction is the quietest text. Verify: the fix described under F6 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.7 F7: There is no shared inner padding: first content under each header starts at a different offset. Verify: the fix described under F7 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.8 F8: The preview content is inset 8 px while every other pane uses 16 px. Verify: the fix described under F8 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.9 F9: Control heights run through five sizes. Verify: the fix described under F9 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.10 F10: Bars and headers do not share one height and border. Verify: the fix described under F10 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.11 F11: The dialog and its diff use their own padding. Verify: the fix described under F11 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.12 F12: Six radius values and two corner idioms in one screen. Verify: the fix described under F12 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.13 F13: Four border weights and two line colours. Verify: the fix described under F13 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.14 F14: Three idioms for "which one is selected". Verify: the fix described under F14 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.15 F15: Splitter grips are drawn as white pills on every hairline (owner decided: apply). Verify: the fix described under F15 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.16 F16: There is no pressed (`:active`) state anywhere. Verify: the fix described under F16 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.17 F17: Hover is a one-step tint that barely shows, and it is defined four different ways. Verify: the fix described under F17 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.18 F18: Focus rings come in five different shapes. Verify: the fix described under F18 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.19 F19: Disabled is only `opacity: 0.55` and a cursor. Verify: the fix described under F19 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.20 F20: Current/selected states are not shown the same way across the rail, tabs and checks. Verify: the fix described under F20 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.21 F21: Every structural change snaps in one frame. Verify: the fix described under F21 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.22 F22: Step mode shifts the guide's content down with no reserved space. Verify: the fix described under F22 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.23 F23: Two duration tiers and no shared motion tokens. Verify: the fix described under F23 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.24 F24: Three button looks in one pane group. Verify: the fix described under F24 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.25 F25: Rail rows and labels are small and low in the hierarchy. Verify: the fix described under F25 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.26 F26: Check rows repeat "Not yet" and a Hint button per row. Verify: the fix described under F26 in `critique.md`, shown in a screenshot at the width and scheme where it was found.
- [x] 8.27 F27: The accessibility tree has no hairline when closed and a different head height when open. Verify: the fix described under F27 in `critique.md`, shown in a screenshot at the width and scheme where it was found.

## 9. Finish

- [x] 9.1 Delete the empty legacy layer; `main.css` holds only tokens, fonts, base rules, the Markdown block and the reduced-motion rule. Verify: `main.css` has no component selectors and the full gate passes (`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`).
- [x] 9.2 Run the impeccable finish reviewer against `critique.md` and the screenshots at the three widths in both schemes; fix what it returns. Verify: verdict "ship".
- [x] 9.3 Refresh DESIGN.md, `.impeccable/design.json` and the README (theme switch, Tailwind/shadcn setup, `shadcn-vue add` for new components). Verify: the documented commands run as written.

## 10. Typography

- [x] 10.1 Replace Figtree with self-hosted Inter (variable, latin + latin-ext; Inter Display optical size for headings if available as a separate file) and keep JetBrains Mono for code with ligatures off (`font-variant-ligatures: none`, `font-feature-settings` with `calt` 0); remove the Figtree files and `@font-face` rules. Verify: `pnpm build` output contains no Figtree file, computed `font-family` of body text starts with Inter and of `.cm-content` with JetBrains Mono.
- [ ] 10.2 Typeset pass with impeccable (typeset mode) for the new font: type scale, line heights, letter spacing for headings and small text, spacing around text in panes, the rail, the guide and the editor; keep the shared control heights unless a size no longer fits. Verify: screenshots at 1440, 1280 and 412 in light and dark show no clipped or wrapped labels, the 1440 layout test still sees all five panels, and lint, typecheck, tests and build pass.
- [ ] 10.3 Update DESIGN.md and `.impeccable/design.json` typography (families, scale, line heights, ligature rule) and the README stack line. Verify: the documented families and sizes match `main.css`.

## Workflow follow-up

- Update `add-course-panels-and-css-course` with `openspec-update-change` for the Tailwind setup, then plan-check it before applying.
- Run `openspec-verify-change`, then sync specs and archive after merge.
