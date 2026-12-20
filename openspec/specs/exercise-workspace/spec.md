# exercise-workspace Specification

## Purpose

The exercise workspace is where the learner fixes code: it shows the lesson theory, an editor, a live preview, what a screen reader would announce, the accessibility tree, and the check results with help when stuck.

## Requirements

### Requirement: Workspace panels

An exercise SHALL show, next to each other on a wide screen, the code editor, the live preview, the screen-reader panel, the accessibility tree panel and the checklist. The lesson theory SHALL be shown above or beside them.

#### Scenario: Opening an exercise

- **WHEN** the learner opens an exercise on a 1440 px wide window
- **THEN** editor, preview, screen-reader panel, accessibility tree and checklist are all visible without switching views

### Requirement: Theory slides

The theory panel SHALL show one slide at a time with previous and next controls, the position ("2 of 4"), and keyboard shortcuts that do not fire while focus is in the editor. Moving to another slide SHALL move focus to the slide heading.

#### Scenario: Paging the theory

- **GIVEN** the theory has 3 slides and slide 1 is shown
- **WHEN** the learner activates "Next"
- **THEN** slide 2 is shown, the position reads "2 of 3" and focus is on the slide's heading

#### Scenario: Slide without a heading

- **GIVEN** slide 2 has no heading
- **WHEN** the learner moves to slide 2
- **THEN** focus moves to the slide container, named "Slide 2 of 3"

### Requirement: Editor

The editor SHALL show the exercise code with HTML syntax highlighting, plus a JavaScript tab when the exercise has JavaScript. It SHALL show the exercise's task as a read-only block labelled "Task" above the code that is not part of the learner's code. It SHALL be fully usable with the keyboard, including a documented way to move focus out of the editor without inserting a tab character, and its focus indicator SHALL be fully visible.

#### Scenario: Leaving the editor by keyboard

- **GIVEN** focus is in the editor
- **WHEN** the learner presses the documented key combination (Escape, then Tab)
- **THEN** focus moves to the next control after the editor

#### Scenario: Task header is not code

- **GIVEN** an exercise whose task says "Make it a proper tab widget"
- **WHEN** the learner opens it
- **THEN** the task appears as a read-only "Task" block above line 1, is read by screen readers as the editor's description, and is not included in the code, the solution diff or the checks
### Requirement: Live update

After the learner stops typing for about 400 ms, the preview, screen-reader panel, accessibility tree and checklist SHALL update to reflect the current code.

#### Scenario: Fixing a button

- **GIVEN** the starter of lesson 1 contains a `div` used as a button
- **WHEN** the learner replaces it with a `<button>` and pauses typing
- **THEN** within about one second the screen-reader panel announces it as a button and the matching check passes

#### Scenario: Learner code throws

- **WHEN** the learner's JavaScript throws an error
- **THEN** the error message is shown next to the preview and the rest of the workspace keeps working

### Requirement: Isolated preview

The learner's code SHALL run isolated from the app, so their HTML, CSS and JavaScript cannot change or break the app's own interface.

#### Scenario: Global styles in learner code

- **WHEN** the learner's code contains `<style>body { display: none }</style>`
- **THEN** only the preview is affected; the app interface stays visible

### Requirement: Screen-reader read-through

The screen-reader panel SHALL by default show the full transcript of what a screen reader would announce when reading the preview from top to bottom.

#### Scenario: Reading a labelled input

- **GIVEN** the preview contains `<label for="e">Email</label><input id="e">`
- **THEN** the transcript contains the phrase announcing a textbox named "Email"

### Requirement: Screen-reader step mode

The screen-reader panel SHALL offer a step mode in which the guide follows focus in the preview: the learner clicks or tabs into the preview and operates it with real keys, which reach the page unchanged, and every focus change is announced in the guide and the focused item is visibly marked in the preview. Next item and Previous item controls SHALL move through non-focusable content as a screen reader's reading cursor does. Each announcement SHALL be shown in the guide.

