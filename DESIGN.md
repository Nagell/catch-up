---
name: ARIA training
description: An interactive ARIA course laid out as an audio guide. You build the exhibit, and the guide reads it out loud.
colors:
  museum-teal: '#0e3b43'
  museum-teal-hover: '#17505a'
  rail-current: '#0a2c33'
  link-teal: '#0b6270'
  stop-orange: '#f28c28'
  speaking-tint: '#fdebd3'
  speaking-ink: '#2a1a05'
  pass-green: '#2e7d32'
  pass-tint: '#e6f2e6'
  pass-ink: '#1f6a24'
  gallery-white: '#fafaf7'
  surface: '#ffffff'
  surface-inset: '#f3f5f2'
  teal-wash: '#eaf1f1'
  ink: '#1d2b2e'
  muted-ink: '#566669'
  hairline: '#dfe3df'
  control-border: '#6b7d80'
  rail-text: '#e4f0f1'
  rail-muted: '#b9d2d5'
  rail-ring: '#8fb3b8'
  rail-rule: '#2a5962'
  bar-button-on: '#cfe5e8'
  notice-bg: '#fff4d6'
  notice-ink: '#4a3200'
  notice-line: '#e3c670'
  error-bg: '#ffebe9'
  error-ink: '#6e1212'
  added-bg: '#dafbe1'
  added-ink: '#0b3d1a'
  selection: '#bfe3e8'
  syntax-tag: '#0b6670'
  syntax-attr: '#8f4500'
  syntax-string: '#2a7330'
  syntax-punct: '#5a6b6e'
  syntax-invalid: '#a01616'
typography:
  headline:
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '1.375rem'
    fontWeight: 800
    lineHeight: 1.2
  title:
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 700
    lineHeight: 1.3
  pane-title:
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '0.9375rem'
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '0.9375rem'
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 400
    lineHeight: 1.35
  label:
    fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 700
    lineHeight: 1.2
  code:
    fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
    fontSize: '0.8125rem'
    fontWeight: 400
    lineHeight: 1.5
rounded:
  xs: '4px'
  sm: '6px'
  md: '8px'
  lg: '12px'
  full: '999px'
spacing:
  2xs: '4px'
  xs: '6px'
  sm: '8px'
  md: '12px'
  lg: '16px'
  xl: '20px'
components:
  button:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.museum-teal}'
    typography: '{typography.body-small}'
    rounded: '{rounded.md}'
    padding: '5px 12px'
  button-hover:
    backgroundColor: '{colors.teal-wash}'
  button-primary:
    backgroundColor: '{colors.museum-teal}'
    textColor: '{colors.surface}'
    rounded: '{rounded.md}'
    padding: '5px 12px'
  button-primary-hover:
    backgroundColor: '{colors.museum-teal-hover}'
  guide-bar-button:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.museum-teal}'
    rounded: '{rounded.md}'
    padding: '5px 12px'
  guide-bar-button-on:
    backgroundColor: '{colors.bar-button-on}'
    textColor: '{colors.museum-teal}'
  rail-link:
    textColor: '{colors.rail-text}'
    typography: '{typography.body-small}'
    rounded: '{rounded.md}'
    padding: '4px 8px'
    height: '36px'
  rail-link-current:
    backgroundColor: '{colors.rail-current}'
    textColor: '{colors.surface}'
  stop-disc:
    backgroundColor: '{colors.stop-orange}'
    textColor: '{colors.museum-teal}'
    rounded: '{rounded.full}'
    size: '32px'
  stop-disc-complete:
    backgroundColor: '{colors.museum-teal}'
    textColor: '{colors.surface}'
  workspace-panel:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.lg}'
    padding: '8px 8px 12px'
  task-card:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.lg}'
    padding: '14px 16px'
  inset-readout:
    backgroundColor: '{colors.surface-inset}'
    typography: '{typography.code}'
    rounded: '{rounded.md}'
    padding: '8px 12px'
  wall-label:
    backgroundColor: '{colors.surface-inset}'
    typography: '{typography.body-small}'
    rounded: '{rounded.md}'
    padding: '12px 14px'
  speaking-line:
    backgroundColor: '{colors.speaking-tint}'
    textColor: '{colors.speaking-ink}'
    typography: '{typography.code}'
    rounded: '{rounded.md}'
    padding: '3px 10px'
  speaking-badge:
    backgroundColor: '{colors.stop-orange}'
    textColor: '{colors.museum-teal}'
    typography: '{typography.label}'
    rounded: '{rounded.full}'
    padding: '1px 8px'
  check-passed-note:
    backgroundColor: '{colors.pass-tint}'
    textColor: '{colors.pass-ink}'
    rounded: '{rounded.md}'
    padding: '8px 12px'
