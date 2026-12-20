# Design

## Context

The lesson screen was rebuilt in the Audio Guide direction (commit b99f7ec; DESIGN.md; direction contract `.impeccable/surfaces/src-views-lessonview-vue.md`). The owner's review asks for a different arrangement, resizable panes, a focus-following step mode and a visual quality pass. Step mode today uses `createStepper` (`src/engine/run.ts`) on the visible preview through `virtual.next/previous/press`, and the UI returns focus to the pressed button (`useExerciseSession.ts`). See proposal.md for the full list.

**Spike result (task 1.1, `tests/app/stepper-focus.test.ts`):** the virtual reader follows real focus in a visible frame on its own. `virtual.start({ container })` registers a `focusin` listener, so `element.focus()` and user-event Tab move `virtual.activeNode`, the cursor box and `lastSpokenPhrase()` ("button, Menu, not expanded"). It does not re-announce a state change such as `aria-expanded` after Enter; dispatching a synthetic `focusin` on the focused element makes it re-announce ("button, Menu, expanded"). So no `start({ container: element })` fallback is needed: the guide listens to the reader, and a `MutationObserver` on the state attributes triggers the synthetic `focusin`.

## Goals / Non-Goals

**Goals:**
- Preview gets real room; every pane size is the learner's choice.
- The learner uses the preview with real keys while the guide narrates, as with a real screen reader.

**Non-Goals:**
- Changing the engine's checks, the lesson format or the content.
- A general docking/tabbing layout system; the arrangement is fixed, only sizes change.

## Decisions

### Layout

Desktop grid (≥ 1100 px): rail | theory column (slide, pinned pager, then the checklist) | editor column (task header + editor, Show solution / Reset) | preview column (preview on top, guide below, accessibility tree as a collapsible section under the guide). Column widths and the preview/guide split are CSS custom properties on the grid, set from stored sizes. Below 1100 px the columns stack in the same order without splitters. The wall label is removed; the guide line carries role, name and states.

### Splitters (`SplitHandle.vue` + `usePaneSizes`)

`@vueuse/core` provides pointer tracking (`useEventListener` on `pointermove`/`pointerup` with pointer capture), `useStorage` is not used, because sizes belong in the existing progress record (`a11y-training:v1`, key `layout`) next to `railCollapsed`; a small composable `usePaneSizes` reads and writes them with the existing debounced save. Each handle follows the WAI-ARIA APG window-splitter pattern: `role="separator"`, `aria-orientation`, `aria-valuenow/min/max` (percent of the container), `aria-controls` the primary pane, `aria-label` ("Resize editor and preview"), `tabindex="0"`; ArrowLeft/Right (or Up/Down) move 2% steps, Home/End jump to the limits. Panes have minimum sizes (editor ≥ 32 ch, preview ≥ 280 px, theory ≥ 260 px). The handle is a 8 px hit area with a 2 px line that turns orange and shows a grip while hovered, focused or dragged. While dragging, iframes get `pointer-events: none` so the drag is not lost over the preview. Rejected: a split-pane library (extra dependency for ~80 lines), CSS `resize` (no keyboard, no shared handles).

### Task header in the editor

A CodeMirror top panel (`showPanel` from `@codemirror/view`) renders the exercise intro as read-only, comment-styled text (`<!-- … -->` look, muted, wrapped). The panel gets an id and the editor content gets `aria-describedby` to it. The text is not part of the document, so code, saved edits, the solution diff and the checks are unchanged. The theory column's "Your exhibit" card is removed.

### Step mode that follows focus

Step mode attaches to the visible preview. A `focusin` listener in the preview document announces the newly focused element; a `MutationObserver` on the focused element's ARIA state attributes (`aria-expanded`, `aria-pressed`, `aria-checked`, `aria-selected`) and the frame's live regions re-announces changes, as screen readers do. Keys are never intercepted: they reach the page. Next item / Previous item stay as buttons and drive the virtual reader's reading cursor. The announcement text comes from the virtual reader so phrasing stays consistent: task 1.1 spikes whether the reader's cursor follows real focus in the visible frame; if it does not, the announcement is produced by a short `virtual.start({ container: focusedElement })` read of the first phrase (under the existing mutex). The current item is outlined in orange (existing `paintCursor`). The UI no longer moves focus back to the guide buttons. The on-screen Tab/Shift+Tab/Enter/Space/arrow/Home/End/Escape buttons are removed.

### Visual refinement

Neutral greys replace the teal-green surfaces: graphite rail and guide bar, neutral editor surface, grey panel borders; orange remains the only accent (current stop, speaking, splitter active, focus ring outline colour stays high-contrast ink), green only for passed. The editor gets a proper code surface (gutter, line highlight, selection colour from the palette) and a focus ring drawn outside its scroller so it is never clipped. Spacing moves to one 4 px-based scale with consistent pane padding; type gets a tighter, consistent ramp (UI 14/15 px, headings 18/22 px, mono 13 px) and line heights; the visible Alt+Arrow hint is removed (the shortcut remains in `aria-keyshortcuts` and the Next/Previous tooltips). The direction contract's OWN-WORLD line is updated for the grey ground before the build; DESIGN.md is regenerated after it.

## Risks / Trade-offs

- [The virtual reader may not follow real focus in the visible frame] → spike first (task 1.1); fallback reads the focused element as its own container.
- [Announcing on every focus and state change can flood the guide] → only the newest phrase is marked "Speaking"; the guide keeps the last 50 phrases.
- [Dragging over the preview iframe loses pointer events] → disable iframe pointer events during drag.
- [Three columns are tight at 1280 px] → minimum sizes plus remembered sizes; the rail stays collapsible; below 1100 px the layout stacks.
- [Removing the wall label and on-screen key buttons drops two features from the last redesign] → owner's explicit decision; the guide carries role, name and states.

## Migration Plan

Stored progress gains an optional `layout` object; missing or invalid values fall back to defaults.
