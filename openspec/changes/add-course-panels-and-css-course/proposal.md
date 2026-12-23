# Proposal

## Why

The app only teaches ARIA, yet most of it is subject-agnostic: Markdown lessons, the runner iframe, checks as assertions, progress. Letting each course choose its panels and adding CSS-specific checks turns it into a general front-end trainer, starting with CSS for accessibility, which follows naturally from the ARIA course. Vue lessons follow in their own change right after this one.

## What Changes

- A course declares which workspace panels it uses in `course.md` (`panels`), from a fixed catalogue: preview, speech (screen reader), tree, inspect, checks. The editor is always shown. A lesson may override the course's list. Courses without `panels` keep today's ARIA set, so the ARIA course is unchanged.
- New Inspect panel: pick an element in the preview (click or Tab) to see its key computed styles, its contrast ratio against the background, and whether it shows a focus indicator.
- New Simulate row on the preview: reduced motion, dark scheme, forced colours (labelled an approximation), 200% text, and WCAG text spacing. Checks can run under a simulated setting.
- New CSS check helpers that test the rendered result: computed styles, contrast, visible focus indicator, behaviour under a simulated setting, and reflow without horizontal scrolling at 320 CSS px.
- New course "CSS for accessibility" with 6 lessons: focus styles, visually hidden text, reduced motion, contrast and not relying on colour, forced colours, and text spacing, zoom and reflow.

Non-goals: Vue lessons (next change), a modern-CSS course (later), reproducing the operating system's real forced-colours mode, new panels beyond the catalogue above.

## Capabilities

### New Capabilities
- `preview-simulation`: simulated user settings on the preview (reduced motion, dark scheme, forced colours approximation, text zoom, text spacing) and running checks under them.

### Modified Capabilities
- `lesson-authoring`: `course.md` gains `panels`; `lesson.md` frontmatter gains an optional `panels` override; validation of panel names.
- `exercise-workspace`: the workspace shows the panels configured for the lesson instead of a fixed set; new Inspect panel.
- `lesson-checks`: CSS check helpers (styles, contrast, focus indicator, simulated settings, reflow).
- `lesson-content`: the "CSS for accessibility" course and its 6 lessons.

## Impact

- Code: `src/content/{parse,types,catalog}.ts` (panels field), `src/components/*` and `src/views/LessonView.vue` (panel selection, Inspect panel, Simulate row), `src/engine/*` (simulation in the runner, CSS check builders, contrast), new `content/css-for-accessibility/`.
- No new runtime dependencies expected; contrast and simulation are implemented with the CSSOM and computed styles.
- Builds on the lesson-screen redesign in progress; panel components must follow its design system (DESIGN.md once written).
