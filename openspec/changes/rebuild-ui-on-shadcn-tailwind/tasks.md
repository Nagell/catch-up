# Tasks

## 1. Critique

- [ ] 1.1 Run the impeccable critique on the current lesson screen (1440 px, 1280 px and 412 px wide, light and dark, step mode on and off) and write numbered findings to `critique.md` in this change folder; mark each layout finding that would break a guardrail (five panels visible at 1440 px, keyboard splitters with saved sizes, phone fixes) as "owner decides". Verify: `critique.md` exists and every finding names the element, the problem and the screenshot it was seen in.
- [ ] 1.2 Add one checkbox per finding under group 8 of this file (owner-decides findings listed separately, unchecked, for the owner). Verify: group 8 has a checkbox for each finding number in `critique.md`.

## 2. Setup

- [ ] 2.1 Install `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css`, `reka-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`; add the Vite plugin; add `components.json` (style new-york, `src/components/ui`, `@` alias, `@lucide/vue` icons) and the `cn()` helper in `src/lib/utils.ts`. Verify: `pnpm build` succeeds.
- [ ] 2.2 Restructure `main.css`: `@import "tailwindcss"` and `tw-animate-css`, layer order `theme, base, legacy, components, utilities`, all current rules moved into `@layer legacy` unchanged. Verify: lint, typecheck and the full test suite pass; screenshots at 1440 px and 412 px, light and dark, match the pre-change ones apart from preflight differences, which are listed in `progress.md`.
- [ ] 2.3 Define tokens with shadcn names plus our extras (orange, pass, code, rail) for light and `.dark`, map them in `@theme inline`, and add the motion tokens (two durations, one easing) with the reduced-motion base rule. Verify: the colour and contrast tests in `tests/app` pass in both schemes.
- [ ] 2.4 Move slide Markdown styles into a `@layer components` block under the existing `.slide` class. Verify: theory slide tests pass and a 1440 px screenshot of lesson 1 shows unbroken code chips.

## 3. Shared components

- [ ] 3.1 Add the shadcn-vue components Button, Toggle, Tabs, Dialog, AlertDialog, Collapsible, Badge, DropdownMenu and Tooltip to `src/components/ui`, with icon imports from `@lucide/vue`; fix any lint findings in the copied files instead of ignoring them. Verify: `pnpm typecheck` and `pnpm lint` pass.
- [ ] 3.2 Replace the hand-made buttons (pager, Show solution, Reset, Previous/Next item, rail toggle) with Button variants, and remove their legacy rules. Verify: the affected `tests/app` tests pass; hover, pressed, focus and disabled states are visible in a screenshot set.

## 4. Component migration (one component per step, legacy rules deleted as each one moves)

- [ ] 4.1 `LessonNav` (rail, stops, sections, collapse) in Tailwind, phone rail rows kept. Verify: navigation tests pass; 412 px screenshot shows aligned rows.
- [ ] 4.2 `TheoryPanel` and `ChecklistPanel` in Tailwind; check status uses Badge; the icon-only pager below 300 px moves to Tailwind `@container` variants. Verify: theory and checklist tests pass and a 300 px wide theory column shows the icon-only pager.
- [ ] 4.3 `CodeEditor`: HTML/JS switch uses Tabs, all `.cm-*` rules move into `EditorView.theme()`, task block and the measuring-line clip kept. Verify: editor tests pass; line numbers align with code at 412 px and 1440 px.
- [ ] 4.4 `PreviewPanel`, `TranscriptPanel` (Step mode uses Toggle, Speaking uses Badge) and `TreePanel` (Collapsible). Verify: preview, step mode and tree tests pass; the pressed Step mode stays readable on touch emulation.
- [ ] 4.5 `ExerciseWorkspace`, `LessonView`, `App` and `SplitHandle` styling in Tailwind, including the phone stacking rules as responsive utilities. Verify: layout and splitter tests pass; the 1440 px layout test still sees all five panels.
- [ ] 4.6 Move the 24 class-based test selectors to roles, names or `data-testid`. Verify: `rg "querySelector\\(['\"]\\." tests/app` finds none and the suite passes.

## 5. Confirmation dialogs

- [ ] 5.1 Replace `window.confirm` for Show solution and Reset with AlertDialog (Cancel, Escape and confirm; focus returns to the opener), and move the solution diff into the shadcn Dialog. Update the `window.confirm` stubs in `tests/app/workspace.test.ts` and `tests/app/app.a11y.test.ts`. Verify: the updated tests cover confirm and cancel for both actions, focus return, and the page staying still behind an open dialog.

## 6. Theme switch

- [ ] 6.1 Add the theme menu (icon button "Theme: <current>", DropdownMenu with System, Light, Dark radio items) to the rail header with `useColorMode` reading and writing the app's injected storage and one shared storage-key constant; tests reset the `<html>` scheme class after each run. Verify: tests for the spec scenarios Default follows the system, Choosing light on a dark system, Choice remembered and Back to system pass.
- [ ] 6.2 Add the inline script to `index.html` that applies the saved scheme before the bundle loads; keep the preview iframe free of the app scheme. Verify: tests for No flash of the wrong scheme (class present before the app mounts) and Preview unaffected pass.

## 7. Motion

- [ ] 7.1 Apply the motion tokens to hover and press transitions, Collapsible, Dialog, AlertDialog and DropdownMenu. Verify: a reduced-motion test (emulated `prefers-reduced-motion: reduce`) finds no running transition or animation when opening the tree and pressing a button.

## 8. Critique findings

- [ ] 8.1 Placeholder replaced in task 1.2 by one checkbox per finding; each is fixed and verified with a screenshot at the width where it was found.

## 9. Finish

- [ ] 9.1 Delete the empty legacy layer; `main.css` holds only tokens, fonts, base rules, the Markdown block and the reduced-motion rule. Verify: `main.css` has no component selectors and the full gate passes (`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`).
- [ ] 9.2 Run the impeccable finish reviewer against `critique.md` and the screenshots at the three widths in both schemes; fix what it returns. Verify: verdict "ship".
- [ ] 9.3 Refresh DESIGN.md, `.impeccable/design.json` and the README (theme switch, Tailwind/shadcn setup, `shadcn-vue add` for new components). Verify: the documented commands run as written.

## Workflow follow-up

- Update `add-course-panels-and-css-course` with `openspec-update-change` for the Tailwind setup, then plan-check it before applying.
- Run `openspec-verify-change`, then sync specs and archive after merge.
