/**
 * Creates a new lesson folder from `scripts/template/`. Node only (used by the
 * `new-lesson` CLI and tests). Imports are relative so `tsx` runs it without aliases.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import { ID_PATTERN } from '../src/content/parse'

/** Thrown when the lesson cannot be created; nothing has been written. */
export class ScaffoldError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ScaffoldError'
  }
}

export interface ScaffoldOptions {
  /** The `content/` folder. */
  contentRoot: string
  /** Course folder name, e.g. `aria-basics`. */
  course: string
  /** Lesson folder name, e.g. `15-tree-view`. */
  slug: string
  /** Where `lesson.md` and `checks.ts` templates live; defaults to `scripts/template/`. */
  templateDir?: string
}

export interface ScaffoldResult {
  /** The created lesson folder. */
  dir: string
  /** Lesson id (slug without a leading number). */
  id: string
  order: number
}

const DEFAULT_TEMPLATE_DIR = fileURLToPath(new URL('./template', import.meta.url))

/** Highest `order` among the course's lessons, 0 when there are none. */
function highestOrder(courseDir: string): number {
  let highest = 0
  for (const entry of readdirSync(courseDir, { withFileTypes: true })) {
    const file = join(courseDir, entry.name, 'lesson.md')
    if (!entry.isDirectory() || !existsSync(file)) continue
    const order: unknown = matter(readFileSync(file, 'utf8')).data.order
    if (typeof order === 'number' && order > highest) highest = order
  }
  return highest
}

/**
 * Create `content/<course>/<slug>/{lesson.md,checks.ts}` from the template, with
 * `id`, `title` and `order` filled in (order = highest sibling + 1).
 * @throws ScaffoldError for a bad slug, an unknown course or an existing lesson
 */
export function scaffoldLesson(options: ScaffoldOptions): ScaffoldResult {
  const { contentRoot, course, slug, templateDir = DEFAULT_TEMPLATE_DIR } = options
  if (!ID_PATTERN.test(course)) throw new ScaffoldError(`invalid course "${course}"`)
  if (!ID_PATTERN.test(slug)) {
    throw new ScaffoldError(`invalid slug "${slug}": use lowercase letters, digits and dashes`)
  }
  const courseDir = join(contentRoot, course)
  if (!existsSync(join(courseDir, 'course.md'))) {
    throw new ScaffoldError(`unknown course "${course}": no ${join(courseDir, 'course.md')}`)
  }
  const id = slug.replace(/^\d+-/, '')
  if (!ID_PATTERN.test(id)) throw new ScaffoldError(`slug "${slug}" has no id after its number`)

  const dir = join(courseDir, slug)
  const order = highestOrder(courseDir) + 1
  const title = id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, ' ')
  const lesson = readFileSync(join(templateDir, 'lesson.md'), 'utf8')
    .replace(/^id: new-lesson$/m, `id: ${JSON.stringify(id)}`)
    .replace(/^title: New lesson$/m, `title: ${JSON.stringify(title)}`)
    .replace(/^order: 0$/m, `order: ${order}`)
  const checks = readFileSync(join(templateDir, 'checks.ts'), 'utf8')

  try {
    mkdirSync(dir)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
      throw new ScaffoldError(`lesson already exists: ${dir}`)
    }
    throw error
  }
  try {
    writeFileSync(join(dir, 'lesson.md'), lesson, { flag: 'wx' })
    writeFileSync(join(dir, 'checks.ts'), checks, { flag: 'wx' })
  } catch (error) {
    rmSync(dir, { recursive: true, force: true })
    throw error
  }
  return { dir, id, order }
}