---

# Design System: ARIA training

## Overview

**Creative North Star: "The Audio Guide"**

Each lesson is a numbered stop on a museum audio guide. The learner builds the exhibit in the editor, and the guide pane says it out loud. The world is a bright gallery: a near-white ground, deep museum teal for wayfinding and authority (the lesson rail, headings, primary controls, the guide bar), warm orange only for "you are here" and "being spoken", and green only for things the learner has earned. Dark scheme keeps every role and inverts the ground to a deep teal-ink.

The screen is a dense working tool, not a landing page. It is built for a desk monitor (1280 to 1920 px), keyboard first. The code editor always gets the most room. Everything else (theory slide, preview, wall label, guide, checks, tree) sits around it in calm, flat panes held by hairlines rather than shadows. The tone is friendly and encouraging: failing checks read "Not yet" in neutral ink with a Hint button, never as red errors, and a finished exercise gets one small authored moment on the stop disc.

The interface practises what it teaches. Every pane is a labelled region with a real heading, every toggle is a real `aria-pressed` button, and focus is always a thick teal ring.

**Key Characteristics:**

- Gallery-white ground, museum-teal ink and chrome, orange for the present moment, green for passes.
- Figtree for UI and prose; JetBrains Mono for code and for everything the screen reader says.
- Numbered stop discs in the rail and in the lesson header.
- One workspace panel: header box on top, a panes box below, read as a single 12px-rounded panel.
- Flat: hairline borders and tonal insets, no shadows.
- Same roles in light and dark; WCAG 2.2 AA in both.

## Colors

A restrained gallery palette: one deep teal does the talking, one warm orange marks the present, one green marks success. Every colour is a CSS custom property in `src/styles/main.css`. The values below are the light scheme. The dark scheme redefines the same properties under `prefers-color-scheme: dark` (dark values are in `.impeccable/design.json` under `colorMeta.*.dark`).

### Primary

- **Museum Teal** (`--accent`, `--heading`, `--focus`, `--rail-bg`, `--bar-bg`): headings, primary and pressed buttons, the lesson rail, the guide bar, the focus ring, the done stop disc, the default button text. In dark it splits: headings become pale teal and accent/focus become bright aqua so they stay visible on the teal-ink ground.
- **Teal Hover** (`--accent-hover`, `--rail-hover`): hover fill for primary buttons and rail links.
- **Rail Current** (`--rail-current`): the current lesson's row in the rail, one step darker than the rail.
- **Link Teal** (`--link`): inline links in theory and sources, with a 1px underline that thickens to 2px on hover.

### Secondary

- **Stop Orange** (`--orange`): the current stop disc (rail and header), the "Speaking" badge and outline, and the guide's cursor drawn over the preview. It always carries teal text (`--on-orange`), never white.
- **Speaking Tint / Speaking Ink** (`--orange-tint`, `--orange-tint-text`): the background and text of the transcript line being spoken.

### Tertiary

- **Pass Green** (`--pass`): filled check icons and passed progress segments.
- **Pass Tint / Pass Ink** (`--pass-tint`, `--pass-text`): the "Passed" status text and the exercise-complete note.

### Neutral

