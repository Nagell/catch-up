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
