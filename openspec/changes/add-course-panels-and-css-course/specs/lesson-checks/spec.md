# Spec Delta

## ADDED Requirements

### Requirement: Computed style checks

A check SHALL be able to require that an element, found by role and name or by CSS selector, has a computed style property matching a value or pattern, optionally while focused by keyboard. Hover states are out of scope because simulated pointer events do not trigger `:hover`.

#### Scenario: Outline removed without replacement

- **GIVEN** a check requires the focused button to have a non-`none` outline or a box shadow
- **WHEN** the learner's CSS sets `button:focus { outline: none }` and nothing else
- **THEN** the check fails and says which property it found

### Requirement: Contrast checks

A check SHALL be able to require a minimum WCAG 2 contrast ratio between an element's text colour and its resolved background, and SHALL fail with an explanation when the background cannot be resolved (image or gradient).

#### Scenario: Low contrast placeholder

- **GIVEN** a check requires 4.5:1 for the input's placeholder text
- **WHEN** the placeholder is `#aaa` on white
- **THEN** the check fails and reports the measured ratio (2.3:1)

### Requirement: Focus indicator checks

A check SHALL be able to require that an element shows a visible focus indicator when focused by keyboard: its outline or box shadow differs from the unfocused state and the indicator's colour has at least 3:1 contrast against the adjacent background.

#### Scenario: Focus visible only on keyboard focus

- **GIVEN** the learner styles `:focus-visible` with a 2px outline
- **WHEN** the check tabs to the button
- **THEN** the check passes

### Requirement: Checks under simulated settings

A check SHALL be able to run its assertions with one or more simulated settings (reduced motion, dark scheme, forced colours, 200% text, text spacing) applied to a fresh render, independent of the learner's current Simulate toggles.

#### Scenario: Animation off under reduced motion

- **GIVEN** a check requires no running animation on the banner under reduced motion
- **WHEN** the learner wraps the animation in `@media (prefers-reduced-motion: no-preference)`
- **THEN** the check passes, whatever the learner's own Simulate toggles show

### Requirement: Reflow checks

A check SHALL be able to require that the preview, rendered at a given width (320 CSS px by default) and optional simulated settings, has no horizontal scrolling and no text clipped by its container.

#### Scenario: Fixed width breaks reflow

- **GIVEN** a card with `width: 600px`
- **WHEN** the reflow check renders the preview at 320 px
- **THEN** the check fails and names the element wider than the viewport
