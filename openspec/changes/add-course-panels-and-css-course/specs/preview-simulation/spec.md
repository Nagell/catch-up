# Spec Delta

## Purpose

Preview simulation lets the learner and the checks see the learner's code as it renders for users with common accessibility settings, without changing the operating system.

## ADDED Requirements

### Requirement: Simulate row

The preview SHALL offer toggles for reduced motion, dark colour scheme, forced colours, 200% text size and WCAG 1.4.12 text spacing. Each toggle SHALL be a labelled switch whose state is announced, and any combination SHALL be allowed.

#### Scenario: Turning on reduced motion

- **GIVEN** the learner's CSS animates a banner and turns the animation off inside `@media (prefers-reduced-motion: reduce)`
- **WHEN** the learner switches on "Reduced motion"
- **THEN** the preview renders the banner without the animation, and the switch reads as on

#### Scenario: Combining settings

- **WHEN** the learner switches on dark scheme and 200% text
- **THEN** the preview applies both

### Requirement: Faithful media queries

Simulated reduced motion, colour scheme and forced colours SHALL make the learner's `@media (prefers-reduced-motion)`, `@media (prefers-color-scheme)` and `@media (forced-colors)` rules behave as they would for a user with that setting, including the opposite query values not matching.

#### Scenario: Opposite value stops matching

- **GIVEN** a rule inside `@media (prefers-reduced-motion: no-preference)`
- **WHEN** "Reduced motion" is on
- **THEN** that rule no longer applies in the preview

### Requirement: Forced colours is an approximation

The forced-colours simulation SHALL apply a fixed system palette to text, backgrounds and borders and remove background images and box shadows, and the switch SHALL say that it is an approximation of the operating system's mode.

#### Scenario: Colour-only indicator disappears

- **GIVEN** a selected item marked only by a background colour
- **WHEN** "Forced colours (approximation)" is on
- **THEN** the selected item looks like the others in the preview

### Requirement: Text zoom and spacing

200% text SHALL double the root font size of the preview. Text spacing SHALL apply line height 1.5, paragraph spacing 2em, letter spacing 0.12em and word spacing 0.16em to all text, as in WCAG 1.4.12.

#### Scenario: Fixed-height box overflows

- **GIVEN** a button with a fixed `height` in pixels
- **WHEN** "Text spacing" is on
- **THEN** the preview shows the text overflowing the button, as it would for the user

### Requirement: Settings persist per exercise

The simulate settings SHALL be remembered per exercise and restored when the learner returns.

#### Scenario: Coming back with reduced motion on

- **GIVEN** the learner left an exercise with reduced motion on
- **WHEN** they open it again
- **THEN** reduced motion is still on
