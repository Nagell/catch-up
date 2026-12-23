# lesson-content Specification

## Purpose

Lesson content defines the first batch of ARIA lessons: which topics are taught, in what order, how each lesson is structured, and which sources back its claims.

## Requirements

### Requirement: First batch of lessons

The app SHALL ship 14 lessons, ordered from HTML semantics through names, descriptions, hiding, states, live regions and focus to four ARIA widgets.

#### Scenario: Lesson inventory

- **WHEN** the learner views the lesson list
- **THEN** it shows exactly these lessons in this order: 1 Semantics first (native elements vs `div` soup, the first rule of ARIA); 2 Landmarks and headings; 3 Accessible names (`<label>`, `alt`, text content); 4 `aria-label` vs `aria-labelledby`; 5 `aria-describedby`, `aria-invalid` and form errors; 6 Hiding content (`aria-hidden`, `hidden`, visually-hidden CSS); 7 States: `aria-expanded` (disclosure); 8 States: `aria-pressed`, `aria-checked`, `role="switch"`; 9 Live regions; 10 Focus: `tabindex`, focus order, skip link; 11 Tabs; 12 Modal dialog; 13 Combobox with listbox; 14 Menu button

### Requirement: Lesson structure

Each lesson SHALL have a short theory section followed by at least one fix-it exercise. Each exercise SHALL start from broken starter code and come with a reference solution and its checks.

#### Scenario: Opening a basics lesson

- **WHEN** the learner opens lesson 4
- **THEN** they see the theory on `aria-label` and `aria-labelledby`, then an exercise whose starter code fails at least one check

### Requirement: Two-part widget lessons

Lessons 11 to 14 SHALL each have two exercises. In part 1 the keyboard and focus JavaScript is provided and the learner fixes the ARIA markup. In part 2 the markup is correct and the learner writes the keyboard and focus behaviour.

#### Scenario: Tabs part 1

- **WHEN** the learner opens part 1 of the tabs lesson
- **THEN** the starter includes working keyboard JavaScript and markup with missing or wrong ARIA roles, states or relationships

#### Scenario: Tabs part 2

- **WHEN** the learner opens part 2 of the tabs lesson
- **THEN** the starter has correct ARIA markup and the keyboard behaviour (arrow keys, Home, End, roving `tabindex`) is missing

### Requirement: Sources

Each lesson SHALL link the sources it is based on: the matching WAI-ARIA Authoring Practices pattern where one exists, and MDN reference pages for the elements and attributes it teaches.

#### Scenario: Widget lesson sources

- **WHEN** the learner reads the theory of the modal dialog lesson
- **THEN** it links the WAI-ARIA Authoring Practices dialog (modal) pattern and the relevant MDN pages

### Requirement: Real screen reader caveats

Where real screen readers are known to behave differently from the simulated output, the lesson SHALL say so in its theory.

#### Scenario: Live region caveat

- **WHEN** the learner reads the live regions lesson
- **THEN** it notes how real screen readers can differ from the simulated output (for example, a live region inserted into the page together with its message is often not announced)
