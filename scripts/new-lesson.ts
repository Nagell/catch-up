/** CLI: `pnpm new-lesson <course> <slug>`, e.g. `pnpm new-lesson aria-basics 15-tree-view`. */
import { fileURLToPath } from 'node:url'
import { ScaffoldError, scaffoldLesson } from './scaffold'

const [course, slug, ...extra] = process.argv.slice(2)
if (!course || !slug || extra.length > 0) {
  console.error(
    'Usage: pnpm new-lesson <course> <slug>   e.g. pnpm new-lesson aria-basics 15-tree-view',
  )
  process.exit(1)
}

try {
  const { dir, order } = scaffoldLesson({
    contentRoot: fileURLToPath(new URL('../content', import.meta.url)),
    course,
    slug,
  })
  console.log(`Created ${dir} (order ${order}): lesson.md, checks.ts`)
} catch (error) {
  if (!(error instanceof ScaffoldError)) throw error
  console.error(`new-lesson: ${error.message}`)
  process.exit(1)
}
