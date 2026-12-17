---
name: ARIA training
description: An interactive ARIA course laid out as an audio guide. You build the exhibit, and the guide reads it out loud.
colors:
  graphite: '#2b2e33'
  graphite-hover: '#40444b'
  graphite-ink: '#17181b'
  rail-graphite: '#26282c'
  rail-hover: '#34373c'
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
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '1.375rem'
    fontWeight: 800
    lineHeight: 1.25
  title:
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 700
    lineHeight: 1.25
  pane-title:
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '0.9375rem'
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '0.9375rem'
    fontWeight: 400
    lineHeight: 1.6
  ui:
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 700
    lineHeight: 1.2
  code:
    fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
    fontSize: '0.8125rem'
    fontWeight: 400
    lineHeight: 1.6
rounded:
  xs: '4px'
  sm: '8px'
  lg: '12px'
  full: '99px'
spacing:
  s-1: '4px'
  s-2: '8px'
  s-3: '12px'
  s-4: '16px'
  s-5: '20px'
  s-6: '24px'
components:
  button:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.graphite-ink}'
    typography: '{typography.ui}'
    rounded: '{rounded.sm}'
    padding: '4px 12px'
    height: '28px'
  button-hover:
    backgroundColor: '{colors.grey-wash}'
  button-primary:
    backgroundColor: '{colors.graphite}'
    textColor: '{colors.surface}'
    rounded: '{rounded.sm}'
    padding: '4px 12px'
  button-primary-hover:
    backgroundColor: '{colors.graphite-hover}'
  guide-bar-button:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    rounded: '{rounded.sm}'
    padding: '4px 12px'
  guide-bar-button-hover:
    backgroundColor: '{colors.speaking-tint}'
  guide-bar-button-on:
    backgroundColor: '{colors.stop-orange}'
    textColor: '{colors.ink}'
  rail-link:
    textColor: '{colors.rail-text}'
    typography: '{typography.ui}'
    rounded: '{rounded.sm}'
    padding: '4px 8px'
    height: '36px'
  rail-link-current:
    backgroundColor: '{colors.graphite-ink}'
    textColor: '{colors.surface}'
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
  task-comment:
    backgroundColor: '{colors.code-head}'
    textColor: '{colors.syntax-punct}'
    typography: '{typography.code}'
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
    padding: '1px 8px'
  check-passed-note:
    backgroundColor: '{colors.pass-tint}'
    textColor: '{colors.pass-ink}'
    rounded: '{rounded.sm}'
    padding: '8px 12px'
---

# Design System: ARIA training

## Overview

**Creative North Star: "The Audio Guide"**

Each lesson is a numbered stop on a museum audio guide. The learner builds the exhibit in the editor, and the guide pane says it out loud. The world is a neutral grey gallery: a warm off-white ground, white panes, graphite for wayfinding and authority (the lesson rail, the guide bar, headings, primary and pressed controls), warm orange as the only accent and only for "now" (the current stop, the phrase being spoken, the splitter you are moving), and green only for things the learner has earned. The dark scheme keeps every role and inverts the ground to graphite.

The screen is a dense working tool, not a landing page. It is built for a desk monitor (1280 to 1920 px), keyboard first. The code editor always gets the most room. Everything sits in one white workspace panel, cut into three columns (theory and checks, code, preview with guide and tree) by 1px hairlines that are also the splitters. Panes are flat and square inside the panel; they share one 44px header pattern. The tone is friendly and encouraging: failing checks read "Not yet" in neutral ink with a Hint button, never as red errors, and a finished exercise gets one small authored moment on the stop disc.

The interface practises what it teaches. Every pane is a labelled region with a real heading, every toggle is a real `aria-pressed` button, every splitter is an APG window splitter you can move with the keyboard, and focus is always a thick graphite (light) or white (dark) ring.

**Key Characteristics:**

- Warm grey ground, white panes, graphite chrome; no hue in the ground.
- Orange is the only accent and means "now"; green means "passed".
- Figtree for UI and prose; JetBrains Mono for code and for everything the screen reader says.
- Numbered stop discs in the rail and in the lesson header.
- One workspace panel, three columns, hairline splitters with a quiet grip.
- Every pane opens with the same 44px pane head.
- Flat: hairlines and tonal insets, no shadows.
- Same roles in light and dark; WCAG 2.2 AA in both.

## Colors

