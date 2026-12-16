/**
 * App entry to the content: eagerly loads every course, lesson and checks module
 * that Vite finds under `content/` and joins them.
 */
import type { LessonChecks } from '../engine/contract'
import { buildCatalog } from './catalog'
import type { Course, ParsedCourse, ParsedLesson } from './types'

const courseModules = import.meta.glob<ParsedCourse>('/content/*/course.md', {
  eager: true,
  import: 'default',
})
const lessonModules = import.meta.glob<ParsedLesson>('/content/*/*/lesson.md', {
  eager: true,
  import: 'default',
})
const checksModules = import.meta.glob<LessonChecks>('/content/*/*/checks.ts', {
  eager: true,
  import: 'default',
})

/**
 * All courses sorted by `order`, each with its lessons sorted by `order`.
 * @throws CatalogError when the content breaks a cross-file rule
 */
export function loadCourses(): Course[] {
  return buildCatalog({
    courses: courseModules,
    lessons: lessonModules,
    checks: checksModules,
  })
}
