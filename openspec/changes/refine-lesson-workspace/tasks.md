# Tasks

## 1. Spike

- [x] 1.1 Browser-mode test on a visible preview iframe: focus a button with real focus (`element.focus()` and user-event Tab) and check whether the virtual reader's cursor and `lastSpokenPhrase()` follow it; if not, verify the fallback (`virtual.start({ container: el })` first phrase) gives the same phrasing as read-through; record the chosen mechanism in design.md Context

## 2. Splitters and layout

- [x] 2.1 Add `@vueuse/core`; `SplitHandle.vue` (APG window splitter: role, orientation, values, label, arrows/Home/End, pointer drag with capture, iframe pointer-events off while dragging, highlighted handle) and `usePaneSizes` (progress `layout`, minimums, debounced save, invalid → defaults); verify with app tests: drag changes sizes and highlight state, ArrowLeft ×5 changes `aria-valuenow`, minimum enforced, sizes restored after remount
- [x] 2.2 New layout: theory (slide, pager, checklist) | editor | preview (guide, collapsible tree); remove the wall label and "Your exhibit" card; stacked order below 1100 px; verify with app tests (regions present in order, checks under the theory) and axe clean

## 3. Editor

- [x] 3.1 Task header as a CodeMirror top panel (comment style, `aria-describedby`), not part of the document; full, unclipped focus ring; proper code surface; verify the "Task header is not code" scenario (code, saved edits and solution diff exclude it) and the Escape-then-Tab test

## 4. Step mode that follows focus

- [x] 4.1 Focus-following guide on the visible preview (`focusin` + state `MutationObserver`, mechanism from 1.1, under the mutex), Next/Previous item buttons kept, key buttons removed, focus never moved out of the preview; verify the "Focus stays in the preview", "Stepping into a disclosure", "Reading non-focusable text" and "Restarting after an edit" scenarios in app tests

## 5. Visual refinement

- [x] 5.1 Update the direction contract's OWN-WORLD for the neutral grey ground (impeccable `surface-brief write`); then neutral greys for rail, guide bar and editor, orange as the only accent, green only for passed; one 4 px spacing scale and a consistent type ramp; remove the visible Alt+Arrow hint (keep `aria-keyshortcuts` and tooltips); verify AA contrast light and dark with the axe test and captures at 1280, 1440, 1920 and dark

## 6. Review and documentation

- [x] 6.1 Impeccable finish review on the captures (fix rounds until ship), then refresh DESIGN.md and `.impeccable/design.json` with the documenter; verify DESIGN.md names the splitter component and the grey colour roles
- [ ] 6.2 `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`; manual pass in the browser: resize every splitter by mouse and keyboard, work through a widget lesson part 2 inside the preview with step mode on

## Workflow follow-up

- Then continue with `add-course-panels-and-css-course` (its task 1.1 depends on this change).
