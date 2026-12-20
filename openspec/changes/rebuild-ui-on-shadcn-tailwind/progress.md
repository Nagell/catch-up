# Progress

## 2.1 Install and wire Tailwind

- Added `tailwindcss`, `@tailwindcss/vite` 4.3.5, `tw-animate-css`, `reka-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`.
- `tailwindcss()` added to `vite.config.ts` plugins; `components.json` (new-york, neutral, `src/styles/main.css`, lucide) and `src/lib/utils.ts` (`cn()`) added.
- Gates: lint, typecheck, test (204 passed), build all pass. The `no-restricted-imports` rule is unaffected.

## 2.2 Layer the old CSS

- `main.css` now starts with `@layer theme, base, legacy, components, utilities;`, then `@import 'tailwindcss'` and `@import 'tw-animate-css'`. The `@font-face` rules stay outside any layer. Everything else sits unchanged in `@layer legacy { ... }` (re-indented only).
- Method: screenshots (1440x900, and 412x900 with `isMobile` and `hasTouch`; light and dark; `#/aria-basics/semantics`) before and after, plus a computed-style dump of every element in all 14 lessons (every slide, with the tree, step mode and solution dialog opened), at 1440 light and 412 dark. 152 states.
- First result with a plain wrap: 1440 px identical, 412 px different, and the dump showed more regressions in states the screenshots do not reach.

### Preflight differences

Regressions, fixed by a "browser defaults preflight removed" block at the top of the legacy layer (uses `revert`; delete it once the components that need it are rebuilt):

- Links lost their underline (`a { text-decoration: inherit }`). Seen on the Sources list at 412 px.
- Headings lost bold and their margins; `p`, `ul`, `ol` lost their margins (dialog title, text and diff headings were tighter).
- Unstyled lists lost bullets and numbers (`list-style: none`). Seen on the Sources list.
- `dialog` lost `margin: auto`, so the solution dialog sat at the top left instead of centred (largest regression, only visible with the dialog open).
- Slide tables lost cell padding (1 px) and `border-collapse: separate` (tabs lesson table was 2 px narrower per cell).

