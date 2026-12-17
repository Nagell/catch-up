# lesson-catalog Specification

## Purpose

The lesson catalog lists every course and its lessons in suggested order, lets the learner open any of them, and remembers each lesson's progress and the learner's edits between sessions.

## Requirements

### Requirement: Lesson list in suggested order

The app SHALL show the courses in their order and, under each course, its lessons in suggested order with each lesson's number and title. The number is the lesson's position in the sorted list; frontmatter `order` only sorts.

#### Scenario: Opening the app

- **WHEN** the learner opens the app
- **THEN** the list shows the course "ARIA basics" with its 14 lessons in suggested order, numbered 1 to 14

### Requirement: Free navigation

The learner SHALL be able to open any lesson at any time, regardless of which lessons are done.

#### Scenario: Skipping ahead

- **GIVEN** no lesson is done
- **WHEN** the learner selects lesson 12 in the list
- **THEN** lesson 12 opens

#### Scenario: Lesson link survives a reload

- **GIVEN** lesson 7 is open
- **WHEN** the learner reloads the page
- **THEN** lesson 7 is open again

### Requirement: Done marks

The list SHALL mark an exercise done once all its checks have passed at least once, and mark a lesson done when all its exercises are done. A done mark SHALL stay set if the learner later edits the code so that checks fail.

#### Scenario: Finishing a single-part lesson

- **WHEN** all checks of lesson 3 pass
- **THEN** lesson 3 shows as done in the list, as text and not by colour alone

#### Scenario: Two-part widget lesson

- **GIVEN** only part 1 of the tabs lesson is done
- **THEN** the tabs lesson shows as partly done (1 of 2)

#### Scenario: Breaking a solved lesson

- **GIVEN** lesson 3 is done
- **WHEN** the learner edits the code so a check fails
- **THEN** lesson 3 still shows as done

### Requirement: Saved edits and progress

The app SHALL save the learner's code for each exercise and the done marks in the browser, and restore them when the app is opened again.

#### Scenario: Coming back later

- **GIVEN** the learner edited the code of lesson 5 and closed the tab
- **WHEN** they open lesson 5 again
- **THEN** the editor shows their edited code, not the starter

### Requirement: Remembered position

The app SHALL remember, per lesson, which theory slide and which exercise the learner was on, and the last lesson opened, and restore them when the learner returns.

#### Scenario: Returning to the app

- **GIVEN** the learner left lesson 12 on theory slide 3 of 4, with part 2 selected
- **WHEN** they open the app again without a lesson in the URL
- **THEN** lesson 12 opens on theory slide 3 with part 2 selected

#### Scenario: Saved position no longer exists

- **GIVEN** the saved position points to a lesson, exercise or slide that no longer exists
- **WHEN** the app opens
- **THEN** it falls back to the first lesson, first exercise or nearest valid slide, and keeps the other saved data

#### Scenario: Corrupt saved data

- **GIVEN** the saved data cannot be read
- **WHEN** the app opens
- **THEN** it starts with empty progress, keeps the unreadable value under a backup key, and does not crash

### Requirement: Stale saved edits

When an exercise's starter code has changed since the learner's edits were saved, the app SHALL keep the saved edits, show a notice that the lesson was updated, and offer to reset to the new starter.

#### Scenario: Lesson updated after saving

- **GIVEN** saved edits exist for an exercise whose starter has since changed
- **WHEN** the learner opens that exercise
- **THEN** their saved code is shown with a notice that the lesson changed and a reset action
