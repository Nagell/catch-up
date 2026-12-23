---
name: ARIA training
description: An interactive ARIA course laid out as an audio guide. You build the exhibit, and the guide reads it out loud.
colors:
  graphite: '#2b2e33'
  graphite-hover: '#40444b'
  graphite-ink: '#17181b'
  rail-graphite: '#26282c'
  rail-hover: '#34373c'
  rail-current: '#4a4e56'
  stop-orange: '#f28c28'
  speaking-tint: '#fdebd3'
  speaking-ink: '#2a1a05'
  pass-green: '#2e7d32'
  pass-tint: '#e6f2e6'
  pass-ink: '#1f6a24'
  gallery-grey: '#f2f2f0'
  surface: '#ffffff'
  surface-inset: '#f6f6f5'
  grey-wash: '#ececea'
  ink: '#1f2124'
  muted-ink: '#5a5e65'
  hairline: '#dcdcd9'
  control-border: '#6e7279'
  grip-dot: '#b0b3b8'
  rail-text: '#e8e9eb'
  rail-muted: '#b6bac0'
  rail-ring: '#8e939b'
  rail-rule: '#3d4046'
  code-surface: '#f8f8f7'
  code-head: '#efefed'
  code-rule: '#dededa'
  code-line: '#f0f0ed'
  code-gutter: '#666a71'
  selection: '#f8d9b0'
  code-selection: '#f6d7ae'
  notice-bg: '#fff4d6'
  notice-ink: '#4a3200'
  notice-line: '#e3c670'
  error-bg: '#ffebe9'
  error-ink: '#6e1212'
  added-bg: '#dafbe1'
  added-ink: '#0b3d1a'
  syntax-tag: '#1a5c8f'
  syntax-attr: '#8f4500'
  syntax-string: '#6b3fa0'
  syntax-punct: '#5f636a'
  syntax-invalid: '#a01616'
typography:
  headline:
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif'
    fontSize: '1.5rem'
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: '-0.02em'
  title:
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: '-0.014em'
  pane-title:
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif'
    fontSize: '0.9375rem'
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: '-0.006em'
  body:
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif'
    fontSize: '0.9375rem'
    fontWeight: 400
    lineHeight: 1.6
  ui:
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 600
    lineHeight: 1.4
  label:
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: '0.005em'
  code:
    fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
    fontSize: '0.8125rem'
    fontWeight: 400
    lineHeight: 1.6
rounded:
  xs: '4px'
  sm: '8px'
  lg: '12px'
  full: '9999px'
spacing:
  s-1: '4px'
  s-2: '8px'
  s-3: '12px'
  s-4: '16px'
