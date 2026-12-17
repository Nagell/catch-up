# Spec Delta

## ADDED Requirements

### Requirement: CSS for accessibility course

The app SHALL ship a second course, "CSS for accessibility", ordered after ARIA basics, using the panels preview, inspect and checks, with 6 lessons in this order: focus styles, visually hidden text, reduced motion, contrast and not relying on colour, forced colours, and text spacing, zoom and reflow.

#### Scenario: Course inventory

- **WHEN** the learner views the lesson list
- **THEN** it shows "CSS for accessibility" after "ARIA basics", with these 6 lessons in this order

### Requirement: Visually hidden lesson shows speech

The visually hidden text lesson SHALL add the screen-reader panel, so the learner sees that the hidden text is still announced.

#### Scenario: Hidden label still spoken

- **WHEN** the learner hides an icon button's text with a visually-hidden class
- **THEN** the screen-reader panel still announces the button with that text as its name

### Requirement: CSS lessons follow the lesson structure

Each CSS lesson SHALL have theory slides, at least one exercise whose starter fails and whose solution passes its checks, sources (WCAG understanding documents and MDN), and a note where browsers or operating systems behave differently from the simulation.

#### Scenario: Forced colours lesson caveat

- **WHEN** the learner reads the forced colours lesson
- **THEN** it says the preview only approximates the operating system's forced colours mode and how to test the real mode
