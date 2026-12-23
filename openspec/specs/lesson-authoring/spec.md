# lesson-authoring Specification

## Purpose

Lesson authoring defines how new courses and lessons are added: Markdown files in a content folder, Slidev-style, picked up by the app and the test suite without any app code changes.

## Requirements

### Requirement: Courses

Lessons SHALL belong to a course. A course is a folder with a `course.md` (title, order, short description) and one folder per lesson. The first 14 lessons form the course "ARIA basics".

#### Scenario: Adding a second course

- **WHEN** an author adds a new course folder with a `course.md` and one valid lesson
- **THEN** the app lists the new course with its lesson after the existing ones, with no app code changes

### Requirement: Single-file lessons

A lesson SHALL be one `lesson.md` with frontmatter (id, title, order, sources), theory, and one or more exercises. Each exercise SHALL be a `## Exercise:` section holding its intro text and fenced code blocks tagged `starter` and `solution` (HTML, optionally JS). Checks SHALL live in a `checks.ts` next to it, keyed by exercise.

#### Scenario: Two-part widget lesson in one file

- **GIVEN** a `lesson.md` with two `## Exercise:` sections, each with `html starter`, `html solution`, `js starter` and `js solution` blocks
- **THEN** the app shows a lesson with two exercises, each with HTML and JS tabs

### Requirement: Theory as slides

The theory of a lesson SHALL be split into slides by lines containing only `---`. A lesson without separators has one slide.

#### Scenario: Three slides

- **GIVEN** a lesson whose theory has two `---` separators
- **THEN** the theory panel shows three slides

### Requirement: Content validation

Invalid content SHALL fail with a message naming the file and the problem. Problems within one file (frontmatter, ids, exercise blocks, headings) and a missing `checks.ts` SHALL fail `pnpm build`. Every problem, including cross-file ones (duplicate ids or order, `checks.ts` keys not matching the exercises), SHALL fail `pnpm test`. Ids SHALL match `^[a-z0-9][a-z0-9-]*$`.

#### Scenario: Missing solution

- **WHEN** an exercise in `lesson.md` has a starter block but no solution block
- **THEN** `pnpm build` and `pnpm test` fail and name the lesson file and exercise

#### Scenario: Checks key matches no exercise

- **WHEN** `checks.ts` has a key `fix-the-buton` but the lesson's exercise id is `fix-the-button`
- **THEN** `pnpm test` fails, naming the checks file, the unknown key and the exercise without checks

#### Scenario: Exercise title without letters or digits

- **WHEN** an exercise heading is `## Exercise: !!!`
- **THEN** validation fails because the exercise id would be empty

### Requirement: Automatic verification of new lessons

The lesson verification tests SHALL discover every lesson in every course, so a new lesson is verified (starter fails, solution passes) without editing any test.

#### Scenario: New lesson is tested

- **WHEN** an author adds a lesson and runs `pnpm test`
- **THEN** the new lesson's exercises are included in the verification run

### Requirement: Lesson scaffold

A command `pnpm new-lesson <course> <slug>` SHALL create a lesson folder with a template `lesson.md` and `checks.ts` that passes content validation, and SHALL refuse to overwrite an existing lesson.

#### Scenario: Scaffolding a lesson

- **WHEN** the author runs `pnpm new-lesson aria-basics 15-tree-view`
- **THEN** `content/aria-basics/15-tree-view/lesson.md` and `checks.ts` exist with placeholder theory, one exercise and one check

#### Scenario: Invalid slug or unknown course

- **WHEN** the author runs the command with slug `../x`, or a course folder that has no `course.md`
- **THEN** it exits with an error and creates nothing

#### Scenario: Template stays valid

- **WHEN** `pnpm test` runs
- **THEN** the scaffold template is verified like any lesson (starter fails, solution passes)

#### Scenario: Lesson already exists

- **WHEN** the author runs the command for an existing lesson folder
- **THEN** it exits with an error and changes nothing