components:
  button:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.graphite-ink}'
    typography: '{typography.ui}'
    rounded: '{rounded.sm}'
    padding: '0 12px'
    height: '32px'
  button-hover:
    backgroundColor: '{colors.grey-wash}'
  button-small:
    typography: '{typography.label}'
    padding: '0 8px'
    height: '24px'
  button-primary:
    backgroundColor: '{colors.graphite}'
    textColor: '{colors.surface}'
    typography: '{typography.ui}'
    rounded: '{rounded.sm}'
    padding: '0 12px'
    height: '32px'
  button-primary-hover:
    backgroundColor: '{colors.graphite-hover}'
  button-disabled:
    backgroundColor: '{colors.surface-inset}'
    textColor: '{colors.muted-ink}'
  button-ghost:
    textColor: '{colors.rail-text}'
    rounded: '{rounded.sm}'
    size: '32px'
  button-ghost-hover:
    backgroundColor: '{colors.rail-hover}'
  guide-bar-button:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    typography: '{typography.ui}'
    rounded: '{rounded.sm}'
    padding: '0 12px'
    height: '32px'
  guide-bar-button-hover:
    backgroundColor: '{colors.speaking-tint}'
    textColor: '{colors.speaking-ink}'
  guide-bar-button-on:
    backgroundColor: '{colors.stop-orange}'
    textColor: '{colors.ink}'
  tab:
    textColor: '{colors.muted-ink}'
    typography: '{typography.ui}'
    padding: '0 12px'
  tab-current:
    textColor: '{colors.graphite-ink}'
  rail-link:
    textColor: '{colors.rail-text}'
    rounded: '{rounded.sm}'
    padding: '4px 8px'
    height: '36px'
  rail-link-hover:
    backgroundColor: '{colors.rail-hover}'
  rail-link-current:
    backgroundColor: '{colors.rail-current}'
    textColor: '{colors.surface}'
  rail-disc:
    textColor: '{colors.rail-text}'
    typography: '{typography.label}'
    rounded: '{rounded.full}'
    size: '24px'
  rail-disc-current:
    backgroundColor: '{colors.stop-orange}'
    textColor: '{colors.ink}'
  rail-disc-done:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.rail-graphite}'
  stop-disc:
    backgroundColor: '{colors.stop-orange}'
    textColor: '{colors.ink}'
    rounded: '{rounded.full}'
    size: '32px'
  stop-disc-complete:
    backgroundColor: '{colors.graphite}'
    textColor: '{colors.surface}'
  workspace-panel:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.lg}'
  pane-head:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.graphite-ink}'
    typography: '{typography.pane-title}'
    padding: '0 16px'
    height: '44px'
  guide-bar:
    backgroundColor: '{colors.graphite}'
    textColor: '{colors.surface}'
    typography: '{typography.pane-title}'
    padding: '4px 16px'
    height: '44px'
  editor-pane:
    backgroundColor: '{colors.code-surface}'
    textColor: '{colors.ink}'
    typography: '{typography.code}'
  task-block:
    backgroundColor: '{colors.code-head}'
    textColor: '{colors.ink}'
    padding: '12px 16px'
  splitter-grip:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.full}'
    width: '10px'
    height: '28px'
  speaking-line:
    backgroundColor: '{colors.speaking-tint}'
    textColor: '{colors.speaking-ink}'
    typography: '{typography.code}'
    rounded: '{rounded.sm}'
    padding: '4px 8px'
  speaking-badge:
    backgroundColor: '{colors.stop-orange}'
    textColor: '{colors.ink}'
    typography: '{typography.label}'
    rounded: '{rounded.full}'
    padding: '2px 8px'
  check-passed-note:
    backgroundColor: '{colors.pass-tint}'
    textColor: '{colors.pass-ink}'
    rounded: '{rounded.sm}'
    padding: '8px 12px'
  notice:
    backgroundColor: '{colors.notice-bg}'
    textColor: '{colors.notice-ink}'
    rounded: '{rounded.sm}'
    padding: '8px 16px'
  dialog:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    rounded: '{rounded.lg}'
    padding: '16px'
  menu:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    rounded: '{rounded.lg}'
    padding: '4px'
  menu-item:
    rounded: '{rounded.sm}'
    padding: '4px 8px 4px 32px'
    height: '32px'
  tooltip:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.gallery-grey}'
    rounded: '{rounded.sm}'
    padding: '6px 12px'
---

# Design System: ARIA training

## Overview

**Creative North Star: "The Audio Guide"**

Each lesson is a numbered stop on a museum audio guide. The learner builds the exhibit in the editor, and the guide pane says it out loud. The world is a neutral grey gallery: a warm off-white ground, white panes, graphite for wayfinding and authority (the lesson rail, the guide bar, headings, the confirming action), warm orange as the only accent and only for "now" (the current stop, the phrase being spoken, the splitter you are moving), and green only for things the learner has earned. The dark scheme keeps every role and inverts the ground to near-black graphite.

The screen is a dense working tool, not a landing page. It is built for a desk monitor (1280 to 1920 px), keyboard first. The code editor always gets the most room. Everything sits in one white workspace panel, cut into three columns (theory and checks, code, preview with guide and tree) by 1px hairlines that are also the splitters. Panes are flat and square inside the panel; the lesson title bar and every pane share one 44px header. The tone is friendly and encouraging: a failing check is an empty ring with a Hint button, never a red error, and a finished exercise gets one small authored moment on the stop disc.

