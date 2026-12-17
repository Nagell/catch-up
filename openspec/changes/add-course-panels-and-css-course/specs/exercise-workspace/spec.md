# Spec Delta

## MODIFIED Requirements

### Requirement: Workspace panels

An exercise SHALL show the code editor and the panels configured for its lesson (from its course or the lesson's override), all visible together on a wide screen. The lesson theory SHALL be shown above or beside them.

#### Scenario: Opening an exercise

- **WHEN** the learner opens an exercise of the ARIA basics course on a 1440 px wide window
- **THEN** editor, preview, screen-reader panel, accessibility tree and checklist are all visible without switching views

#### Scenario: Opening a CSS exercise

- **WHEN** the learner opens an exercise of the CSS for accessibility course on a 1440 px wide window
- **THEN** editor, preview with its Simulate row, Inspect panel and checklist are all visible without switching views

## ADDED Requirements

### Requirement: Inspect panel

The Inspect panel SHALL show, for one selected element of the preview: its tag and accessible name, its key computed styles (outline, box shadow, colour, background colour, font size, line height, letter and word spacing, animation and transition), its contrast ratio against its resolved background with the WCAG AA result, and whether it currently shows a focus indicator.

#### Scenario: Inspecting a link

- **GIVEN** the preview contains a grey link on a white background
- **WHEN** the learner selects the link
- **THEN** the panel shows its colours, the contrast ratio (for example 3.2:1) and that it fails AA for normal text

#### Scenario: Contrast cannot be computed

- **GIVEN** text placed over a background image or gradient
- **WHEN** the learner selects it
- **THEN** the panel says the contrast cannot be computed automatically, instead of showing a number

### Requirement: Selecting an element to inspect

The learner SHALL be able to select the inspected element by clicking it in the preview while the Inspect panel's pick mode is on, or by tabbing through the preview, in which case the focused element is inspected. Pick mode SHALL be a toggle button with its state announced, and SHALL not trigger the element's own click behaviour.

#### Scenario: Inspecting the focus ring by keyboard

- **WHEN** the learner tabs to a button inside the preview
- **THEN** the Inspect panel shows that button with its focused styles and whether a focus indicator is visible

#### Scenario: Pick mode does not activate links

- **GIVEN** pick mode is on
- **WHEN** the learner clicks a link in the preview
- **THEN** the link is selected for inspection and not followed
