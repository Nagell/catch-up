# lesson-checks Specification

## Purpose

Lesson checks decide whether the learner's code is correct by testing its accessible result (roles, names, states, spoken output, automated audit results and keyboard behaviour) and guarantee that every lesson's starter fails and its solution passes.

## Requirements

### Requirement: Behaviour-based checks

Checks SHALL evaluate the accessible result of the code (accessibility tree, spoken output, automated audit results, focus and keyboard behaviour), not its exact text. Any markup with the required accessible result SHALL pass.

#### Scenario: Alternative correct solutions

- **GIVEN** a check requires a button named "Save"
- **WHEN** the learner writes `<button>Save</button>`, or `<button aria-label="Save"><svg aria-hidden="true">...</svg></button>`
- **THEN** the check passes for both

### Requirement: Accessibility tree checks

A check SHALL be able to require that an element with a given role exists, optionally with a given accessible name, description or state, and that a given role or name does not exist.

#### Scenario: Missing name

- **GIVEN** a check requires a textbox named "Email"
- **WHEN** the preview has an input with only a placeholder "Email" and no label
- **THEN** the check fails

### Requirement: Spoken output checks

A check SHALL be able to require that the simulated screen-reader output contains, or does not contain, a given phrase or pattern.

#### Scenario: Hidden decorative icon

- **GIVEN** a check requires that the spoken output does not mention "star icon"
- **WHEN** the decorative icon has `aria-hidden="true"`
- **THEN** the check passes

### Requirement: Automated audit checks

A check SHALL be able to require that an automated accessibility audit of the preview reports no violations, optionally limited to listed rules. A failing audit check SHALL show the violated rules.

#### Scenario: Duplicate id

- **GIVEN** an audit check over the whole preview
- **WHEN** the learner's code has two elements with the same id referenced by `aria-labelledby`
- **THEN** the check fails and names the violated rule

### Requirement: Keyboard checks

A check SHALL be able to simulate a sequence of key presses on the preview and then require which element has focus, or require a state, tree or spoken-output condition afterwards. Each keyboard check SHALL start from a freshly rendered preview.

#### Scenario: Arrow key moves between tabs

- **GIVEN** a check focuses the first tab and presses ArrowRight
- **WHEN** the learner's tabs implement roving `tabindex`
- **THEN** focus is on the second tab, which is selected, and the check passes

#### Scenario: Escape closes the dialog

- **GIVEN** a check opens the modal dialog and presses Escape
- **WHEN** the learner's code closes the dialog on Escape and returns focus to the opening button
- **THEN** the check passes

### Requirement: Native-first hints

When a check passes because of an ARIA role on an element that has a native HTML equivalent (such as `role="button"` on a `div`), the checklist SHALL show a non-failing tip that the native element is simpler.

#### Scenario: div with role button

- **WHEN** the learner fixes lesson 1 with `<div role="button" tabindex="0">` and key handling
- **THEN** the checks pass and a tip suggests using `<button>`

### Requirement: Check robustness

A check that cannot run (for example because the learner's JavaScript throws or the preview does not finish rendering within a few seconds) SHALL show as failed with a message saying why, and SHALL NOT stop the other checks.

#### Scenario: Learner code throws during a keyboard check

- **WHEN** the learner's keydown handler throws an error
- **THEN** that check shows as failed with the error message, and the other checks still run

### Requirement: Safe mode

Because the preview shares the app's browser thread, a synchronous infinite loop in learner code can freeze the tab. The app SHALL offer a safe mode, opened with a `?safe` URL parameter, that loads saved code without running learner JavaScript, so the learner can fix it. The part 2 theory SHALL mention safe mode.

#### Scenario: Recovering from a saved infinite loop

- **GIVEN** the saved code of an exercise contains `while (true) {}`
- **WHEN** the learner opens the app with `?safe`
- **THEN** the editor shows the saved code, learner JavaScript does not run, and a notice explains how to leave safe mode

### Requirement: Verified lessons

For every exercise, an automated test SHALL confirm that the starter code fails at least one check and that the reference solution passes all checks, in a real browser engine.

#### Scenario: Broken solution

- **WHEN** a lesson's reference solution is changed so one check fails
- **THEN** the test suite fails and names the exercise and the check

#### Scenario: Starter that already passes

- **WHEN** a lesson's starter passes all its checks
- **THEN** the test suite fails and names the exercise
