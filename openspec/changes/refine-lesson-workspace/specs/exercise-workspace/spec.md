# Spec Delta

## MODIFIED Requirements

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

### Requirement: Editor

The editor SHALL show the exercise code with HTML syntax highlighting, plus a JavaScript tab when the exercise has JavaScript. It SHALL show the exercise's task as a read-only, comment-styled header above the code that is not part of the learner's code. It SHALL be fully usable with the keyboard, including a documented way to move focus out of the editor without inserting a tab character, and its focus indicator SHALL be fully visible.

#### Scenario: Leaving the editor by keyboard

- **GIVEN** focus is in the editor
- **WHEN** the learner presses the documented key combination (Escape, then Tab)
- **THEN** focus moves to the next control after the editor

#### Scenario: Task header is not code

- **GIVEN** an exercise whose task says "Make it a proper tab widget"
- **WHEN** the learner opens it
- **THEN** the task appears as a comment-styled header above line 1, is read by screen readers as the editor's description, and is not included in the code, the solution diff or the checks

## ADDED Requirements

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
