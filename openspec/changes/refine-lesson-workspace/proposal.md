# Proposal

## Why

After using the redesigned lesson screen, the owner found it cramped and hard to work in: the live preview is too small, panes cannot be resized, the editor reads like a plain text field with a half-clipped focus ring, spacing and type feel rough, and step mode pulls focus out of the preview so you cannot use the page like a screen-reader user. This change reworks the workspace before the CSS course (`add-course-panels-and-css-course`) builds on it.

## What Changes

- New three-column layout: theory slide with the checks under it | editor | large live preview with the screen-reader guide (and the accessibility tree, collapsible) under it.
- Every boundary between columns and between stacked panes is a draggable splitter (VueUse) with a handle that highlights while dragged, operable by keyboard as a WAI-ARIA window splitter; sizes are remembered.
- The exercise task text moves out of the theory column into a read-only, comment-styled header on top of the editor (not part of the learner's code).
- Step mode follows focus: the learner works inside the preview with real keys (Tab, Enter, arrows go to the page) and the guide announces and outlines whatever gets focus; Next item / Previous item buttons remain for reading non-focusable content. The on-screen Tab/Enter/arrow key buttons are removed.
- Visual refinement: neutral grey replaces the teal-green surfaces (rail, guide bar, editor tint), orange stays the only accent, green only means "passed"; a proper editor surface and focus ring; a spacing and type pass.
- Removed: the wall label (it repeated the guide) and the visible "Alt+Left/Right arrow" hint (the shortcut stays, exposed through `aria-keyshortcuts` and a tooltip).

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `exercise-workspace`: step mode follows focus in the preview; editor shows the task as a read-only header; resizable panes with remembered sizes.

## Impact

- Code: `src/views/LessonView.vue`, `src/components/*` (new `SplitPane`/splitter component, `CodeEditor` header panel, `TranscriptPanel`, removal of `WallLabel.vue`), `src/components/useExerciseSession.ts` (focus-following guide), `src/progress.ts` (pane sizes), `src/styles/main.css`, `tests/app/*`.
- New dependency: `@vueuse/core`.
- DESIGN.md is refreshed after the build (colour roles, layout, splitter component).
- `add-course-panels-and-css-course` task 1.1 waits for this change.
