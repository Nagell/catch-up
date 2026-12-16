import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { CatalogInput } from '@/content/catalog'
import { parseCourse, parseLesson } from '@/content/parse'
import type { LessonChecks } from '@/engine/contract'

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(path)
    else yield path
  }
}

/**
 * Read a content tree (`<course>/course.md`, `<course>/<lesson>/lesson.md|checks.ts`)
 * from disk the way the app's globs see it: keys are `/`-prefixed paths relative to `root`.
 * A missing root gives an empty input.
 */
export async function loadContentDir(root: string): Promise<CatalogInput> {
  const input: CatalogInput = { courses: {}, lessons: {}, checks: {} }
  if (!existsSync(root)) return input
  for (const file of walk(root)) {
    const key = `/${relative(root, file).split('\\').join('/')}`
    if (key.endsWith('/course.md')) {
      input.courses[key] = parseCourse(readFileSync(file, 'utf8'), key)
    } else if (key.endsWith('/lesson.md')) {
      input.lessons[key] = parseLesson(readFileSync(file, 'utf8'), key)
    } else if (key.endsWith('/checks.ts')) {
      const module = (await import(/* @vite-ignore */ pathToFileURL(file).href)) as {
        default: LessonChecks
      }
      input.checks[key] = module.default
    }
  }
  return input
}