A restrained graphite-and-grey palette in which only two colours carry meaning: orange for the present moment and green for success. Every colour is a CSS custom property in `src/styles/main.css`. The values above are the light scheme; the dark scheme redefines the same properties under `prefers-color-scheme: dark` (dark values are in `.impeccable/design.json` under `colorMeta.*.dark`).

### Primary

- **Graphite** (`--accent`, `--bar-bg`, `--done-disc`): primary and pressed buttons, the guide bar, the finished stop disc. In dark it inverts to near-white so pressed buttons stay the strongest fill on the graphite ground.
- **Graphite Hover** (`--accent-hover`): hover fill for primary and pressed buttons.
- **Graphite Ink** (`--heading`, `--focus`, `--rail-current`): headings, pane titles, default button text, the focus ring, the current lesson's row in the rail. Dark: near-white headings and a white focus ring.
- **Rail Graphite / Rail Hover** (`--rail-bg`, `--rail-hover`): the lesson rail and its hover rows.

### Secondary

- **Stop Orange** (`--orange`): the current stop disc (rail and header), the current part tab's 3px underline, the "Speaking" badge and outline, the guide's cursor drawn over the preview, the pressed Step mode button on the guide bar, and a splitter's line and grip on hover, focus and drag. Native controls pick it up through `accent-color`. It always carries ink text (`--on-orange`), never white.
- **Speaking Tint / Speaking Ink** (`--orange-tint`, `--orange-tint-text`): the background and text of the transcript row being spoken; the tint is also the hover fill of guide bar buttons. Text selection (`--selection`, `--code-selection`) uses a lighter orange of the same family.

### Tertiary

- **Pass Green** (`--pass`): filled check icons and passed progress segments.
- **Pass Tint / Pass Ink** (`--pass-tint`, `--pass-text`): the "Passed" status text and the exercise-complete note.

### Neutral

- **Gallery Grey** (`--bg`): the page ground around the workspace panel.
- **Surface** (`--surface`): the workspace panel, pane heads, default buttons, the splitter grip.
- **Surface Inset** (`--surface-2`): `pre` blocks and revealed hint text: anything that is a readout inside a white pane.
- **Code Surface family** (`--code-bg`, `--code-head`, `--code-rule`, `--code-line`, `--code-gutter-bg`, `--code-gutter`): the editor pane is one grey code surface; its head, task comment and action foot sit one step darker on `--code-head`, divided by `--code-rule`.
- **Grey Wash** (`--tint`): hover fill on default buttons and part tabs, and the background of inline `code` in prose.
- **Ink** (`--text`) and **Muted Ink** (`--muted`): body text and secondary text (notes, slide position, "Not yet", tree states, transcript line numbers).
- **Hairline** (`--line`): 1px borders on the panel, pane heads, check rows, and the splitter lines.
- **Control Border** (`--control-border`): the 1.5px border on buttons, empty check rings and empty progress segments.
- **Grip Dot** (`--scroll-thumb`): the dotted texture in splitter grips and the scrollbar thumb.
- **Rail Text / Rail Muted / Rail Ring / Rail Rule**: text, section names, empty disc rings and group dividers on the graphite rail.
- **Notice** (`--banner-*`): a warm yellow for the safe-mode banner and the "lesson updated" notice in the editor column. It is informational, not an error.
- **Error / Added** (`--removed-*`, `--added-*`): only for runtime errors from learner code and for the solution diff.
- **Syntax** (`--syn-*`): the editor theme. Tags blue, attributes amber, strings violet, punctuation and comments grey, invalid red.

### Named Rules

**The Orange Means Now Rule.** Orange marks only the present: the current stop and part, the phrase being spoken, the guide's cursor, the splitter under your hand. It is never decoration, never a warning, never a second brand colour.

**The Grey Ground Rule.** The ground, panes and chrome carry no hue. Colour on screen comes only from orange, green, the syntax theme, and the notice and error tints.

**The Not Yet Rule.** A failing check is neutral (muted text, an empty ring, "Not yet"). Red is reserved for code that throws and for removed diff lines.

**The Earned Green Rule.** Green appears only where the learner passed something: check icons, progress segments, the completion note.

## Typography

**Display Font:** Figtree (with system-ui, -apple-system, Segoe UI, Roboto, sans-serif)
**Body Font:** Figtree
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)

**Character:** Figtree is round and friendly, and its heavy 800 weight gives the stop titles a museum-placard confidence. JetBrains Mono is the voice of the machine: code, the task comment, the accessibility tree, and every phrase the screen reader speaks. Both are self-hosted variable woff2 files (latin and latin-ext) in `src/assets/fonts/`, with no runtime font request.

