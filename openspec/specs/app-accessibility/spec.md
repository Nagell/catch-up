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
