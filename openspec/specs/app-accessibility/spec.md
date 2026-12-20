# app-accessibility Specification

## Purpose

The training app's own interface meets the accessibility practices it teaches, so learners can use it with a keyboard or a real screen reader and never see a bad example in the tool itself.

## Requirements

### Requirement: WCAG 2.2 AA

The app interface (everything outside the learner's preview) SHALL meet WCAG 2.2 level AA, in both light and dark colour schemes.

#### Scenario: Dark scheme contrast

- **GIVEN** the operating system prefers a dark colour scheme
- **WHEN** the app is audited
- **THEN** text and interface components meet AA contrast

### Requirement: Keyboard operation

Every action in the app SHALL be available with the keyboard alone, with a visible focus indicator and a logical focus order.

#### Scenario: Completing an exercise by keyboard

- **WHEN** the learner uses only the keyboard
- **THEN** they can open a lesson, edit code, leave the editor, use step mode, open hints, reveal the solution and reset

### Requirement: Structure and labels

The app SHALL use landmarks and headings for its layout, give every panel and control an accessible name, and include a skip link to the exercise editor.

#### Scenario: Panel navigation with a screen reader

- **WHEN** a screen-reader user lists landmarks or headings
- **THEN** they find the lesson list, the theory, and each workspace panel by name

### Requirement: Status announcements

Changes in check results SHALL be announced politely and without flooding: at most one summary announcement after each live update (for example "3 of 5 checks pass").

#### Scenario: Typing does not spam

- **WHEN** the learner types continuously for ten seconds
- **THEN** no check announcement is made until they pause, and then only one summary

### Requirement: Automated accessibility test

An automated test SHALL audit the app interface, with a lesson open, using the same audit engine as the lessons, and fail on any violation. The learner's preview SHALL be excluded from this audit.

#### Scenario: Regression in the app shell

- **WHEN** a change removes the accessible name from the "Reset" button
- **THEN** the automated test fails and names the violated rule

### Requirement: Reduced motion

The app interface SHALL run no transitions or animations when the operating system asks for reduced motion. State changes (hover, press, opening a disclosure or dialog) SHALL still be shown, only without movement over time.

#### Scenario: Opening the accessibility tree with reduced motion

- **GIVEN** the operating system prefers reduced motion
- **WHEN** the learner opens the accessibility tree disclosure
- **THEN** the tree appears at once, with no transition running on it

#### Scenario: Pressing a button with reduced motion

- **GIVEN** the operating system prefers reduced motion
- **WHEN** the learner hovers and presses a button
- **THEN** the button shows its hover and pressed states, and no transition runs

### Requirement: Colour scheme choice

The app SHALL follow the operating system's light or dark preference by default. The learner SHALL be able to choose System, Light or Dark from a control available on every lesson, and the choice SHALL be remembered across visits. The live preview SHALL keep the learner's page as written, whatever the app scheme is.

#### Scenario: Default follows the system

- **GIVEN** the learner has never chosen a scheme and the operating system prefers dark
- **WHEN** they open a lesson
- **THEN** the app is shown in the dark scheme

#### Scenario: Choosing light on a dark system

- **GIVEN** the operating system prefers dark
- **WHEN** the learner chooses Light
- **THEN** the app switches to the light scheme and the control announces Light as the checked choice

#### Scenario: Choice remembered

- **GIVEN** the learner chose Dark
- **WHEN** they reload the page
- **THEN** the app opens in the dark scheme

#### Scenario: Back to system

- **GIVEN** the learner chose Light on a dark system
- **WHEN** they choose System
- **THEN** the app follows the operating system again and shows the dark scheme

#### Scenario: Preview unaffected

- **GIVEN** the app is in the dark scheme
- **WHEN** the learner's code has no colour styles
- **THEN** the live preview shows the page with the browser's default light colours

### Requirement: No flash of the wrong scheme

When the learner has chosen a scheme, the app SHALL show that scheme from the first paint, without briefly showing the other one while it loads.

#### Scenario: Reload with a saved light choice on a dark system

- **GIVEN** the operating system prefers dark and the learner chose Light
- **WHEN** they reload the page
- **THEN** the first painted frame already uses the light scheme