Differences left in place (no visible effect, or intended by shadcn's base):

- `-webkit-tap-highlight-color` is now transparent (the browser's tap flash on touch is gone).
- `tab-size` is 4 instead of 8 (no tab characters appear in any slide or `pre`).
- `appearance: button` on buttons (same look).
- `border-style: solid` with width 0 on every element (invisible).
- `vertical-align: middle` on `svg` and `iframe` (no geometry change in any of the 152 states).
- `display: block` on `svg`/`iframe`/`img` was not restored: no geometry change either.

Result: after the fix, 0 geometry differences in all 152 states, no colour differences, and all six screenshots are pixel-identical to the pre-change ones.

One odd note: `padding: revert` on `td, th` does not give back the browser's 1 px in Chromium, so the block sets `padding: 1px` explicitly.

Gates: lint, typecheck, test, build pass.

## 2.3 Tokens

- `main.css` now has, above the legacy layer: shadcn token names plus our extras with today's values (light in `:root`, dark in `.dark`), `@custom-variant dark (&:where(.dark, .dark *))`, `@theme inline` (all colours as `--color-*`, `--radius-sm..xl`, `--font-sans`, `--font-mono`), `@theme static` motion tokens (`--duration-fast: 120ms`, `--duration: 180ms`, `--ease-standard: cubic-bezier(0.2, 0, 0, 1)`), and the reduced-motion rule in `@layer base`.
- Name mapping (shadcn name = old name): `--background` = `--bg`, `--foreground` = `--text`, `--card` = `--surface`, `--muted` = `--surface-2`, `--muted-foreground` = `--muted`, `--accent` = `--tint`, `--primary` = `--accent`, `--primary-foreground` = `--on-accent`, `--primary-hover` = `--accent-hover`, `--border` = `--line`, `--input` = `--control-border`, `--ring` = `--focus`. New: `--card-foreground`, `--popover(-foreground)`, `--secondary(-foreground)`, `--accent-foreground`, `--destructive` (`--syn-invalid` values). `--radius` unchanged (0.75rem). Our extras keep their names.
- The names `--muted`, `--accent`, `--on-accent` and `--accent-hover` changed meaning or name, so their usages in the legacy rules were renamed (`--muted-foreground`, `--primary`, `--primary-foreground`, `--primary-hover`). The other old colour names stay in the legacy `:root` as aliases (`--bg`, `--text`, `--surface`, `--surface-2`, `--tint`, `--line`, `--control-border`, `--focus`); each alias goes with the last legacy rule using it.
- Temporary duplication for task 6.1 to remove: the dark values exist twice, in `.dark` and in `@media (prefers-color-scheme: dark) { :root:not(.light) { ... } }`, because the app has no theme switch yet. I checked all six combinations of OS scheme and `<html>` class (`dark`, `light`, none): the classes win over the OS, and no class follows the OS. Task 6.1 deletes the media block (and the `color-scheme: light dark` line in the legacy `:root` gives way to per-scheme `color-scheme`).
- The old reduced-motion block at the end of the legacy layer moved to `@layer base` (same rule).
- Not added: shadcn's usual `@layer base { * { border-color: var(--border) } body { ... } }`. It would change the look of the legacy rules. Task 3.1 decides when the copied components need it.
- `--font-mono` is still declared in the legacy `:root` as well as in `@theme inline`: Tailwind emits an unused theme variable only on demand, and `CodeEditor.vue` reads `var(--font-mono)` from TypeScript.
- Gotcha during the work: my first alias lines were rewritten by my own rename pass (code chips went dark). Caught by the screenshot comparison.
- Check: the same six screenshots and the 152-state computed-style dump match the pre-change ones (0 pixel differences, 0 geometry differences, 0 colour differences) in both schemes.
- Gates: see below.

## 2.4 Slide Markdown in `@layer components`

- The `.slide` rules (font, headings, paragraphs, lists, markers, code chips, `pre`) and `.chip` moved from the legacy layer into one `@layer components` block at the end of `main.css`, with a comment explaining `white-space: nowrap` and `glueChips()`. `.slide-scroll` (layout) stays in legacy.
- `.hint-text code` used to share a selector with the slide chip rule. It has its own legacy rule now, unchanged, so the move does not touch it.
- Check: lesson 1 at 1440 px (light): all 5 chips in the slide have `white-space: nowrap`, none spans two lines, `glueChips` produced one `.chip` wrapper. Screenshot looked at: `<button>`, `<a href>` and `<input type="checkbox">` stay whole. The six standard screenshots and the 152-state computed-style dump still match the pre-change ones (0 pixel, 0 geometry, 0 colour differences). Theory tests pass.
- Gates: lint, typecheck, test (204 passed), build pass.

## Shared scale (used by 3.2 onward; later tasks reuse it)

Decided before 3.2, from findings F7, F9, F10, F12, F13, F16–F19. Utility names are the ones `@theme inline` defines (note `rounded-sm` is 8 px in this theme, not Tailwind's default).

- Spacing: 4 px base. Pane padding `p-4` (16 px) on every side; 12 px (`gap-3`) between stacked groups in a pane; 8 px (`gap-2`) inside a control row or between a control and its icon.
- Control heights: 32 px default (`h-8`, `size-8` for icon buttons) and 24 px compact (`h-6`, `size-6`). Header and bar height: 44 px (`h-11`). Nav rows (rail stops, part tabs) are list rows, not buttons: 36 px (`h-9`).
- Radii: control `rounded-sm` (8 px), panel and dialog `rounded-lg` (12 px), `rounded-full` for discs and pills. Inline code keeps 4 px (`rounded-xs` is not defined: use `rounded-[4px]` until 9.1).
- Borders: control 1 px `border-input`; separator 1 px `border-border`. 3 px only for the focus ring and the current-tab underline. No global `* { border-color }` rule (decision for 3.1): our components name their border colour, so the legacy look cannot change.
- Focus ring: the `focus-ring` utility (3 px, 2 px offset; `--focus-ring` set to white on the dark rail and guide bar). Scroll regions that a parent clips, and the editor, use `focus-ring-inset` (same ring, offset -3 px).
- States on every control: hover = 12 % step toward the foreground (`color-mix`), pressed (`:active`) = 22 % step plus `translate-y-px`, hover only through `enabled:hover:` (Tailwind wraps `hover:` in `@media (hover: hover)`, so it does not stick on touch). Disabled = `bg-muted`, `border-border`, `text-muted-foreground`, `cursor-not-allowed`; no opacity.
- Motion: `duration-(--duration-fast)` (120 ms) and `ease-standard` for hover and press; `--duration` (180 ms) for disclosure and fades.
- Current/selected: orange disc ("you are here" in lists), 3 px orange underline for tabs, orange line for splitters; filled dark/orange toggle only for Step mode.
- Orange only for current/speaking/active splitter; green only for passed.

## 3.1 shadcn-vue components

- Ran `pnpm dlx shadcn-vue@latest add button toggle tabs dialog alert-dialog collapsible badge dropdown-menu tooltip -y`. The CLI also added a bogus `cn` dependency to `package.json` and imported `cn` from `'cn'` in 31 files; I reverted `package.json` and the lockfile and pointed the imports at `@/lib/utils`. Icons already come from `@lucide/vue`.
- Lint findings fixed in the files: `vue/multi-word-component-names` on Badge, Button, Collapsible, Dialog, Tabs, Toggle, Tooltip (each got `defineOptions({ name: 'Ui…' })`), and `vue/require-default-prop` on Button (defaults for `variant` and `size`). No ignore patterns added. Prettier reformatted the files to the repo style.
- Base border rule: not added (see the scale above).
- Gates: lint, typecheck, test (204 passed), build pass.

## 3.2 Button variants replace the hand-made buttons

- Variants in `src/components/ui/button/index.ts`: `default` (filled), `outline` (card fill, 1 px `border-input`), `secondary`, `ghost`; sizes `default` (32 px), `sm` (24 px, compact), `icon` (32 px), `icon-sm` (24 px). The scale is in the section above. `Button` sets `type="button"` unless `as` changes it.
- Converted: theory pager Previous/Next (outline; icon-only below 300 px through `@max-[300px]:` container variants, the label gets `sr-only`), Show solution, Reset, "Reset to the new starter", guide Previous/Next item, Hint (outline, `sm`), rail collapse toggle (ghost, icon; rail tokens override the hover/pressed fills; white focus ring on the dark rail).
- Legacy rules removed: `.button-row` (now `flex flex-wrap gap-2` in the template), `.rail-toggle` and its hover, the `@container` block with `.pager-label` and `.slide-controls button`, `.hint-button`, `button:disabled`. The global `button {}` rule, `button.primary`, `button[aria-pressed]`, `.guide-bar button`, `.editor-tabs button` and `.disclosure` stay: Step mode, the HTML/JS pair, the tree toggle and the dialog's Close still use them (4.3, 4.4, 5.1).
- Bug found by the screenshots, not by the tests: with `outline-none` in the base classes, `focus-visible:outline-3` drew nothing, because `outline-none` sets Tailwind's `--tw-outline-style` to `none`. Fixed with `focus-visible:outline-solid`. The computed outline is `solid 3px` with a 2 px offset.
- Screenshot set (1440 px, light and dark, Show solution and the pager): rest, hover, pressed (mouse down), keyboard focus, disabled Previous at slide 1. All five states differ visibly in both schemes. Disabled reads as a muted surface with muted text and no border emphasis.
- Findings: F19 closed (the only disabled buttons are the pager's). Partly done, finished with the components that still carry them: F16, F17, F18 (buttons only so far), F9 and F12/F13 (button size, radius and border), F24 (Step mode and the editor toggles are still the old looks, 4.3/4.4).
- Gates: lint, typecheck, test (204 passed), build pass. The first test run after a build showed 3 failures (a Hint test and the editor-tab contrast check, both timing: axe sampled the old `button` colour transition in the middle); five reruns were green. The old 150 ms transition on the HTML/JS buttons is the likely cause; 4.3 replaces them.

## 4.1 LessonNav in Tailwind

- New `@utility focus-ring` in `main.css` (3 px solid `var(--focus-ring, var(--ring))`, 2 px offset on `:focus-visible`): the one focus ring. A surface that is dark in both schemes sets `--focus-ring` to white (the rail does it with `[--focus-ring:white]`). `Button` uses it too (its own `outline-*` classes are gone).
- The rail root carries `group/rail` and `data-collapsed`; children use `group-data-[collapsed]/rail:` and the phone rows use `max-[1099px]:group-data-[collapsed]/rail:`. Phone layout kept as it was: a 4.25 rem label column (`grid-cols-[4.25rem_minmax(0,1fr)]`), stops in a nowrap row that scrolls sideways (`overflow-x-auto`, 3 px padding), labels and the progress count start at the title's left edge. Section label and stops stay in one grid row per group.
- Disc colours come from one `discClass()` (orange current, white done, outlined otherwise) instead of three CSS rules; the number is still drawn from `data-number` by `empty:before:content-[attr(data-number)]`, so `textContent` is unchanged for the tests. The classes `lesson-nav`, `course`, `lesson-number` and `lesson-title` stay on their elements as test hooks without styling (4.6 replaces them).
- Legacy rules deleted: everything from `.rail` through `.rail.collapsed .group + .group` (rail, head, title, toggle, nav, course progress, section, list, rows, `.disc`, `.done-mark`), the phone `.rail*` block, the `.rail :focus-visible` rule, and the rail/lesson-title entries in the visually-hidden list.
- Hover, pressed and focus on rows: hover `bg-rail-hover` (not on the current row), pressed `bg-black/35` plus a 1 px shift, white focus ring. Screenshot-checked in both schemes.
- Closed F25: the collapsed count reads "0/14" with "done" under it at 12 px (inline on phones); the expanded text was already "0 of 14 stops done". The current row has a 3 px orange bar at its left edge on top of the orange disc and the darker row. Group labels in the collapsed rail are 12 px.
- Not changed, on purpose: the phone rows' 3 px scroll padding clips 2 px of the focus ring at the top and bottom of the sideways rows (as before this change). A fix would change the phone rail height; left for 4.5 or the owner.
- Checked at 1440 px collapsed, 1700 px expanded and 412 px (touch), light and dark: rows aligned, labels aligned with the title.
- Gates: lint, typecheck, test (204 passed), build pass.

## 4.2 TheoryPanel and ChecklistPanel in Tailwind

- Both panels are utilities only. `.pane-head` moved from the legacy layer into `@utility pane-head` (`@apply`, 44 px, 1 px line, 16 px sides) so Preview, Tree and Editor keep using it; its rules are gone from legacy. Also new: `@utility focus-ring-inset`.
- Legacy rules deleted: `.theory` (both blocks, incl. `container-type`), `.pane-body`, `.checks-panel`, `.slide-scroll`, `.hint-text code` (dead: hint text is plain text), `.slide-controls`, `.position`, `.sources*`, the whole Checks block (`.summary`, `.checks*`, `.check-side`, `.status`, `.hint-text*`, `.complete`, `.tips`), the phone rules for `.theory`, `.slide-scroll`, `.checks-panel` and `.pane-checks .pane-body` (now `max-[1099px]:flex-none` / `overflow-visible` on the panels, so stacked lists keep their full height). `.pane-slide` and `.pane-checks` stay for 4.5. The slide Markdown block stays in `@layer components`.
- Container: the theory section has `@container`; the pager buttons use `@max-[300px]:w-8 @max-[300px]:px-0` and `@max-[300px]:sr-only` on the labels. Checked with a 260 px theory column (saved layout `theory: 14`): icon-only pager. Wider columns show the labels.
- F3: the slide scroller sits in a relative wrapper with a bottom fade (`from-card` to transparent, 48 px) that shows only while more text lies below (ResizeObserver on the scroller and the slide, scroll handler, re-measured on slide change; fades over `--duration`). Seen in both schemes; it disappears at the bottom and does not show on phones (no inner scroll there). Not done from F3: "give the slide area more height by default than the checks" — that is a default pane size (`--checks` in `usePaneSizes`, `LAYOUT_VERSION`), so it belongs with F2/4.5.
- F26: the status is the icon only (green tick or empty circle); "Passed"/"Not yet" stay as `sr-only` text in their own span after the label. One Hint button per failing row; a passing row's label spans the freed column, so rows wrap alike. Badge not used (the icon is the status).
- F7 (checks part): pane body is 16 px on all sides now (was 4/16/16); slide area 16 px all around (was 16/16/12). F7 stays open for the preview, guide and tree.
- Found while checking: the slide and check scroll regions' focus ring was clipped to a top and bottom line by the parent's `overflow: hidden`; they now use the inset ring.
- Tests: no assertion changed. A first version put the status inside the label's span and broke two exact-text queries (`getByText` is exact), so the label has its own span. The `checks` and `slide-controls` classes stay as test hooks without styling (4.6 replaces them).
- Gates: lint, typecheck, test (204 passed), build pass.

## 4.3 CodeEditor

- Decision, Tabs vs ToggleGroup: **Tabs**. The spec calls it "a JavaScript tab", the choice is exclusive, and one panel is always shown. The editor has one `EditorView` for both languages (the state is swapped), so there is one `TabsContent` with `force-mount` and a dynamic `value`, holding the editor host; Reka only writes `aria-controls` on the trigger whose panel exists, so no dangling reference (axe passes in both schemes). Without JavaScript (`hasJs` is false) there is no tab list and no `tabpanel`, only the plain host. Tests now use `getByRole('tab', { name: 'JavaScript' })` (was `button`): the role changed on purpose, no assertion value changed.
- `tabClass` (in `ui/tabs/index.ts`) is the one underline-tab look: full bar height, 3 px orange line for the current one, 12 %/22 % hover and pressed steps, inset focus ring. `TabsTrigger` uses it; the part links in 4.5 reuse it (`aria-current=true` variant is already in it). It sets `border-0 bg-transparent min-h-0` only because the global `button {}` legacy rule still exists (Step mode, tree toggle, dialog Close); those can go with 4.4/5.1.
- `CodeEditor` root is now the `<section aria-labelledby="editor-heading">` (the pane), moved in from `ExerciseWorkspace`. Focus is tracked in Vue (`update.focusChanged`, `data-focused`) so the pane ring and the hint (`invisible` until focused) no longer need `:has(.cm-focused)`.
- All `.cm-*` rules are in `EditorView.theme()`: clip (`overflow: clip`, `flex: 1`, `min-width: 0`), font size (`--text-code`, new in `@theme static`), tabular-nums gutter, hidden fold gutter, and the task block (`.cm-task`, `p`, `p + p`, no margin). Legacy rules deleted: `.pane-editor*`, `.editor`, `.editor-head`, `.editor-tabs`, `.editor-host*`, `.cm-task*`, `.editor-foot`, `.hint*` and their phone overrides. `.notice` stays for 4.5.
- Check: line numbers vs code lines at 1440 (gutter 1 at y=208, line 1 at y=208) and 412 with touch emulation (263/263 after scrolling the editor into view: CodeMirror estimates heights of lines that were never in view, so a full-page screenshot without scrolling shows a shifted gutter; the old code did the same). No horizontal scroll (scrollWidth = 412). Tabs checked light and dark at 1440.
- Test change: the focus-ring test finds the pane by role (`region` "Code editor") instead of `.pane-editor`.
- Gates: lint, typecheck, test (204 passed), build pass.

## 4.4 PreviewPanel, TranscriptPanel, TreePanel

- `Toggle` (Step mode): `toggleVariants` rewritten to the shared scale (32/24 px, 8 px radius, shared focus ring, hover and pressed behind `enabled:`); variants `outline` and `bar` (white on the dark guide bar, orange while on, its own hover colours while on). Under `hasTouch` + `isMobile` a tap leaves it orange with dark text (computed `rgb(242, 140, 40)` on `rgb(22, 23, 26)`), no stuck hover. `Badge` got a variant `orange` for "Speaking". Previous/Next item were already `Button`.
- `TreePanel` uses `Collapsible` (`as="section"`, trigger inside the `h2`). Reka renders no content while closed (the old `v-show` kept it in the DOM). Header is 44 px open and closed: line below when open (the splitter line sits above it), line above when closed (F27). Reka writes `aria-controls` itself.
- Legacy rules deleted: `.preview*`, `.errors*`, `.guide*`, `.transcript*`, `.speaking-label`, `.disclosure`, `.tree*`, `.guide-bar :focus-visible` and the phone rules for them. `.pane-stage`, `.pane-guide`, `.pane-tree` stay for 4.5. The transcript and tree lists keep their `transcript`/`tree` classes (and `spoken-text`, `phrase`) as hooks for tests until 4.6.
- F8: preview inside 16 px padding, the learner's page is an inset 8 px-radius, 1 px-bordered white surface (still `color-scheme: light`). F2 (default part, rest in 4.5): `DEFAULT_LAYOUT` stage 22 → 38 and tree 22 → 20; `LAYOUT_VERSION` 2 → 3 (the splitter test that asserts the stored version now expects 3). At 1440x900 the preview pane is 38 % of its column; at 1280x800 the iframe is 173 px tall (was ~116).
- F22: on desktop (≥ 1100 px) a 44 px row for Previous/Next item is reserved while step mode is off (the buttons only exist in step mode, a test asserts that), and both notes are two lines (step note shortened: "Click or Tab into the preview and use your keyboard. …"; `min-h` of two lines). Measured: the list's top is identical with step mode on and off (519 px at 1440, 503 px at 1280). The price is a blank 44 px band in the guide while step mode is off. On phones the row is not reserved.
- F23 (the speaking row): outline, background and colour now share one transition (`--duration`). F23 stays open for the other transitions (task 7).
- Bug caught by screenshots: the legacy global `button {}` rule still gives border, radius, background and a 28 px minimum height to any new `<button>`, so the tree trigger and the tab triggers carry `border-0 rounded-none bg-transparent`. Delete those when the global rule goes. Another one: with `hasJs` the editor host sat in a row flex container (`TabsContent`) and its `flex-basis: auto` widened the whole page on phones (scrollWidth 2074): `TabsContent` is `flex-col` now (scrollWidth 412 again).
- Check, 412 px with touch: line numbers align (318/318) on the Tabs lesson and the page does not widen.
- Closed: F8, F22, F24 (Step mode, Hint, editor tabs and tree toggle are all the shared Button/Toggle/Tabs/Collapsible now), F27.
- Gates: lint, typecheck, test (204 passed), build pass.

## 4.5 ExerciseWorkspace, LessonView, App, SplitHandle

- All layout is utilities now. The phone stacking (`max-[1099px]:`) is on the same elements as before: shell `block`, workspace and columns `block`, columns `flex-none` and `min-w-0`, the 1 px top lines between stacked panes (`[&>*+*]:border-t` on the columns, `border-t` on the editor and preview columns), slide/checks/stage/guide `flex-none`, the open tree pane `overflow-visible`, splitters `hidden`. Safe-mode banner and skip link are utilities too (skip link: `top-[-4rem]` until focused).
- `SplitHandle`: styling in the template, state as `data-dragging` (was a `dragging` class; the splitter test reads the attribute, same assertions). The global `html.is-resizing` rules (cursor, iframe `pointer-events: none`) moved to `@layer base`.
- F1: the hit area is an 8 px strip beside the line (vertical: right of the line, over the next pane's padding; horizontal: above the line), not 24 px centred on it. Measured at 1440: pager buttons end at y=484, handle 484–492; Step mode starts 383, handle 369–377; the tree toggle starts 723, handle 715–723. The vertical strip still overlaps the tree toggle's left 8 px, so the tree header is `relative z-3` and wins there (`elementFromPoint` at the toggle's left edge returns the button). Coarse pointers (`pointer-coarse:`) get 16 px.
- F15: the grip is drawn only on hover, keyboard focus and drag (orange while dragging, orange line on all three), never takes the pointer. Keyboard use unchanged (APG separator, arrow keys, Home/End, saved sizes; all splitter tests pass).
- F18 (rest): the grip's focus ring is the shared 3 px / 2 px offset; the programmatically focused title has no ring (`outline-none` on the h1; focus still moves).
- F4: the header is 52 px on desktop for every lesson (title, part tabs and the count share one row); the workspace top is y=65 in lesson 1 and lesson 11 (was 62 and 94). F5: on phones the count sits under the title at the pane text's left edge and the part tabs are one sideways-scrolling row.
- Part links use `tabClass`, so part tabs and HTML/JavaScript are one component look (F14, F20); radii and heights follow the scale (F9, F12).
- F2: `DEFAULT_LAYOUT` was changed in 4.4 (stage 38 %, tree 20 %, `LAYOUT_VERSION` 3); the preview pane is 38 % of its column at 1440x900, the iframe 30 %.
- F6 (missed in 4.3, done here with it): the task block is plain 14 px sans text in the code colour with a small "Task" label instead of an italic comment with `<!-- -->` marks. It still has no margin, so the gutter stays aligned (1440: 305/305; 412 touch: 309/309). The test that asserted `fontStyle === 'italic'` now asserts `normal` and that the block contains "Task".
- Closed in this task: F1, F2, F4, F5, F6, F7, F9, F12, F14, F15, F16, F17, F18, F20. Not closed: F10 (title bar is 52 px, panes 44 px), F11, F13 (the solution dialog still uses its own border and padding), F21, F23 (task 7), F3/F19/F25/F26 were closed earlier.
- Tests: no other assertion changed. The classes `columns`, `col-editor`, `transcript`, `tree`, `spoken-text`, `phrase`, `slide-controls`, `lesson-nav`, `course`, `lesson-number`, `lesson-title`, `summary`, `checks`, `status` stay only as test hooks until 4.6.
- Gates: lint, typecheck, test (204 passed), build pass.

### What is left in the legacy layer after 4.5

For tasks 5–7 and 9.1:
- Browser-defaults block (`revert` for headings, lists, `dialog`, tables, links) — needed by the solution dialog and slide Markdown; the slide block uses it too.
- `:root` legacy variables: `--font`, `--font-mono`, type ramp `--fs-*`, spacing `--s-*`, `--radius-sm`, `--ease`, and the old colour aliases (`--bg`, `--text`, `--surface`, `--surface-2`, `--tint`, `--line`, `--control-border`, `--focus`). `CodeEditor.vue` reads `--font`, `--font-mono`; the slide block and the dialog read the rest.
- Base element rules: `*` box-sizing and scrollbar colours, `::selection`, `html`, `body`, `h1-h3` balance, `a` colour and underline, `code`, `pre`, global `:focus-visible`, `.visually-hidden` (used by `parse.ts` and the diff).
- The global `button {}` rule, `button.primary`, `button[aria-pressed]` — only the dialog's Close button still needs them; the tab and tree triggers carry `border-0 rounded-none bg-transparent min-h-0` to escape it (remove those when it goes).
- `.solution-dialog` (+ backdrop, h2, h3), `html:has(dialog[open])` scroll lock, `.diff*` — task 5.1.
- `.slide` Markdown block stays in `@layer components` (kept by design).

## 4.6 Tests use roles, not classes

- Check command (finds nothing): `grep -rnE "querySelector(All)?(<[^>]*>)?\(['\"][^'\"]*\.[a-zA-Z]" tests/app --include='*.ts'` (the pattern from the task, plus an optional generic argument, because the tests call `querySelector<HTMLElement>(...)`). `rg` with the same pattern also returns nothing.
- Replaced: nav links and headings by `navigation "Lessons"` + `link`/`heading`; the editor by `textbox "HTML code"`, the editor pane by `region "Code editor"`, the editor view found from the textbox, the editor's lines from `view.contentDOM.children` (new `editorLines` in `harness.ts`) and the task block by its id (`code-editor-task`); the transcript and the tree by `list "Transcript"` and `list "Accessible elements"`; the check statuses by their text; the pager row by the Next button; the check summary by the visible "checks pass" text. `data-testid` is used only for the columns container (`columns`) and the guide's visually hidden spoken sentence (`spoken-text`), where no role fits; the existing `check-announcement` stays.
- Hook classes removed from the components: `lesson-nav`, `course`, `lesson-number`, `lesson-title`, `summary`, `checks`, `status`, `slide-controls`, `transcript`, `tree`, `phrase`, `spoken-text`, `name`, `col-editor`, `columns`.
- No assertion weakened. The transcript row text drops the "Speaking" badge before it is compared (it used the inner `.phrase` span before). The real-content nav test compares "N. Title" at the start of each link (the link's text also carries a done label).
- Gates: lint, typecheck, test (204 passed), build pass.

## 5.1 Confirmation dialogs

- `ConfirmDialog.vue` wraps AlertDialog around a trigger button (title, one sentence, Cancel + a confirm button named after the action). Used for Show solution, Reset and "Reset to the new starter". Reka returns focus to the trigger on Cancel, Escape and confirm, so the opener is the button itself. `window.confirm` is gone from `src/`.
- `SolutionDialog.vue` is the shadcn Dialog: header (title + the explanation as the description), the diff scrolling in the middle, a Close button in a footer on the right. Semantics kept: `section` "HTML diff" / "JavaScript diff", `ul`, the sr-only "added: " / "removed: " words, `code` lines. It has no trigger, so `@close-auto-focus` is prevented and the workspace focuses Show solution itself (test: focus on Show solution after Close and after Escape).
- Page scroll lock: Reka sets `overflow: hidden` on `body` while a dialog is open. Test at 412 px: a real wheel event scrolls the page without a dialog (control) and does not with the AlertDialog or the solution Dialog open; `scrollY` is the same before, during and after (no jump).
- shadcn dialog files adjusted to the shared scale: `p-4`, `gap-3`, `rounded-lg`, 1 px `border-border`, `bg-card`; header text left-aligned, footer a right-aligned row (also on phones), title 18 px bold, description 14 px muted. The unused corner X of `DialogContent` got the shared focus ring.
- F11 closed: dialog padding 16 px like the panes, diff block 8 px vertical padding inside, 8 px at the sides, Close in the footer on the right (1440 px light screenshot).
- F13 closed: the global 1.5 px button border is gone with the rule; the remaining 2 px borders (rail discs, empty check circle) and the 1.5 px speaking outline are 1 px now. Only the focus ring and the tab underline are 3 px.
- Legacy rules deleted: global `button {}` with hover, `button[aria-pressed]`, `button.primary`, `.solution-dialog*`, `html:has(dialog[open])`, `.diff*`. The escape hatches (`border-0 rounded-none bg-transparent min-h-0`) are gone from `TreePanel` and `tabClass`.
- Tests: the `window.confirm` stubs in `workspace.test.ts`, `progress.test.ts` (stale starter) and `app.a11y.test.ts` drive the AlertDialog. New: confirm, cancel (button) and Escape for both actions, focus return in each case, "no `confirm()` call", scroll lock. The axe test for the dialogs audits `document.body` (the dialogs are portalled) and waits for the fade (`settled()` in `harness.ts`).

## 6.1 Theme menu

- `src/theme.ts` exports `THEME_STORAGE_KEY = 'a11y-training:theme'`. `AppContext` now carries `storage` (the same `Storage` the progress store gets; default `window.localStorage`), so `ThemeMenu.vue` reads and writes the injected one. Stored values are VueUse's: `auto`, `light`, `dark`.
- `ThemeMenu.vue` (rail header, after the lesson-titles toggle so the toggle keeps its place): ghost icon button, accessible name "Theme: System|Light|Dark", icon Monitor/Sun/Moon, DropdownMenu with three radio items (`menuitemradio`, `aria-checked`). `useColorMode({ storage, storageKey })`: `store` is the choice, the library puts `light` or `dark` on `<html>` (resolving `auto` through `prefers-color-scheme`). Collapsed desktop rail: the two buttons stack; phones: they stay in the header row.
- The temporary `@media (prefers-color-scheme: dark) { :root:not(.light) { ... } }` block is deleted: the class is the only source. `color-scheme` is now per scheme (`:root` light, `.dark` dark) instead of `light dark` in the legacy `:root`.
- Menu and tooltip styling on the shared scale: menu `rounded-lg`, 1 px `border-border`, items 32 px high with the 12 % hover step; tooltip `rounded-sm`.
- `harness.ts`: `unmount()` now resets the `<html>` scheme class and `color-scheme`; new `emulateScheme()` (CDP media emulation, used by the a11y and theme tests) and `resetScheme()`.
- Tests (`tests/app/theme.test.ts`): Default follows the system (dark and light), radio items with checked state, Choosing light on a dark system (class, background, checked Light), Choice remembered (re-mount with the same storage), Back to system, keyboard open and Escape with focus back, storage is the injected one (real localStorage untouched). Axe: the open menu in both schemes (only the menu is audited: the page behind it is `aria-hidden` by design and the menu sits outside the landmarks).

## 6.2 No flash

- `index.html` has a small classic inline script in `<head>` (before the module script, not deferred): reads `a11y-training:theme` from `localStorage` in a try/catch; `dark` wins, `light` wins, anything else (missing, `auto`, storage blocked) follows `matchMedia('(prefers-color-scheme: dark)')`. It adds `dark` or `light` to `<html>` and sets `style.colorScheme`. The `<meta name="color-scheme" content="light dark">` stays for the canvas before any script runs.
- Side effect handled: the inline `color-scheme` would stay stale after a switch in the menu, so `ThemeMenu.vue` passes `onChanged` to `useColorMode` and keeps `style.colorScheme` equal to the resolved mode.
- `tests/app/theme-script.test.ts`: the key literal in `index.html` equals `THEME_STORAGE_KEY`; the script comes before the module script; eight storage × system combinations run against stubs (incl. a throwing storage); No flash: with a saved light choice on an emulated dark system the script runs against the real `<html>`, the page is light before the app mounts (`color-scheme`, body background), and a `MutationObserver` records that `dark` is never on `<html>` until after the app has mounted; Preview unaffected: in the dark app the preview body computes transparent background and `rgb(0, 0, 0)` text, the iframe's own `color-scheme` is `normal` and its surface `rgb(255, 255, 255)`.
- The preview iframe needed no change (it already carried `[color-scheme:light] bg-white` from 4.4).

## 7.1 Motion

- Two tokens, one easing, used everywhere: `duration-(--duration-fast)` (120 ms) for hover, press, focus-less colour changes (Button, Toggle, Tabs, tree trigger, rail rows, splitter); `duration-(--duration)` (180 ms) for disclosure, fades and the check/disc colours; `ease-standard` on all of them. The only literal durations left are the two authored completion animations (`disc-fill` 260 ms, `check-draw` 300 ms in `LessonView`), kept on purpose.
- New `@utility popup-motion` (main.css): sets `--tw-ease` and `--tw-duration` (180 ms in, 120 ms out on `[data-state=closed]`), which tw-animate-css's `animate-in`/`animate-out` read. Added to the Dialog and AlertDialog content and overlay, DropdownMenu content and Tooltip content; the shadcn `duration-200` is gone.
- Tree (Collapsible): on desktop the pane's `flex-basis` goes between 44 px and `--tree` over 180 ms (the pane carries `data-animating` for 220 ms after a toggle only, so dragging the splitter stays instant) while the content fades in or out (Reka waits for the fade before it unmounts the content); on phones the content grows in height with tw-animate's `collapsible-down/up`. Measured at 1440 px, frames of the pane height: closing `164,149,109,86,71,62,55,50,47,45,44`, opening `44,60,100,123,137,147,153,158,161,163,164` (was one jump); with reduced motion `164,44` and `44,164`. The guide above follows smoothly (it is the flex-1 pane).
- Slide swap: the slide body is keyed by the slide number and fades in (180 ms) once the learner has changed slide (not on the first render). Hint panel fades in (Vue `Transition` with the same classes; closing stays instant), "Exercise complete" fades in, the check circle cross-fades its fill and border (`transition-colors`, 180 ms).
- Reduced motion: still the single rule in `@layer base` (`animation: none !important; transition: none !important`). Reka's Presence sees no animation and unmounts at once.
- Tests (`tests/app/motion.test.ts`): with `prefers-reduced-motion: reduce` emulated, closing and opening the tree shows it with `document.getAnimations()` empty, animation name `none`, transition duration `0s` on the trigger and the pane; hover and press on Reset change the background and translate at once with nothing running; the confirmation dialog appears with nothing running. Controls with motion allowed: the button has `0.12s`, hover and the tree toggle start animations, the pane transitions in `0.18s`, a dialog enters with `0.18s` and `cubic-bezier(0.2, 0, 0, 1)`.
- Closed F21 and F23.

## Reviewer fixes A and B (after 7.1)

- A: the screen reader guide no longer reserves a blank 44 px row. In step mode Previous item and Next item are icon `Button`s (new variant `bar`, white on the dark bar like the Step mode toggle; lucide `SkipBack`/`SkipForward`, `aria-label`, `Tooltip`) in the guide bar between the heading and Step mode, inside the `group` "Move the reader". Outside step mode they do not exist (test). The step-mode note keeps its two-line minimum height on desktop, so the list top is the same with step mode on and off (tested at 1440 px: within 1 px); the note sits directly under the bar. At 412 px the bar stays one 44 px row (test). This replaces the reserved row noted under F22 in 4.4; F22 stays closed because the list still does not move.
- B: the task block's label reads "Task" in sentence case, the text's own size (14 px) and weight 600, no uppercase or letter spacing (no eyebrow, per DESIGN.md). Block look otherwise unchanged. The test now asserts the label's computed style.

## F10 and what is left in the legacy layer

- F10 closed: the lesson title bar is 44 px on desktop (`min-[1100px]:h-11`, was 52 px) with the same 1 px `border-border` line under it and 16 px side padding as the pane headers. The 32 px disc, the 22 px title, the part tabs (full bar height, 3 px underline) and the progress count fit; checked on all 14 lessons at 1100 and 1280 px (height 44, no horizontal overflow) and shown at 1440 px with and without part tabs. Test: title bar, Theory, Checks, Code editor, Live preview, guide bar and tree header are all 44 px tall, and the title bar's line equals the pane headers' line (width and colour). Workspace top is now y=57 (was 65). The editor head keeps `code-rule` for its line because it sits on the code-head fill.
- Dead legacy items removed: `dialog` from the browser-defaults revert list (no `<dialog>` any more) and the variables `--ease`, `--surface`, `--control-border`, `--fs-xs`, `--fs-sm`, `--s-6`, `--s-8` (nothing read them).

### What is left in `@layer legacy` (for 9.1)

- Browser-defaults block (`revert` for headings, `p`, lists, `pre`, `blockquote`, `figure`, `hr`, links, tables): the slide Markdown block and its tables/lists rely on it.
- `:root` variables: `--font`, `--font-mono` (`CodeEditor.vue` reads both), type ramp `--fs-md/lg/xl/mono`, `--lh-*`, spacing `--s-1..5` and `--radius-sm` (read by the slide block and the base `pre`), and the old colour aliases `--bg`, `--text`, `--surface-2`, `--tint`, `--line`, `--focus` (read by the base rules and the slide block).
- Base element rules: `*` box-sizing and scrollbar colours, `::selection`, `html` (accent and caret colour), `body`, `h1-h3` balance, `a` colour and underline, `code`, `pre`, the global `:focus-visible` ring, `.visually-hidden` (used by `parse.ts` for the external-link note).
- No component selector is left: the global `button`, dialog and diff rules are gone (5.1). The `.slide` Markdown block is already in `@layer components`.

## 9.1: the legacy layer is gone

- `main.css` is 528 lines (was 614). Layer order is `theme, base, components, utilities`. It holds the imports, `@font-face`, tokens (`:root`, `.dark`), `@theme inline`/`static`, `@layer base`, the `.slide` block (plus `.chip`) in `@layer components`, the custom utilities and the reduced-motion rule.
- Moved to `@layer base`, with Tailwind theme values in place of the old aliases: box-sizing and scrollbars, `::selection`, `html`, `body`, `h1-h3` balance, `a`, `code`, `pre`, the global `:focus-visible` ring and `.visually-hidden` (used by `parse.ts`). Old variables removed: `--font`, `--fs-*`, `--lh-*`, `--s-*`, `--radius-sm` override, `--bg`, `--text`, `--surface-2`, `--tint`, `--line`, `--focus`. `--font-sans` and `--font-mono` now live in `@theme static` (CodeEditor reads them from TypeScript; it reads `--font-sans` instead of `--font`).
- Dropped the browser-defaults `revert` block entirely, plus the `td, th` padding. Slides render only `h2`, `p`, `code` and `span` (all 45 slides checked), so nothing used the reverted margins, heading sizes, list styles or table defaults. The one exception was two elements that relied on the reverted top margin: the "Sources" `h3` in `TheoryPanel.vue` and the course progress `p` in `LessonNav.vue` now carry `mt-3.5` (14 px, what the revert gave them). Kept in `base` for links: `text-decoration-line: underline` (what `revert` gave bare anchors).
- Kept on purpose: `.slide ul/ol/li/h3/h4` rules, since the Markdown block must stay complete for lessons that add lists or headings later; `.chip` (used by `glueChips()`).
- Visual check: computed styles of every element on lessons 1, 11 and 14 (1440 light/dark, 412) and of every slide element in all 45 slides are identical before and after. Screenshots (1440 light/dark and 412 light, lessons 1 and 11, solution dialog, step mode, theme menu, editor scrolled into view) differ by at most 8 px at the scrollbar and splitter edge, and by the same amount between two runs of the same code (render noise).

## Finish-review fixes (rail, scroll fades, part tabs, disabled guide button)
- Rail: the 3 px orange bar on the current row is gone. The current stop shows only the orange disc and the `bg-rail-current` fill, which is now lighter than the rail in both themes (light `#4a4e56` on `#26282c`, dark `#353941` on `#0a0b0c`), neutral graphite, and distinct from the hover fill.
- Scroll fade: one mechanism, `useScrollFade` (src/components/useScrollFade.ts) plus the `scroll-fade` utility in main.css. It runs in the slide text, the checks, the transcript and the accessibility tree. The fade shows only while more is below, ignores pointer events, and moves in by 3 px while the scroller shows its focus ring. Full-height phone lists do not scroll, so they never fade. The tree got an inner scroller so the fade can sit above it.
- Part tabs: below 1100 px the tabs wrap onto further rows (`flex-wrap`, 36 px rows, no horizontal scroll).
- Guide bar buttons: the `bar` variant has a disabled style (transparent fill, muted border and icon, `cursor-not-allowed`). Neither step button is disabled anywhere in the app today (both stay enabled at the first and last item); the greyed Next in the old dark capture was a hover transition caught mid-frame. The style is ready for when a step button is disabled. No behaviour change was made.
- Tests: tests/app/scroll-fade.test.ts (fade toggles with scroll position in three panes, no pointer events, no fade when it fits; the disabled guide-bar button computes a transparent fill).
- Review captures in .impeccable/review/ refreshed: desktop, mobile, lesson11-1440, lesson11-1280-dark, lesson11-412, user-1280, step-1440, step-1440-dark.

### Flaky motion test
- `tests/app/motion.test.ts` "hovering and pressing a button" failed about 1 run in 4 with `translate` `none` instead of `0px 1px`. Cause: the test viewport is phone-sized (414 × 896) and the Reset button's centre sat at y ≈ 905, below the fold. The raw `mousePressed` at that point reached nothing, so `:active` never applied (`elementFromPoint` returned null, `:hover` was sometimes lost too). The earlier `backgroundColor not hovered` check passed by accident, because the lost hover also changes the colour. No app bug; the app applies the pressed state correctly.
- Fix: the test scrolls the button into view before hovering and asserts that `elementFromPoint` at the press point is the button. No assertion was loosened. 20 consecutive green runs of the file, then the full suite.

### 10.1 Inter
- Fetched from Google Fonts' css2 endpoint with the `opsz,wght@14..32,100..900` axes, because `impeccable font-fetch` only takes discrete weights and has no optical-size axis. Files: `inter-latin.woff2` (71 KB) and `inter-latin-ext.woff2` (130 KB), one variable file each (opsz 14 to 32, wght 100 to 900). Figtree files (about 30 KB together) are deleted. The Google build is subset: it has `tnum`, `pnum`, `calt` but not `cv11` or `ss01`, so those are not used. Tabular numbers were already set where counts show.
- `font-optical-sizing: auto` on body: the browser picks the display cut for large headings by itself.
- `--font-sans` is Inter plus `ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif`. Ligatures off for `code, pre, kbd, samp, .font-mono` (also for Tailwind's `font-mono`) and in the CodeMirror theme (was already set on `.cm-scroller`).

### 10.2 Typeset pass
- Scale (Inter): 12 px labels (line 1.35, +0.005em), 14 px UI text (1.4), 15 px body and slide text (1.4 and 1.6, 1.65 in dark), 18 px section headings (1.3, -0.014em), 22 px slide h2 and 24 px lesson title (1.2 to 1.25, -0.02em). Code 13 px, line height 1.6 (editor was 1.7).
- Weights: 800 is gone. Lesson title and slide h2 700, other headings, pane heads, dialog titles and nav numbers 600, body 400. Slide spacing: paragraphs 14 px, h3 24 px above, list items 6 px, code chip padding 0.1em 0.3em.
- Scale lives in `@theme` (`--text-xs/sm/lg` with line height and tracking), so the `text-*` classes carry it. No control heights or colours changed. No test asserted a font size, so no test changed.
- Before (Figtree) vs after (Inter) at 1440, 1280, 412, light and dark, lessons semantics and tabs, step mode on: nothing clipped. Inter is wider: two check rows ("Save draft" is a button) now wrap to two lines beside the Hint button; the row height already allows it.

### 10.3 Docs
- DESIGN.md (front matter, Typography section, key characteristics) and `.impeccable/design.json` (role notes, title-bar sample) now describe Inter, the weights 600/700, the new line heights, the small tracking, the 12 px floor and the ligature rule. README gets the fonts on the stack line. Checked against `main.css`: families, `--text-xs/sm/lg`, `.slide` sizes and the editor line height 1.6 match.