### Hierarchy

- **Headline** (800, 1.375rem / 22px, 1.25): the lesson title next to its stop disc, the slide title, the solution dialog title.
- **Title** (700 to 800, 1.125rem / 18px, 1.25): the app title in the rail (800) and sub-headings inside a slide.
- **Pane title** (700, 0.9375rem / 15px, 1.4, heading colour): every pane head (Theory, Checks, Code editor, Live preview, Screen reader guide, Accessibility tree) and the course name in the rail.
- **Body** (400, 0.9375rem / 15px, 1.6): slide prose. UI text outside slides uses the same size at 1.4.
- **UI** (0.875rem / 14px, 1.4): buttons (600), part tabs (600), rail links, checks, notes, hints, the progress count (700).
- **Label** (700, 0.75rem / 12px, 1.2): rail disc numbers, check status ("Not yet", "Passed"), the Hint button, the collapsed rail's counts, the "Speaking" badge.
- **Code** (JetBrains Mono, 0.8125rem / 13px): the editor (line-height 1.7, ligatures off), the task comment (italic, 1.6), transcript rows (1.5), the tree (1.6). Inline `code` in prose is 0.875em, weight 500, on the grey wash.

Numbers that count (stop numbers, progress, slide position, line numbers, transcript numbers) use tabular figures. There is no uppercase text and no letter-spacing anywhere.

### Named Rules

**The Spoken Mono Rule.** Anything the screen reader says, the browser computes, or the code contains (transcript, accessibility tree, code, the task comment inside the code) is set in JetBrains Mono. Everything a person wrote for the learner outside the editor is Figtree.

## Layout

The shell is a CSS grid filling the viewport (`100dvh`): an optional notice banner across the top, then the lesson rail on the left and the lesson screen beside it. Nothing scrolls the page; each pane scrolls on its own.

The lesson rail is 14.5rem wide when open and 3.75rem (discs only) when collapsed. It defaults to collapsed below 1600px and remembers the learner's choice. Lessons are grouped under section names (Basics, States, Widgets).

The lesson screen has 0.75rem padding around one workspace panel. The panel's header row holds the stop disc and title, the progress segments and "N of M checks pass" on the right, and the part tabs on their own row below. Under it, three columns:

- **Theory column** (default 20% of the width, at least 16.25rem): the Theory pane (slide text scrolls, the pager stays in view at its foot), then the Checks pane (default 48% of the column height).
- **Editor column** (takes the rest, at least 21.25rem): the Code editor pane, with an optional notice above it.
- **Preview column** (default 29%, at least 17.5rem): Live preview (default 22% of the height), Screen reader guide (fills the rest), Accessibility tree (default 22%, collapsible to its head).

Every border between two panes is a splitter. Sizes are stored per learner as percentages and restored on load.

Spacing steps are 4, 8, 12, 16, 20 and 24px (`--s-1` to `--s-6`). 16px is the inner pane padding; 12px is the outer padding and the gap between controls and their labels; 8px is the gap inside button rows and check rows.

Below 1100px everything becomes one column: the rail turns into a wrapping row of discs on top, splitters disappear, panes stack with hairlines between them and stop scrolling on their own.

### Named Rules

**The Code Gets the Room Rule.** The editor column is the widest thing on screen. With the default split it shows about 80 code columns at 1440×900 and at least 65 at 1280px. A new pane must not take width from the editor; it goes into the theory or preview column, stacked with a horizontal splitter.

**The Hairline Splitter Rule.** Panes inside the panel are separated by a 1px hairline, and that hairline is the splitter: a `role="separator"` window splitter with `aria-valuenow`, `aria-controls` and a label, a 24px hit area, a quiet dotted grip at rest, orange on hover, focus and drag. Arrow keys move it 2%, Home and End jump to the limits. No gutters, no gaps between panes.

## Elevation & Depth

The system is flat. There are no box shadows anywhere. Depth comes from tone: the graphite planes (rail and guide bar) against the light panes, the white panel against the grey ground, the grey code surface and its darker head and foot inside the panel. Borders do the separating: a 1px hairline for the panel, pane heads and splitters, a 1.5px control border for things you can press or that report state.

The only veil is the solution dialog's backdrop, a near-black graphite at 65% opacity.

### Named Rules