- **Gallery White** (`--bg`): the page ground behind the theory column and the side column.
- **Surface** (`--surface`): the workspace panel, the task card, the guide pane, default buttons.
- **Surface Inset** (`--surface-2`, `--code-bg`): the code editor, the accessibility tree, the wall label, `pre` blocks; anything that is a readout sits one tone below the surface.
- **Teal Wash** (`--tint`): hover fill on default buttons and part tabs, and the background of inline `code` in prose.
- **Ink** (`--text`) and **Muted Ink** (`--muted`): body text and secondary text (notes, positions, "Not yet", tree states).
- **Hairline** (`--line`): 1px borders on panels, the editor, the tree, the diff.
- **Control Border** (`--control-border`): the 1.5px border on buttons, empty check rings, empty progress segments, and the wall label.
- **Rail Text / Rail Muted / Rail Ring / Rail Rule**: text, section names, empty disc rings and group dividers on the teal rail.
- **Notice** (`--banner-*`): a warm yellow for the safe-mode banner and in-workspace notices. It is informational, not an error.
- **Error / Added** (`--removed-*`, `--added-*`): only for runtime errors from learner code and for the solution diff.
- **Syntax** (`--syn-*`): the editor theme. Tags are teal, attributes amber, strings green, punctuation grey-teal, invalid red.

### Named Rules

**The Orange Means Now Rule.** Orange marks only the present: the current stop, the phrase being spoken, the guide's cursor. It is never decoration, never a warning, never a second accent.

**The Not Yet Rule.** A failing check is neutral (muted text, an empty ring, "Not yet"). Red is reserved for code that throws and for removed diff lines.

**The Earned Green Rule.** Green appears only where the learner passed something: check icons, progress segments, the completion note.

## Typography

**Display Font:** Figtree (with system-ui, -apple-system, Segoe UI, Roboto, sans-serif)
**Body Font:** Figtree
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)

**Character:** Figtree is round and friendly, and its heavy 800 weight gives the stop titles a museum-placard confidence. JetBrains Mono is the voice of the machine: code, the accessibility tree, and every phrase the screen reader speaks. Both are self-hosted variable woff2 files (latin and latin-ext) in `src/assets/fonts/`, with no runtime font request.

### Hierarchy

- **Headline** (800, 1.375rem / 22px, 1.2): the lesson title next to its stop disc, the slide title, the solution dialog title.
- **Title** (700, 1.125rem / 18px): the app title in the rail and sub-headings inside a slide.
- **Pane title** (700, 0.9375rem / 15px, heading colour): every pane heading: Your exhibit, Live preview, Wall label, Screen reader guide, Checks, Accessibility tree, and the course name in the rail.
- **Body** (400, 0.9375rem / 15px, 1.5; slides 1.55): theory prose and the task text.
- **Body small** (0.8125rem / 13px): buttons (600), rail links, part tabs, checks, notes, hints, the progress count.
- **Label** (700, 0.75rem / 12px): disc numbers, check status ("Not yet", "Passed"), the Hint button, the collapsed rail's counts. The "Speaking" badge is the only uppercase text (800, letter-spacing 0.04em).
- **Code** (JetBrains Mono, 0.8125rem / 13px): the editor, transcript lines, the spoken phrase; the tree uses 0.75rem with line-height 1.7. Inline `code` in prose is 0.85em on the teal wash.

Numbers that count (stop numbers, progress, positions, line numbers) use tabular figures. The scale is fixed, ratio about 1.2; `--fs-4` (1.625rem) is declared but not used.

### Named Rules

**The Spoken Mono Rule.** Anything the screen reader says or the browser computes (transcript, spoken phrase, accessibility tree, code) is set in JetBrains Mono. Everything a person wrote for the learner is Figtree.

## Layout

The shell is a CSS grid filling the viewport (`100dvh`): an optional notice banner across the top, then the lesson rail on the left and the lesson screen beside it. Nothing scrolls the page; each column scrolls on its own.

The lesson rail is 14.5rem wide when open and 4rem (discs only) when collapsed. It defaults to collapsed below 1600px and remembers the learner's choice. Lessons are grouped under section names (Basics, States, Widgets).

The lesson screen is a three-column grid with 0.75rem gutters and 0.75rem padding: theory column, workspace, side column. The outer columns are clamped (`clamp(13.5rem, 17vw, 21rem)` and `clamp(13.5rem, 17.5vw, 20rem)`, widening to 22vw / 19vw from 1440px) and the workspace takes the rest. The theory column stacks slide, pager and the task card (pushed to the bottom). The side column stacks Checks, then Accessibility tree, unboxed, 1.25rem apart.

