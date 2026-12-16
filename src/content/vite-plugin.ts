/**
 * Vite plugin that turns `content/<course>/course.md` and
 * `content/<course>/<lesson>/lesson.md` into JS modules exporting the parsed
 * data. Invalid content is reported with `this.error`, which fails `vite build`
 * and shows the error overlay in dev, naming the file.
 */
import { existsSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import type { Plugin } from 'vite'
import { ContentError, parseCourse, parseLesson } from './parse.ts'

/** Vite plugin for `lesson.md` and `course.md` files. */
export function contentPlugin(): Plugin {
  let root = process.cwd()
  return {
    name: 'a11y-training-content',
    enforce: 'pre',
    configResolved(config) {
      root = config.root
    },
    transform(source, id) {
      const path = id.split('?')[0]!
      const isLesson = path.endsWith('/lesson.md')
      if (!isLesson && !path.endsWith('/course.md')) return null
      const file = relative(root, path)
      try {
        if (isLesson) {
          const parsed = parseLesson(source, file)
          if (!existsSync(join(dirname(path), 'checks.ts'))) {
            throw new ContentError(file, 'no checks.ts next to it')
          }
          return { code: `export default ${JSON.stringify(parsed)}`, map: null }
        }
        return { code: `export default ${JSON.stringify(parseCourse(source, file))}`, map: null }
      } catch (error) {
        if (error instanceof ContentError) this.error(error.message)
        throw error
      }
    },
  }
}