**The Flat Gallery Rule.** No box shadows. A surface is lifted by tone and a hairline, never by blur.

## Shapes

Two radii and circles. The workspace panel and the solution dialog have 12px corners; everything inside the panel that is a separate object (buttons, transcript rows, hint text, the completion note, notices, `pre` blocks, rail links, the diff) has 8px. Panes themselves are square: they are areas of the panel cut by hairlines, not cards. 4px is for inline code and progress segments. Circles carry identity: stop discs, check icons. Pills (99px) are for the "Speaking" badge and the splitter grip.

Borders are 1px for containers and 1.5px for controls. Current-state indicators are bars, lines or fills, never shadows: a 3px orange underline on the current part tab, a filled orange disc for the current stop, a 2px orange line on an active splitter, a 1.5px orange inset outline on the spoken row.

## Components

### Buttons

Ordinary, solid, quietly confident.

- **Shape:** gently rounded (8px), 1.5px control border, at least 28px tall.
- **Default:** white surface, graphite-ink text, 14px/600 Figtree, padding 4px 12px, an optional 16px Lucide icon with an 8px gap.
- **Hover / Focus:** hover fills with the grey wash; focus is the global 3px graphite outline at 2px offset (white on the rail and guide bar). Transitions are 150ms on the shared ease (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Primary and pressed:** `button.primary` and every `aria-pressed="true"` button fill with graphite and white text (inverted in dark); hover lightens to graphite hover. A toggle uses the same button with `aria-pressed`, never a custom switch. The editor's HTML/JavaScript tabs are such toggles, 24px tall.
- **Guide bar buttons:** white fill, ink text on the graphite bar; hover takes the speaking tint, pressed (Step mode) fills orange.
- **Disabled:** 55% opacity, not-allowed cursor.
- **Small:** the Hint button drops to 12px text, 24px height and 8px side padding.

### Stop Discs (signature)

- **Rail disc:** 24px circle, 2px rail-ring border, 12px/700 tabular number. A finished lesson fills white with graphite text; the current lesson fills orange.
- **Header disc:** 32px orange circle with the stop number in 15px/800, beside the lesson title. When every check passes it turns graphite and shows a Lucide check.
- **Celebration:** the one authored motion: the graphite fill scales from 0 to 1 over 260ms, then the check stroke draws itself over 300ms after an 80ms delay. It is removed under `prefers-reduced-motion`.

### Workspace Panel

- **Structure:** one white panel with a 1px hairline and 12px corners. A header row (stop disc, title, progress) and the part tabs, then the three columns.
- **Part tabs:** links with `aria-current`, 36px tall, 14px/600 muted text, hover on the grey wash; the current part gets heading text and a 3px orange underline.
- **Progress:** a row of 14×8px segments (4px radius, 1.5px control border) that fill green per passed check, plus "N of M checks pass" in 14px/700.

### Pane Head (shared)

Every pane opens with the same head: at least 44px tall, 16px side padding, a real `h2` in the pane-title style on the left, pane controls on the right, a 1px hairline below. Variants keep the size and change only the ground: the editor's head sits on `--code-head` and stays pinned while the code scrolls; the guide's head is the graphite guide bar; the accessibility tree's head is a full-width disclosure button with a chevron and `aria-expanded`.

### Splitter (signature)

A 1px hairline with a 24px invisible hit area and a pill grip in its middle (10×28px vertical, 28×10px horizontal: white fill, hairline border, a dotted texture of grip-dot circles on a 6px grid). On hover and focus the line thickens to 2px and turns orange, and the grip's border turns orange; while dragging the grip fills orange. Focus also draws the 3px focus ring around the grip. The preview iframe ignores the pointer during a drag so the drag never stalls.

### Code Editor Pane

- **Surface:** one grey code surface (`--code-bg`) from head to foot; the whole pane scrolls, the head and the action foot stay pinned.
- **Task comment (signature):** the exercise task sits above line 1 as a non-editable block widget styled as an HTML comment (`<!-- … -->`): JetBrains Mono 13px italic, comment grey, on `--code-head` with a `--code-rule` line below, 12px 16px padding. It is hidden from the accessibility tree and reaches screen readers as the editor's description.
- **Code:** line numbers in tabular figures on `--code-gutter-bg` with a `--code-rule` divider; the fold gutter is hidden (folding stays on the keyboard); the active line takes `--code-line`.
- **Foot:** a muted keyboard hint on the left (visible only while the editor has focus) and Show solution / Reset on the right.
- **Focus:** while CodeMirror has focus, the whole pane gets the 3px focus ring drawn inside its edge.

### Screen Reader Guide (signature)

- **Bar:** the pane head as a graphite bar: white 15px/700 title on the left, Step mode on the right; in step mode a Previous / Next row appears under it.
- **Reading list:** a numbered list in JetBrains Mono 13px, rows 8px-rounded with muted tabular line numbers. The row being spoken gets the speaking tint, speaking ink, weight 500, a 1.5px orange inset outline, `aria-current`, and an orange "Speaking" pill at its end. The same element is ringed in a 3px orange border inside the preview. In step mode the speaking row follows the learner's real focus in the preview and carries its role, name and states.

### Live Preview

The learner's page in a borderless iframe filling its pane, always in the light scheme with a white ground. Runtime errors appear under it on the error tint.

### Checks

- **Row:** a three-column grid (20px icon, label, status), at least 50px tall, 14px text, a hairline between rows. Passed: a green filled circle with a check and green "Passed". Failing: an empty 2px control-border ring and muted "Not yet", with a small Hint button that reveals the hint text inline on the inset surface.
- **Complete:** a green-tint note under the list when everything passes.

### Accessibility Tree

A live readout of the preview: JetBrains Mono 13px at 1.6, roles in heading ink, states and descriptions muted, under a short muted note. Its pane collapses to the 44px disclosure head.

### Navigation (Lesson Rail)

Graphite plane with the app title and a collapse toggle (Lucide panel icons) at the top, the course name, an "N of M" progress line, then grouped lists. Links are 36px rows with 8px corners and 12px between disc and title; hover uses rail hover, the current lesson uses graphite ink with white 700 text and an orange disc. Collapsed, only discs, section names and the count remain; text stays available to screen readers. Focus rings on the rail are white.

### New Panes (Inspect, Simulate, and later ones)

New panes from `add-course-panels-and-css-course` inherit the pane vocabulary above. They live inside the workspace panel, stacked into the theory or preview column with a horizontal splitter (The Hairline Splitter Rule), never as a fourth column and never taking width from the editor. Each is a labelled region opening with the shared pane head (44px, `h2` in the pane-title style, controls on the right). Data readouts (computed styles, contrast, focus indicator) use a muted-term / ink-value definition list and JetBrains Mono for computed values; a nested box, if any, is an 8px-rounded inset on `--surface-2`, one level deep at most. Mode switches (pick mode, simulated preferences) are ordinary buttons with `aria-pressed`, filling graphite when on; a row of them is a wrapping button row with 8px gaps. Pass/fail inside them follows the Not Yet and Earned Green rules. Orange stays reserved for "now" (The Orange Means Now Rule); an Inspect selection in the preview must not reuse the guide's orange ring.

## Do's and Don'ts

### Do:

- **Do** use graphite for headings, primary and pressed buttons, the rail and the guide bar, and the 3px focus ring.
- **Do** keep orange for the current stop and part, the spoken phrase, the guide's cursor and the active splitter only.
- **Do** say "Not yet" with a Hint for failing checks, in muted ink with an empty ring.
- **Do** set code, the task comment, the transcript and the accessibility tree in JetBrains Mono.
- **Do** open every pane with the shared 44px pane head and a real `h2`, and use `aria-pressed` buttons for toggles.
- **Do** divide panes with a hairline that is also a keyboard-operable splitter.
- **Do** keep 12px corners for the panel and dialog, 8px for objects inside, square panes; 1px borders for containers, 1.5px for controls.
- **Do** keep about 80 code columns at 1440×900 and at least 65 at 1280px when adding anything to the workspace.
- **Do** define any new colour as a custom property in both the light and the dark block of `main.css`.

### Don't:

- **Don't** add box shadows; lift with tone and a hairline.
- **Don't** add a hue to the ground, panes or chrome; colour carries meaning here.
- **Don't** colour a failing check red or use red for anything but thrown errors and removed diff lines.
- **Don't** put white text on stop orange; it carries ink text.
- **Don't** use orange as decoration or as a warning colour; notices use the warm yellow banner tokens.
- **Don't** add uppercase labels or letter-spaced text.
- **Don't** add a fourth column or let a new pane take the editor's width.
- **Don't** round or border a pane as a separate card inside the panel; panes are cut by hairlines.
- **Don't** theme the preview iframe dark; it shows the learner's page in the light scheme.
