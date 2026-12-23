/**
 * Every exercise of every lesson (discovered, not listed): the starter fails at
 * least one check and the reference solution passes all of them.
 */
import { describe, expect, it } from 'vitest'
import type { LessonChecks } from '@/engine/contract'
import { verifyExercise } from '@/engine/verify'
import type { ParsedLesson } from '@/content/types'

const lessonModules = {
  ...import.meta.glob<ParsedLesson>('/content/*/*/lesson.md', { import: 'default' }),
  ...import.meta.glob<ParsedLesson>('/scripts/template/lesson.md', { import: 'default' }),
}
const checksModules = {
  ...import.meta.glob<LessonChecks>('/content/*/*/checks.ts', { import: 'default' }),
  ...import.meta.glob<LessonChecks>('/scripts/template/checks.ts', { import: 'default' }),
}

// Registering one `it` per exercise needs the exercise list, so parse lessons
// at collection time (cheap: parsing only, no rendering).
for (const [lessonPath, loadLesson] of Object.entries(lessonModules)) {
  const dir = lessonPath.slice(0, lessonPath.lastIndexOf('/'))
  const name = dir.startsWith('/content/') ? dir.slice('/content/'.length) : dir.slice(1)
  const loaded = await loadLesson().then(
    (lesson) => ({ lesson }),
    (error: unknown) => ({ error }),
  )

  describe(`lesson ${name}`, () => {
    if ('error' in loaded) {
      it('loads', () => {
        throw new Error(`${name}: lesson.md failed to load: ${String(loaded.error)}`)
      })
      return
    }
    for (const exercise of loaded.lesson.exercises) {
      it(`exercise ${exercise.id}: starter fails, solution passes`, async () => {
        const loadChecks = checksModules[`${dir}/checks.ts`]
        if (!loadChecks) throw new Error(`${name}: no checks.ts`)
        const lessonChecks = await loadChecks()
        const checks = lessonChecks[exercise.id]
        if (!checks) throw new Error(`${name}/${exercise.id}: no checks for this exercise`)

        const { starterFailed, solutionFailed } = await verifyExercise(exercise, checks)

        const solutionReport = solutionFailed
          .map(
            (f) =>
              `${name}/${exercise.id}: solution fails check "${f.id}"${f.message ? `: ${f.message}` : ''}`,
          )
          .join('\n')
        expect(solutionFailed, solutionReport).toEqual([])
        expect(
          starterFailed.length,
          `${name}/${exercise.id}: the starter already passes all ${checks.length} checks (${checks.map((c) => c.id).join(', ')})`,
        ).toBeGreaterThan(0)
      })
    }
  })
}