Inside the workspace panel: the editor on top (grows with its code, at least 14rem), then a stage row with preview and wall label on the left (`minmax(13rem, 16rem)`) and the guide pane filling the rest. Pane gaps are 0.75rem.

Spacing steps are 4, 6, 8, 12, 16 and 20px (0.25 to 1.25rem). 12px is the dominant rhythm (gutters, pane gaps, inner padding).

Below 1100px everything becomes one column: the rail turns into a wrapping row of discs on top, and the panes stop scrolling on their own.

### Named Rules

**The Code Gets the Room Rule.** The editor pane is the widest thing on screen. At 1440×900 it shows at least 80 code columns. A new panel must not take width from the editor; it goes below it in the panes, or in the side column.

## Elevation & Depth

The system is flat. There are no box shadows anywhere. Depth comes from three things: the dark teal planes (rail and guide bar) against the white ground, the white surface of the workspace against the gallery-white page, and inset readouts one tone darker (`--surface-2`) inside panes. Borders do the separating: a 1px hairline for containers, a 1.5px control border for things you can press or that report state.

The only shadow-like device is the solution dialog's backdrop, a teal-ink veil at 65% opacity.

### Named Rules

**The Flat Gallery Rule.** No box shadows. A surface is lifted by tone and a hairline, never by blur.

## Shapes

Gently rounded, with radius shrinking as elements nest: 12px for top-level containers (workspace panel, task card, guide pane, dialog), 8px for anything inside them (buttons, editor, tree, wall label, check rows, rail links), 6px for the third level (preview frame, hint text), 4px for inline code, 3px for progress segments. Circles carry identity: stop discs, check icons. The speaking badge is a full pill.

Borders are 1px for containers and 1.5px for controls; the task card uses a 1.5px heading-teal border, making it the one outlined card in the theory column. Current-state indicators are bars or fills, not shadows: a 3px underline on the current part tab, a filled disc for the current stop.

## Components

### Buttons

Ordinary, solid, quietly confident.