#### Scenario: Stepping into a disclosure

- **GIVEN** step mode is on and focus is on a button in the preview with `aria-expanded="false"`
- **WHEN** the learner presses Enter on their keyboard
- **THEN** the guide shows the announcement for the button now being expanded, and the preview shows the opened content

#### Scenario: Restarting after an edit

- **GIVEN** step mode is on
- **WHEN** the code changes
- **THEN** step mode restarts from the top of the updated preview

#### Scenario: Focus stays in the preview

- **GIVEN** step mode is on and focus is inside the preview
- **WHEN** the learner presses Tab three times
- **THEN** focus moves through the preview's focusable elements, stays inside the preview, and the guide announces each one

#### Scenario: Reading non-focusable text

- **GIVEN** step mode is on and the preview starts with a heading and a paragraph
- **WHEN** the learner activates Next item
- **THEN** the guide announces the heading, then the paragraph on the next activation, and marks each in the preview
### Requirement: Accessibility tree panel

The accessibility tree panel SHALL list the preview's accessible elements with their role, accessible name, accessible description and ARIA states (such as expanded, pressed, checked, selected, disabled, invalid).

#### Scenario: Element with a description

- **GIVEN** an input labelled "Password" with `aria-describedby` pointing to "At least 12 characters"
- **THEN** the tree shows role textbox, name "Password" and description "At least 12 characters"

### Requirement: Checklist

The checklist SHALL list every check of the exercise with its status, passed or failed, shown as text and icon, not by colour alone. When the last check passes, the workspace SHALL say that the exercise is complete.

#### Scenario: All checks pass

- **WHEN** the learner's code passes every check
- **THEN** each check shows as passed and a completion message is announced in a polite live region

### Requirement: Hints

Each failing check SHALL offer a short hint, shown only when the learner asks for it.

#### Scenario: Asking for a hint

- **GIVEN** the check "The close button has an accessible name" fails
- **WHEN** the learner activates its hint control
- **THEN** a hint is shown, for example suggesting `aria-label` for an icon-only button

### Requirement: Solution reveal

The workspace SHALL offer a "Show solution" action that, after a confirmation, shows the reference solution as a diff against the learner's current code. Showing the solution SHALL NOT change the learner's code.

#### Scenario: Revealing the solution

- **WHEN** the learner chooses "Show solution" and confirms
- **THEN** a diff between their code and the solution is shown, and the editor content is unchanged

#### Scenario: Cancelling the reveal

- **WHEN** the learner chooses "Show solution" and cancels the confirmation
- **THEN** no solution is shown

### Requirement: Reset exercise

The workspace SHALL offer a "Reset" action that, after a confirmation, replaces the learner's code with the starter code.

#### Scenario: Resetting

- **GIVEN** the learner has edited the code
- **WHEN** they choose "Reset" and confirm
- **THEN** the editor shows the starter code and the panels update to match

### Requirement: Resizable panes

Every boundary between workspace columns and between stacked panes SHALL be a splitter the learner can drag with a pointer or move with the arrow keys (Home and End jump to the limits). A splitter SHALL show a handle that is highlighted while hovered, focused or dragged, expose its position to assistive technology, keep each pane above a minimum size, and the sizes SHALL be remembered between sessions.

#### Scenario: Making the preview bigger

- **WHEN** the learner drags the splitter between editor and preview to the left
- **THEN** the preview widens, the editor narrows (not below its minimum), and the handle stays highlighted until the pointer is released

#### Scenario: Resizing by keyboard

- **GIVEN** focus is on the splitter between editor and preview
- **WHEN** the learner presses ArrowLeft five times
- **THEN** the preview widens in steps and the splitter's announced value changes accordingly

#### Scenario: Sizes are remembered

- **GIVEN** the learner resized the panes
- **WHEN** they reload the app
- **THEN** the panes have the same sizes