The interface practises what it teaches. Every pane is a labelled region with a real heading, the editor's HTML/JavaScript switch is a real tab list, Step mode is a real toggle button, every splitter is an APG window splitter you can move with the keyboard, confirmations are alert dialogs that return focus to their button, and focus is always a thick graphite (light) or white (dark) ring. The controls are shadcn-vue components on Reka UI, restyled to one shared scale; styling is Tailwind CSS v4 utilities over the custom properties in `src/styles/main.css`.

**Key Characteristics:**

- Warm grey ground, white panes, graphite chrome; no hue in the ground.
- Orange is the only accent and means "now"; green means "passed".
- Inter for UI and prose; JetBrains Mono for code and for everything the screen reader says.
- Numbered stop discs in the rail and in the lesson header.
- One workspace panel, three columns, hairline splitters whose grip appears only under the hand or the keyboard.
- One 44px header for the title bar and every pane; controls 32px, compact 24px.
- Flat: hairlines and tonal insets, no shadows on the page.
- Two motion durations (120 and 180 ms) on one easing; reduced motion turns movement off.
- Light, dark or system scheme, chosen in the rail and remembered; same roles in both; WCAG 2.2 AA in both.

## Colors

A restrained graphite-and-grey palette in which only two colours carry meaning: orange for the present moment and green for success. Every colour is a custom property in `src/styles/main.css` under shadcn's names where one fits (`--background`, `--card`, `--primary`, `--muted-foreground`, `--border`, `--input`, `--ring`) and our own names for the rest; `@theme inline` exposes each one as a Tailwind colour (`bg-card`, `text-heading`, `bg-orange-tint`). The values above are the light scheme in `:root`; the dark scheme redefines the same properties in `.dark` (dark values are in `.impeccable/design.json` under `colorMeta.*.dark`).

### Primary

- **Graphite** (`--primary`, `--done-disc`): the filled button (the confirming action in a dialog) and the finished header disc. In dark it inverts to near-white so the filled button stays the strongest fill on the dark ground.
- **Graphite Hover** (`--primary-hover`): hover fill of the filled button.
- **Graphite Ink** (`--heading`, `--ring`): headings, pane titles, outline button text, and the focus ring. Dark: near-white headings and a white ring.
- **Rail / Rail Hover / Rail Current** (`--rail-bg`, `--rail-hover`, `--rail-current`, `--rail-current-text`): the lesson rail, its hover rows, and the current lesson's row. In light the rail is a pale grey plane and the current row is a white pill with a hairline ring (`--rail-current-ring`) and bold ink text, like the white panes on the grey ground; in dark the rail is near-black and the current fill is lighter than rail and hover. Finished stops use `--rail-done` / `--on-rail-done` (graphite in light, white in dark).

### Secondary

- **Stop Orange** (`--orange`): the current stop disc (rail and header), the 3px underline of the current tab (part tabs, HTML/JavaScript), the "Speaking" badge and the spoken row's outline, the guide's cursor drawn over the preview, Step mode while on, and a splitter's line and grip border on hover, focus and drag (the grip fills orange while dragging). Native controls pick it up through `accent-color`. It always carries ink text (`--on-orange`), never white.
- **Speaking Tint / Speaking Ink** (`--orange-tint`, `--orange-tint-text`): the background and text of the transcript row being spoken. Text selection (`--selection`, `--code-selection`) uses a lighter orange of the same family.

### Tertiary

- **Pass Green** (`--pass`): filled check icons and passed progress segments.
- **Pass Tint / Pass Ink** (`--pass-tint`, `--pass-text`): the "Exercise complete" note.

### Neutral

