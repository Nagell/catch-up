/**
 * Shapes of parsed course content. The Vite content plugin produces these from
 * `content/<course>/course.md` and `content/<course>/<lesson>/lesson.md`.
 */
import type { Check } from '../engine/contract'

/** A link to the material a lesson is based on (APG pattern, MDN page...). */
export interface Source {
  title: string
  url: string
}

/** Code for one exercise state (starter or solution). `js` is empty when unused. */
export interface ExerciseCode {
  html: string
  js: string
}

export interface ParsedExercise {
  /** Slug of the exercise title, unique within its lesson. */
  id: string
  title: string
  /** Intro text shown above the editor, rendered to HTML. */
  introHtml: string
  starter: ExerciseCode
  solution: ExerciseCode
  /** Short hash of the starter, used to detect saved edits made against an older starter. */
  starterHash: string
}

export interface ParsedLesson {
  id: string
  title: string
  order: number
  /** Optional group heading in the lesson list (frontmatter `section`). */
  section?: string
  sources: Source[]
  /** Theory split into slides on `---` lines, each rendered to HTML. */
  slides: string[]
  exercises: ParsedExercise[]
}

export interface ParsedCourse {
  id: string
  title: string
  order: number
  descriptionHtml: string
}

/** An exercise together with its checks, as the app uses it. */
export interface Exercise extends ParsedExercise {
  checks: Check[]
}

export interface Lesson extends Omit<ParsedLesson, 'exercises'> {
  courseId: string
  exercises: Exercise[]
}

export interface Course extends ParsedCourse {
  /** Sorted by `order`. */
  lessons: Lesson[]
}
