# Spec Delta

## MODIFIED Requirements

### Requirement: Courses

Lessons SHALL belong to a course. A course is a folder with a `course.md` (title, order, short description, optional `panels`) and one folder per lesson. `panels` lists the workspace panels the course uses, from: `preview`, `speech`, `tree`, `inspect`, `checks`. Without `panels`, a course uses `preview`, `speech`, `tree`, `checks`. The first 14 lessons form the course "ARIA basics".

#### Scenario: Adding a second course

- **WHEN** an author adds a new course folder with a `course.md` and one valid lesson
- **THEN** the app lists the new course with its lesson after the existing ones, with no app code changes

#### Scenario: Course chooses its panels

- **GIVEN** a `course.md` with `panels: [preview, inspect, checks]`
- **WHEN** the learner opens a lesson of that course
- **THEN** the workspace shows the editor, preview, Inspect panel and checklist, and no screen-reader or accessibility tree panel

### Requirement: Single-file lessons

A lesson SHALL be one `lesson.md` with frontmatter (id, title, order, sources, optional `panels`), theory, and one or more exercises. A lesson's `panels` replaces its course's list for that lesson. Each exercise SHALL be a `## Exercise:` section holding its intro text and fenced code blocks tagged `starter` and `solution` (HTML, optionally JS). Checks SHALL live in a `checks.ts` next to it, keyed by exercise.

#### Scenario: Two-part widget lesson in one file

- **GIVEN** a `lesson.md` with two `## Exercise:` sections, each with `html starter`, `html solution`, `js starter` and `js solution` blocks
- **THEN** the app shows a lesson with two exercises, each with HTML and JS tabs

#### Scenario: Lesson adds the screen reader

- **GIVEN** a course with `panels: [preview, inspect, checks]` and a lesson with `panels: [preview, speech, inspect, checks]`
- **WHEN** the learner opens that lesson
- **THEN** the workspace also shows the screen-reader panel for that lesson only

## ADDED Requirements

### Requirement: Panel names are validated

An unknown panel name, a duplicate panel, or a `panels` list without `preview` or without `checks` SHALL fail content validation with a message naming the file and the problem.

#### Scenario: Typo in a panel name

- **WHEN** a `course.md` lists `panels: [preview, inspekt, checks]`
- **THEN** `pnpm build` and `pnpm test` fail and name the file and the unknown panel "inspekt"
