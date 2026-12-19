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
