/**
 * Cross-file content rules. Pure and Node-safe: the app feeds it the
 * `import.meta.glob` results, tests feed it fixtures. Single-file rules live in parse.ts.
 */
import type { LessonChecks } from '../engine/contract'
import type { Course, Exercise, Lesson, ParsedCourse, ParsedLesson } from './types'

/** Everything the catalog is built from, keyed by file path (e.g. `/content/basics/01-x/lesson.md`). */
export interface CatalogInput {
  courses: Record<string, ParsedCourse>
  lessons: Record<string, ParsedLesson>
  /** Default exports of the `checks.ts` files. */
  checks: Record<string, LessonChecks>
}

/** Thrown by buildCatalog; `problems` has one entry per problem, each naming its file. */
export class CatalogError extends Error {
  readonly problems: string[]

  constructor(problems: string[]) {
    super(problems.join('\n'))
    this.name = 'CatalogError'
    this.problems = problems
  }
}

function dirname(path: string): string {
  return path.slice(0, Math.max(0, path.lastIndexOf('/')))
}

/** Record `value` under `key`; report a problem when `key` was already taken. */
function claim(
  taken: Map<string | number, string>,
  key: string | number,
  path: string,
  what: string,
  problems: string[],
): void {
  const other = taken.get(key)
  if (other === undefined) taken.set(key, path)
  else problems.push(`${path}: duplicate ${what} ${JSON.stringify(key)}, also used in ${other}`)
}

/**
 * Join courses, lessons and checks, check every cross-file rule and sort by `order`.
 * @throws CatalogError listing all problems found
 */
export function buildCatalog(input: CatalogInput): Course[] {
  const problems: string[] = []

  const courseIds = new Map<string | number, string>()
  const courseOrders = new Map<string | number, string>()
  const courseByDir = new Map<string, { course: ParsedCourse; lessons: Lesson[] }>()
  for (const [path, course] of Object.entries(input.courses)) {
    claim(courseIds, course.id, path, 'course id', problems)
    claim(courseOrders, course.order, path, 'course order', problems)
    courseByDir.set(dirname(path), { course, lessons: [] })
  }

  const lessonIds = new Map<string | number, string>()
  const lessonOrders = new Map<string | number, string>()
  for (const [path, parsed] of Object.entries(input.lessons)) {
    const lessonDir = dirname(path)
    const parent = courseByDir.get(dirname(lessonDir))
    if (!parent) {
      problems.push(`${path}: no course.md in ${dirname(lessonDir)}/`)
      continue
    }
    claim(lessonIds, `${parent.course.id}/${parsed.id}`, path, 'lesson id', problems)
    claim(lessonOrders, `${parent.course.id}#${parsed.order}`, path, 'lesson order', problems)

    const checksPath = `${lessonDir}/checks.ts`
    const lessonChecks = input.checks[checksPath]
    if (!lessonChecks) {
      problems.push(`${path}: no checks.ts next to it (expected ${checksPath})`)
      continue
    }

    const exerciseIds = new Set(parsed.exercises.map((exercise) => exercise.id))
    for (const key of Object.keys(lessonChecks)) {
      if (!exerciseIds.has(key)) {
        problems.push(
          `${checksPath}: key "${key}" matches no exercise (exercises: ${[...exerciseIds].join(', ')})`,
        )
      }
    }
    const exercises = parsed.exercises.map((exercise): Exercise => {
      const checks = lessonChecks[exercise.id] ?? []
      if (checks.length === 0) {
        problems.push(`${checksPath}: exercise "${exercise.id}" has no checks`)
      }
      const checkIds = new Map<string | number, string>()
      for (const check of checks) {
        claim(checkIds, check.id, `${checksPath} (exercise "${exercise.id}")`, 'check id', problems)
      }
      return { ...exercise, checks }
    })
    parent.lessons.push({ ...parsed, courseId: parent.course.id, exercises })
  }

  for (const path of Object.keys(input.checks)) {
    if (!(`${dirname(path)}/lesson.md` in input.lessons)) {
      problems.push(`${path}: no lesson.md next to it`)
    }
  }

  if (problems.length > 0) throw new CatalogError(problems)

  return [...courseByDir.values()]
    .map(({ course, lessons }) => ({
      ...course,
      lessons: lessons.sort((a, b) => a.order - b.order),
    }))
    .sort((a, b) => a.order - b.order)
}