- **Shape:** gently rounded (8px), 1.5px control border.
- **Default:** white surface, teal text, 13px/600 Figtree, padding 5px 12px, an optional 16px Lucide icon with a 6px gap.
- **Hover / Focus:** hover fills with the teal wash; focus is the global 3px teal outline at 2px offset. Transitions are 150ms on the shared ease (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Primary and pressed:** `button.primary` and every `aria-pressed="true"` button fill with museum teal and white text; hover deepens to teal hover. A toggle uses the same button with `aria-pressed`, never a custom switch.
- **Guide bar buttons:** inverted for the teal bar: white fill, teal text; pressed and hover use the pale teal (`--bar-button-on`).
- **Disabled:** 55% opacity, not-allowed cursor.
- **Small:** the Hint and step buttons drop to 12px text and 1 to 2px vertical padding; the editor's HTML/JS tabs are buttons with `aria-pressed`.

### Stop Discs (signature)

- **Rail disc:** 24px circle, 2px pale ring, 12px/700 tabular number. A finished lesson fills white with teal text; the current lesson fills orange.
- **Header disc:** 32px orange circle with the stop number, beside the lesson title. When every check passes it turns teal and shows a Lucide check.
- **Celebration:** the one authored motion: the teal fill scales from 0 to 1 over 260ms, then the check stroke draws itself over 300ms. It is removed under `prefers-reduced-motion`.

### Workspace Panel

- **Structure:** a header box (stop disc, title, progress segments, part tabs) and a panes box below, sharing a 1px hairline and 12px outer corners so they read as one white panel.
- **Part tabs:** links with `aria-current`, 36px tall, muted text; current gets heading-teal text and a 3px teal underline.
- **Progress:** a row of small segments (14×8px, 3px radius) that fill green per passed check, plus "N of M checks pass" in 13px/700.

### Panes Inside the Workspace

Every pane has a real `h2` in the pane-title style and is a labelled region.

- **Editor:** surface-inset ground, 1px hairline, 8px radius, line numbers in tabular figures. Under it, a muted hint on the left and Show solution / Reset buttons on the right.
- **Live preview:** a 1px-hairline iframe with 6px radius, always in the light scheme (the learner's page, not the app).
- **Wall label (signature):** surface-inset card with a 1.5px control border and 8px radius; a two-column definition list (Role, Name, States) with muted terms and teal 600 values. It describes the element under the guide's cursor.
- **Screen reader guide (signature):** a 12px-rounded white pane topped by a teal guide bar (title on the left, Step mode and Previous/Next on the right). Below it a numbered transcript in JetBrains Mono. The line being spoken gets the speaking tint, a 1.5px orange inset outline and an orange "Speaking" pill; the same element is ringed in orange inside the preview.

### Checks

- **Row:** 8px-rounded row, 20px icon circle, label, then a status line. Passed: green filled circle with a check and green "Passed". Failing: an empty 2px control-border ring and muted "Not yet", with a small Hint button that reveals the hint text inline.
- **Complete:** a green-tint note under the list when everything passes.

### Accessibility Tree

An inset readout: surface-inset, 1px hairline, 8px radius, JetBrains Mono at 12px and 1.7 line-height. Roles in heading teal, states and descriptions muted.

### Task Card ("Your exhibit")

White surface, 1.5px heading-teal border, 12px radius, padding 14px 16px, pinned to the bottom of the theory column.

### Navigation (Lesson Rail)

Teal plane with the app title and a collapse toggle (Lucide panel icons) at the top, the course name, an "N of M" progress line, then grouped lists. Links are 36px rows with an 8px radius; hover uses teal hover, the current lesson uses rail current with white 700 text and an orange disc. Collapsed, only discs, section names and the count remain; text stays available to screen readers. Focus rings on the rail and guide bar are white.

### New Panels (Inspect, Simulate, and later ones)

New workspace panels inherit the pane vocabulary above. They go inside the panes box, below the editor (in the stage row or as a full-width row under it), never beside the editor. Each is a labelled region with an `h2` in the pane-title style. Data readouts (computed styles, contrast, focus indicator) use the inset readout: surface-inset, 1px hairline, 8px radius, a muted-term / teal-value definition list like the wall label, and JetBrains Mono for computed values. Mode switches (pick mode, simulated preferences) are ordinary buttons with `aria-pressed`, filling teal when on; a row of them is a wrapping button row with 6px gaps. Panes nest at most one level of bordered box inside the panel. Pass/fail inside them follows the Not Yet and Earned Green rules. Orange stays reserved for the guide's cursor and the spoken phrase (The Orange Means Now Rule), so an Inspect selection must not reuse the orange ring.

## Do's and Don'ts

### Do:

- **Do** use museum teal for headings, primary and pressed buttons, the rail and the guide bar, and the 3px focus ring.
- **Do** keep orange for the current stop, the spoken phrase and the guide's cursor only.
- **Do** say "Not yet" with a Hint for failing checks, in muted ink with an empty ring.
- **Do** set code, the transcript, the spoken phrase and the accessibility tree in JetBrains Mono.
- **Do** give every pane a real `h2` and region label, and use `aria-pressed` buttons for toggles.
- **Do** nest radii 12px → 8px → 6px and keep borders at 1px for containers, 1.5px for controls.
- **Do** keep at least 80 code columns at 1440×900 when adding anything to the workspace.
- **Do** define any new colour as a custom property in both the light and the dark block of `main.css`.

### Don't:

- **Don't** add box shadows; lift with tone and a hairline.
- **Don't** colour a failing check red or use red for anything but thrown errors and removed diff lines.
- **Don't** put white text on stop orange; it carries teal text.
- **Don't** use orange as decoration or as a warning colour; notices use the warm yellow banner tokens.
- **Don't** add uppercase labels other than the "Speaking" state badge.
- **Don't** let a new panel sit beside the editor or take its width.
- **Don't** theme the preview iframe dark; it shows the learner's page in the light scheme.