- **Gallery Grey** (`--background`): the page ground around the workspace panel.
- **Surface** (`--card`, `--popover`): the workspace panel, pane heads, outline buttons, dialogs, the theme menu, the splitter grip.
- **Surface Inset** (`--muted`): `pre` blocks, revealed hint text, and disabled controls.
- **Code Surface family** (`--code-bg`, `--code-head`, `--code-rule`, `--code-line`, `--code-gutter-bg`, `--code-gutter`): the editor pane is one grey code surface; its head, task block and action foot sit one step darker on `--code-head`, divided by `--code-rule`.
- **Grey Wash** (`--accent`, `--secondary`): the background of inline `code` in slides.
- **Ink** (`--foreground`) and **Muted Ink** (`--muted-foreground`): body text and secondary text (notes, slide position, unselected tabs, tree states, transcript line numbers, disabled labels). The tooltip inverts them: ink fill, ground-grey text.
- **Hairline** (`--border`): 1px borders on the panel, headers, check rows, dialogs, menus, the preview frame, and the splitter lines.
- **Control Border** (`--input`): the 1px border on outline buttons, empty check rings and empty progress segments.
- **Grip Dot** (`--scroll-thumb`): the dotted texture in splitter grips and the scrollbar thumb.
- **Rail Text / Rail Muted / Rail Ring / Rail Rule** (`--rail-text`, `--rail-muted`, `--rail-line`, `--rail-rule`): text, section names and counts, empty disc rings, and group dividers on the rail.
- **Notice** (`--banner-*`): a warm yellow for the safe-mode banner and the "lesson updated" notice in the editor column. It is informational, not an error.
- **Error / Added** (`--removed-*`, `--added-*`): only for runtime errors from learner code and for the solution diff.
- **Syntax** (`--syn-*`): the editor theme. Tags blue, attributes amber, strings violet, punctuation and comments grey, invalid red (`--destructive` shares this red).

### Named Rules

**The Orange Means Now Rule.** Orange marks only the present: the current stop and tab, the phrase being spoken, the guide's cursor, Step mode while on, the splitter under your hand. It is never decoration, never a warning, never a second brand colour.

**The Grey Ground Rule.** The ground, panes and chrome carry no hue. Colour on screen comes only from orange, green, the syntax theme, and the notice and error tints.

**The Not Yet Rule.** A failing check is neutral: an empty ring, with "Not yet" for screen readers and a Hint button. Red is reserved for code that throws and for removed diff lines.

**The Earned Green Rule.** Green appears only where the learner passed something: check icons, progress segments, the completion note.

**The Two Blocks Rule.** A new colour is a custom property in both `:root` and `.dark`, plus one `--color-*` line in `@theme inline`. No literal colours in components.

## Typography

**Display Font:** Inter (with ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif)
**Body Font:** Inter
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)

**Character:** Inter is clean and neutral, and its weights stay at 600 and 700 so the interface feels calm and open rather than heavy. One variable file carries the size axis (`opsz`, 14 to 32), so the browser picks the text cut for body sizes and the display cut for the 22 and 24 px headings (`font-optical-sizing: auto`). JetBrains Mono is the voice of the machine: code, the accessibility tree, and every phrase the screen reader speaks, with ligatures off (`font-variant-ligatures: none`, also in the CodeMirror theme) so `>=` and `=>` stay two characters. Both are self-hosted variable woff2 files (latin and latin-ext) in `src/assets/fonts/`, with no runtime font request; `--font-sans` and `--font-mono` live in `@theme static` because the editor reads them from TypeScript. The scale (`--text-xs`, `--text-sm`, `--text-lg` with their line heights and tracking) lives in the same block.

### Hierarchy

- **Headline** (700, 1.5rem / 24px, 1.2, -0.02em): the lesson title next to its stop disc. The slide title is the same role at 1.375rem / 22px, 1.25.
- **Title** (600, 1.125rem / 18px, 1.3, -0.014em): the app title in the rail (700), dialog titles, sub-headings inside a slide.
- **Pane title** (600, 0.9375rem / 15px, 1.4, -0.006em, heading colour): every pane head (Theory, Checks, Code editor, Live preview, Screen reader guide, Accessibility tree) and the course name in the rail.
- **Body** (400, 0.9375rem / 15px, 1.6, 1.65 in dark): slide prose. The page's base text is the same size at 1.4.
- **UI** (0.875rem / 14px, 1.4): buttons and tabs (600), rail links, checks, notes, hints, dialog descriptions, the task text in the editor, the progress count (600).
- **Label** (0.75rem / 12px, 1.35, +0.005em): the small Hint button (600), rail disc numbers and the collapsed rail's count (600), the "Speaking" badge (700), tooltips (400). Nothing is smaller than 12 px.
- **Code** (JetBrains Mono, 0.8125rem / 13px, `--text-code`): the editor (line-height 1.6, ligatures off), transcript rows (1.5), the tree and `pre` blocks (1.6), the diff. Inline `code` in prose is 0.875em, weight 500, on the grey wash.

