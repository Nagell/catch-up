# Design

## Context

The ARIA app (change `add-aria-training-app`, specs synced to `openspec/specs/`) renders learner code in same-origin runner iframes (`src/engine/render.ts`: `buildSrcdoc`, `renderFrame`), runs checks through `src/engine/run.ts` (`runExercise`, `createStepper`), and builds checks from `src/engine/check-builders.ts` against the Node-safe contract in `src/engine/contract.ts`. Courses and lessons are parsed by `src/content/parse.ts` and joined by `buildCatalog` in `src/content/catalog.ts`. The workspace components are being restyled by the lesson-screen redesign (direction contract in `.impeccable/surfaces/src-views-lessonview-vue.md`); new panels follow that design system. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Panels chosen by content, so a course for another subject needs no app code changes beyond any new panel types.
- CSS checks that test rendered results, sharing the existing runner, timeout and failure reporting.

**Non-Goals:**
- A plugin system for third-party panels; the catalogue is a fixed union type.
- Pixel or screenshot comparison.
- Simulating `:hover` (synthetic pointer events do not trigger it).

## Decisions

### Panel configuration

`PanelId = 'preview' | 'speech' | 'tree' | 'inspect' | 'checks'`. `parseCourse` and `parseLesson` read an optional `panels` list and validate it (known names, no duplicates, must include `preview` and `checks`). `buildCatalog` resolves each lesson's effective list (lesson override, else course list, else the default `['preview', 'speech', 'tree', 'checks']`) into `Lesson.panels`, so components never repeat the fallback. The workspace renders each panel with `v-if` on that list; the editor is unconditional. The engine still computes tree and transcript on every run (≈100 ms), because checks such as `spoken()` may need them even when their panel is hidden; skipping them is an optimisation not worth a second code path. Rejected: `subject: css` mapping to panel sets in code (every new mix would need an app change).

### Simulation in the runner

`SimulationSettings { reducedMotion, darkScheme, forcedColors, largeText, textSpacing }` (all boolean) is passed to `renderFrame` and applied after load, before the frame is handed to checks or shown:

- **Media queries:** walk every `CSSStyleSheet` in the frame (recursing into `@media`, `@supports`, `@layer` blocks) and rewrite each `CSSMediaRule`'s condition, replacing `prefers-reduced-motion`, `prefers-color-scheme` and `forced-colors` feature tests with an always-true `(min-width: 0px)` or always-false `(max-width: -1px)` according to the settings; the rule is deleted and re-inserted with the new condition at the same index. Bare features (`(prefers-reduced-motion)`) follow the spec's boolean-context rules. Learner `<style>` changes trigger a re-render anyway, so a one-time rewrite per render suffices.
- **`matchMedia`:** the frame's bootstrap script wraps `window.matchMedia` to answer the simulated features, so learner JS sees the same settings as learner CSS.
- **Dark scheme:** also sets `color-scheme: dark` on the root so UA defaults (form controls, canvas) follow.
- **Forced colours (approximation):** injects a stylesheet that sets `color`, `background-color`, `border-color` to system colours (`CanvasText`, `Canvas`, `LinkText`, `ButtonText`, `ButtonFace`, `Highlight`), removes `background-image`, `box-shadow`, `text-shadow`, and skips elements whose computed `forced-color-adjust` is `none` (marked by a pre-pass with a data attribute). Real forced colours also changes system colour values and SVG handling; the lesson says so.
- **Large text:** sets the root `font-size` to 200% of the browser default (simulates a user raising the default font size: `rem`/`em` text scales, `px` text does not), which is exactly the behaviour the lesson teaches. The switch is labelled "Larger default text (200%)".
- **Text spacing:** injects the WCAG 1.4.12 test styles (`line-height: 1.5`, `p { margin-bottom: 2em }`, `letter-spacing: 0.12em`, `word-spacing: 0.16em`, all `!important`).

Rejected: Chrome DevTools Protocol emulation (not available to a page), and duplicating stylesheets per setting (two sources of truth).

### Contrast

WCAG 2 relative luminance and ratio. The background is resolved by walking up ancestors and alpha-compositing `background-color` until an opaque layer; a `background-image` (including gradients) on any traversed layer makes the result "cannot compute". Text colour alpha is composited onto that background. Placeholder colour via `getComputedStyle(el, '::placeholder')`. One pure module (`src/engine/contrast.ts`), unit-tested with known pairs (`#aaa` on white = 2.32:1, `#767676` on white = 4.54:1).

### CSS check builders (added to `check-builders.ts`, Node-safe)

- `styleIs(target, property, matcher, { focused? })`
- `contrastAtLeast(target, ratio, { part?: 'text' | 'placeholder' })`
- `focusIndicatorVisible(target)`: renders fresh, records outline/box-shadow unfocused, focuses the element by keyboard (Tab via user-event until it is focused, falling back to `focus({ focusVisible: true })`), and requires a changed indicator whose colour has ≥ 3:1 against the adjacent background.
- `under(settings, ...assertions)`: runs the assertions in a fresh render with those settings.
- `reflows({ width = 320, settings? })`: fresh render with the runner frame at that width; fails when `scrollWidth > clientWidth`, naming the widest offending element, or when an element clips its text (`scrollHeight > clientHeight` with `overflow: hidden`).

`target` is `{ role, name? }` (resolved through the accessibility tree, as today) or `{ selector }`. `CheckContext` gains `fresh(options?: { settings?, width? })`; existing calls are unchanged.

### Inspect panel

Works on the visible preview iframe. Pick mode is a toggle button (`aria-pressed`); while on, a capture-phase `click` listener in the frame calls `preventDefault` and `stopPropagation` and selects the target. A `focusin` listener selects the focused element at any time, so tabbing through the preview inspects as it goes. The panel reads computed styles, contrast (`contrast.ts`) and a focus-indicator flag (outline or box-shadow differing from the element's unfocused snapshot taken at selection). The selection survives re-renders by an element path (tag + nth-of-type chain) and is cleared when the path no longer resolves.

### Persistence

Simulate settings are stored per exercise in the existing `a11y-training:v1` progress record (`exercises[id].simulate`), with the same corrupt-data fallback.

## Risks / Trade-offs

- [Programmatic focus may not match `:focus-visible` in Chromium in every case] → task 1 spike: confirm user-event Tab sets `:focus-visible` inside the runner iframe; fallback `focus({ focusVisible: true })` if supported; otherwise focus checks compare `:focus` styles and the lesson theory explains the difference.
- [CSSOM rewrite misses media queries in `@import`ed sheets or `<link>`s] → learner code is inline `<style>` only; documented in README.
- [Forced-colours approximation diverges from Windows High Contrast] → labelled as approximation in the switch and lesson; lesson links how to test the real mode.
- [Running extra fresh renders for `under` and `reflows` slows checks] → each is one render (≈50–150 ms); CSS lessons use few of them.
- [The redesign in progress changes the workspace components this change edits] → implement after the redesign lands; tasks start with a rebase check.

## Migration Plan

`panels` is optional, so existing content keeps working unchanged. The progress record gains an optional field; no version bump.