Numbers that count (stop numbers, progress, slide position, line numbers, transcript numbers) use tabular figures. There is no uppercase text. Tracking is only the small optical correction above: slightly negative on headings, none on UI text, a hair positive on 12 px labels.

### Named Rules

**The Spoken Mono Rule.** Anything the screen reader says, the browser computes, or the code contains (transcript, accessibility tree, code, diff) is set in JetBrains Mono. Everything a person wrote for the learner, including the task above the code, is Inter.

**The Sentence Case Label Rule.** A label that names a block (the task's "Task") is sentence case at the text's own size, set apart by weight 600 only. No small uppercase kicker above a heading.

## Layout

The shell is a CSS grid filling the viewport (`100dvh`): an optional notice banner across the top, then the lesson rail on the left and the lesson screen beside it. Nothing scrolls the page; each pane scrolls on its own, and a scroll region shows a 48px fade at its foot only while more content lies below.

The lesson rail is 14.5rem wide when open and 3.75rem (discs only) when collapsed. It defaults to collapsed below 1600px and remembers the learner's choice. Its header holds the collapse toggle and the theme menu; collapsed, the two stack. Lessons are grouped under section names (Basics, States, Widgets).

The lesson screen has 12px padding around one workspace panel. The panel's 44px title bar holds the stop disc and title, the part tabs (when a lesson has more than one exercise) and, on the right, the progress segments with "N of M checks pass". Under it, three columns:

- **Theory column** (default 20% of the width, at least 16.25rem): the Theory pane (slide text scrolls, the pager stays in view at its foot), then the Checks pane (default 48% of the column height).
- **Editor column** (takes the rest, at least 21.25rem): the Code editor pane, with an optional notice above it.
- **Preview column** (default 29%, at least 17.5rem): Live preview (default 38% of the height), Screen reader guide (fills the rest), Accessibility tree (default 20%, collapsible to its 44px head).

Every border between two panes is a splitter. Sizes are stored per learner as percentages and restored on load.

The spacing scale is a 4px base. Pane bodies have 16px padding on every side; 12px separates stacked groups in a pane and the controls in a header; 8px separates the controls in a row and an icon from its label. Control heights are 32px (default) and 24px (compact); nav rows (rail stops, part tabs on phones) are 36px list rows, not buttons.

Below 1100px everything becomes one column: the rail turns into a header with one row of discs per section (a row scrolls sideways when it is too long), the part tabs wrap onto further 36px rows, splitters disappear, and panes stack with hairlines between them and stop scrolling on their own. The theory pager turns icon-only when its column is under 300px wide (a container query).

### Named Rules

**The Code Gets the Room Rule.** The editor column is the widest thing on screen. With the default split it shows about 80 code columns at 1440×900 and at least 65 at 1280px. A new pane must not take width from the editor; it goes into the theory or preview column, stacked with a horizontal splitter.

**The Hairline Splitter Rule.** Panes inside the panel are separated by a 1px hairline, and that hairline is the splitter: a `role="separator"` window splitter with `aria-valuenow`, `aria-controls` and a label. Its hit area is an 8px strip beside the line (16px for coarse pointers). At rest only the hairline shows; on hover, focus and drag the line turns orange and 2px, and the grip appears. Arrow keys move it 2%, Home and End jump to the limits. No gutters, no gaps between panes.

## Elevation & Depth

The page is flat. Depth comes from tone: the rail and guide bar as a step darker than the panes (pale grey in light, graphite in dark), the white panel against the grey ground, the grey code surface and its darker head, task block and foot inside the panel. Borders do the separating: a 1px hairline for containers and a 1px control border for things you can press or that report state.

Floating layers (dialogs, the theme menu, tooltips) sit above the page on the white surface with a 1px hairline and 12px corners (8px for tooltips). Dialogs dim the page with a black veil at 80% opacity.

### Named Rules

**The Flat Gallery Rule.** No box shadows. A surface is lifted by tone and a hairline, never by blur.

## Shapes

Two radii and circles. The workspace panel, dialogs and the menu have 12px corners; everything that is a separate object (buttons, tabs' top corners, transcript rows, hint text, the completion note, notices, `pre` blocks, rail links, the preview frame, the diff, menu items, tooltips) has 8px. Panes themselves are square: they are areas of the panel cut by hairlines, not cards. 4px is for inline code and progress segments. Circles carry identity: stop discs, check icons. Pills are for the "Speaking" badge and the splitter grip.

Every border is 1px. 3px is kept for the focus ring and the current-tab underline. Current state is shown by a fill, a disc or an underline, never by a bar on one side: an orange disc and a lighter row fill for the current stop, a 3px orange underline for the current tab, a 2px orange line on an active splitter, a 1px orange inset outline on the spoken row.

## Components

All controls share one state model. Hover is a 12% step toward the foreground and pressed a 22% step plus a 1px downward shift; hover applies only where a pointer can hover and only to enabled controls, so nothing sticks on touch. Disabled is the inset surface with muted text and a hairline border, a not-allowed cursor, no opacity fade. Focus is the one ring: 3px solid graphite (white on the rail and the guide bar) at a 2px offset; scroll regions that a parent clips and the editor draw the same ring inside their edge. Icons are Lucide, 16px in controls (12px in compact ones), always paired with text or an accessible name.

Motion has two durations on one easing (`cubic-bezier(0.2, 0, 0, 1)`): 120ms for hover, press and colour changes on controls, rail rows and splitters; 180ms for disclosure, fades and state colours (check rings, progress segments, the spoken row). Dialogs, the menu and tooltips fade and scale in over 180ms and out over 120ms. Under `prefers-reduced-motion` every animation and transition is off; the state changes still happen.

### Buttons

Ordinary, solid, quietly confident.

- **Shape:** gently rounded (8px), 1px border, 32px tall with 12px side padding (32px square for icon buttons), 14px/600 Inter, an optional 16px Lucide icon with an 8px gap.
- **Outline (the everyday button):** white surface, control border, heading text. Previous/Next in the theory pager, Show solution, Reset, Hint, Close, Cancel.
- **Filled:** graphite with white text (inverted in dark), hover to graphite hover. Kept for the one confirming action in an alert dialog.
- **Ghost:** no fill or border; on the rail it takes rail text, rail hover and the rail-current fill when pressed. The rail's collapse toggle and theme menu button.
- **Guide bar:** white fill and ink text on the guide bar (`--bar-bg`: pale grey in light, graphite in dark), with a visible `--bar-button-border` in light; hover and press take the shared grey steps toward the button's ink, like every other control. Previous and Next item are icon buttons of this kind with a tooltip. A disabled guide bar button is transparent with a faint border and faded icon.
- **Compact:** 24px tall, 8px padding, 12px text (the Hint button).

### Toggle

Step mode is a real toggle button (`aria-pressed`) in the guide bar style: white at rest, orange with ink text while on, keeping its own hover while on. A toggle is never a custom switch.

### Tabs

One underline-tab look for "which one is selected" among siblings: full bar height, 14px/600 muted text, 12px side padding, the shared hover and pressed steps, an inset focus ring; the current one takes heading text and a 3px orange underline. The editor's HTML/JavaScript switch is a Reka tab list; the part tabs in the title bar are links with `aria-current` that use the same look.

### Dialogs

- **Confirmation:** an alert dialog (Show solution, Reset, Reset to the new starter): an 18px/700 title, one 14px muted sentence, Cancel (outline) and a filled button named after the action, right-aligned. Focus returns to the button that opened it.
- **Solution:** a dialog with title and explanation, the diff scrolling in the middle (8px-rounded, hairline-bordered list in JetBrains Mono, added and removed lines on their tints with + and − marks), Close on the right in the footer.
- **Shape:** white surface, 1px hairline, 12px corners, 16px padding, 12px gaps. The page behind does not scroll.

### Theme Menu

A ghost icon button in the rail header (Monitor, Sun or Moon for System, Light or Dark; accessible name "Theme: …") opening a dropdown menu of three radio items. The menu is white with a hairline and 12px corners, 4px inside; items are 32px rows with 8px corners and the 12% hover step, the checked one marked with a dot. The choice is saved and applied before the first paint, so the page never flashes the other scheme.

### Badge and Tooltip

- **Speaking badge:** an orange pill with ink 12px/700 text at the end of the spoken transcript row. The only badge.
- **Tooltip:** a small inverted label (ink fill, ground text, 12px, 8px corners) for icon-only buttons.

### Stop Discs (signature)

- **Rail disc:** 24px circle, 1px rail-ring border, 12px/700 tabular number. The current lesson fills orange with ink; a finished lesson fills white with a rail-graphite check.
- **Header disc:** 32px orange circle with the stop number in 15px/800, beside the lesson title. When every check passes it turns graphite and shows a Lucide check.
- **Celebration:** the one authored motion: the graphite fill scales from 0 to 1 over 260ms, then the check stroke draws itself over 300ms after an 80ms delay. It is removed under reduced motion.

### Workspace Panel

- **Structure:** one white panel with a 1px hairline and 12px corners: the 44px title bar, then the three columns.
- **Progress:** a row of 14×8px segments (4px radius, 1px control border) that fill green per passed check, plus "N of M checks pass" in 14px/700.

### Pane Head (shared)

Every pane opens with the same head: 44px tall, 16px side padding, a real `h2` in the pane-title style on the left, pane controls on the right, a 1px hairline below. Variants keep the size and change only the ground: the editor's head sits on `--code-head` with the HTML/JavaScript tabs and stays pinned while the code scrolls; the guide's head is the graphite guide bar; the accessibility tree's head is a full-width disclosure button with a chevron, and when the tree is closed its line moves above it.

### Splitter (signature)

A 1px hairline. On hover, keyboard focus and drag the line thickens to 2px and turns orange, and a pill grip appears centred on it (10×28px vertical, 28×10px horizontal: white fill, orange border, a dotted texture of grip-dot circles on a 6px grid); while dragging the grip fills orange. Keyboard focus also draws the 3px focus ring around the grip. At rest the grip is not drawn, and it never takes the pointer. The preview frame ignores the pointer during a drag so the drag never stalls.

### Code Editor Pane

- **Surface:** one grey code surface (`--code-bg`) from head to foot; the whole pane scrolls, the head and the action foot stay pinned.
- **Task block (signature):** the exercise task sits above line 1 as a non-editable block: 14px Inter in the code text colour on `--code-head`, 12px 16px padding, a `--code-rule` line below it and 8px of code surface before line 1. A "Task" label in the same size at weight 600 heads it. It is hidden from the accessibility tree and reaches screen readers as the editor's description.
- **Code:** line numbers in tabular figures on `--code-gutter-bg` with a `--code-rule` divider; the fold gutter is hidden (folding stays on the keyboard); the active line takes `--code-line`.
- **Foot:** a muted keyboard hint on the left (visible only while the editor has focus) and Show solution / Reset on the right.
- **Focus:** while the editor has focus, the whole pane gets the 3px focus ring drawn inside its edge.

### Screen Reader Guide (signature)

- **Bar:** the pane head as a graphite bar: white 15px/700 title on the left, Step mode on the right; in step mode Previous and Next item join it as guide bar icon buttons. The bar stays one 44px row on phones.
- **Reading list:** a numbered list in JetBrains Mono 13px, rows 8px-rounded with muted tabular line numbers. The row being spoken gets the speaking tint, speaking ink, weight 500, a 1px orange inset outline, `aria-current`, and the orange "Speaking" badge at its end. The same element is ringed in a 3px orange border inside the preview. In step mode the speaking row follows the learner's real focus in the preview.

### Live Preview

The learner's page in an 8px-rounded, hairline-bordered frame inside the pane's 16px padding, always in the light scheme on white. Runtime errors appear under it on the error tint.

### Checks

- **Row:** a three-column grid (20px status icon, label, Hint), at least 50px tall, 14px text, a hairline between rows. The icon is the status: a green filled circle with a check, or an empty control-border ring; "Passed" and "Not yet" are screen-reader text. A failing row has a compact Hint button that fades the hint in inline on the inset surface.
- **Complete:** a green-tint note under the list when everything passes.

### Accessibility Tree

A live readout of the preview: JetBrains Mono 13px at 1.6, roles in heading ink, names and states muted, under a short muted note. Opening and closing animate the pane height over 180ms while the content fades.

### Navigation (Lesson Rail)

A graphite plane with the app title, the collapse toggle and the theme menu at the top, the course name, an "N of M stops done" line, then grouped lists. Links are 36px rows with 8px corners and 12px between disc and title; hover uses rail hover; the current lesson has the orange disc, the lighter rail-current fill and white 700 text, with no bar at its edge. Collapsed, only discs, section names and the count ("0/14 done") remain; text stays available to screen readers. Focus rings on the rail are white.

### New Panes (Inspect, Simulate, and later ones)

New panes inherit the pane vocabulary above. They live inside the workspace panel, stacked into the theory or preview column with a horizontal splitter (The Hairline Splitter Rule), never as a fourth column and never taking width from the editor. Each is a labelled region opening with the shared pane head. Data readouts use a muted-term / ink-value list and JetBrains Mono for computed values; a nested box, if any, is an 8px-rounded inset on `--muted`, one level deep at most. Mode switches are toggles; a row of them wraps with 8px gaps. Pass/fail inside them follows the Not Yet and Earned Green rules. Orange stays reserved for "now"; an Inspect selection in the preview must not reuse the guide's orange ring.

## Do's and Don'ts

### Do:

- **Do** build controls from the shadcn-vue components in `src/components/ui` and their variants, on the shared scale: 32px or 24px tall, 8px corners, 1px border, the 3px focus ring.
- **Do** use the outline button for everyday actions and the filled graphite button only for the confirming action of a dialog.
- **Do** keep orange for the current stop and tab, the spoken phrase, the guide's cursor, Step mode while on and the active splitter only.
- **Do** show a failing check as an empty ring with a Hint, and a passed one as a green check.
- **Do** set code, the transcript, the accessibility tree and the diff in JetBrains Mono.
- **Do** open every pane with the shared 44px pane head and a real `h2`.
- **Do** divide panes with a hairline that is also a keyboard-operable splitter.
- **Do** keep 12px corners for the panel, dialogs and the menu, 8px for objects, square panes; 1px borders everywhere, 3px only for the focus ring and the tab underline.
- **Do** time motion with the 120ms and 180ms tokens on the shared easing, and let reduced motion turn it off.
- **Do** keep about 80 code columns at 1440×900 and at least 65 at 1280px when adding anything to the workspace.
- **Do** define any new colour in both `:root` and `.dark` of `main.css` and expose it in `@theme inline`.

### Don't:

- **Don't** add box shadows; lift with tone and a hairline.
- **Don't** add a hue to the ground, panes or chrome; colour carries meaning here.
- **Don't** colour a failing check red or use red for anything but thrown errors and removed diff lines.
- **Don't** put white text on stop orange; it carries ink text.
- **Don't** use orange as decoration or as a warning colour; notices use the warm yellow banner tokens.
- **Don't** mark the current item with a bar on one side; use the disc, the fill or the underline.
- **Don't** add uppercase labels, letter-spaced text, or a small kicker label above a heading.
- **Don't** use glyphs or emoji as icons; use Lucide icons with an accessible name.
- **Don't** fade a disabled control with opacity; use the inset surface and muted text.
- **Don't** add a fourth column or let a new pane take the editor's width.
- **Don't** round or border a pane as a separate card inside the panel; panes are cut by hairlines.
- **Don't** theme the preview frame dark; it shows the learner's page in the light scheme.
