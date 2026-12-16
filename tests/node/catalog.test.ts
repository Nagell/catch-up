import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'
import { buildCatalog, CatalogError } from '@/content/catalog'
import { loadContentDir } from './load-content'

const fixture = (name: string) =>
  loadContentDir(fileURLToPath(new URL(`../fixtures/${name}`, import.meta.url)))

async function problemsOf(name: string): Promise<string[]> {
  try {
    buildCatalog(await fixture(name))
  } catch (error) {
    if (error instanceof CatalogError) return error.problems
    throw error
  }
  throw new Error(`fixture ${name} did not fail`)
}

describe('buildCatalog', () => {
  test('joins checks to exercises and sorts courses and lessons by order', async () => {
    const courses = buildCatalog(await fixture('valid'))
    expect(courses.map((course) => course.id)).toEqual(['advanced', 'basics'])
    const basics = courses[1]!
    expect(basics.lessons.map((lesson) => lesson.id)).toEqual(['first', 'second'])
    expect(basics.lessons[0]!.courseId).toBe('basics')
    expect(basics.lessons[0]!.exercises[0]!.checks.map((check) => check.id)).toEqual(['ok'])
  })

  test('lesson without course.md', async () => {
    const problems = await problemsOf('missing-course')
    expect(problems).toEqual([expect.stringContaining('/basics/01-a/lesson.md: no course.md')])
  })

  test('lesson without checks.ts', async () => {
    const problems = await problemsOf('missing-checks')
    expect(problems).toEqual([expect.stringContaining('/basics/01-a/lesson.md: no checks.ts')])
  })

  test('checks key matching no exercise, and the exercise left without checks', async () => {
    const problems = await problemsOf('key-mismatch')
    expect(problems).toHaveLength(2)
    expect(problems[0]).toContain('/basics/01-a/checks.ts: key "fix-the-buton" matches no exercise')
    expect(problems[1]).toContain('exercise "fix-the-button" has no checks')
  })

  test('exercise with an empty checks list', async () => {
    const problems = await problemsOf('empty-checks')
    expect(problems).toEqual([expect.stringContaining('exercise "fix-it" has no checks')])
  })

  test('duplicate course id', async () => {
    expect(await problemsOf('duplicate-course-id')).toEqual([
      expect.stringContaining('duplicate course id "same"'),
    ])
  })

  test('duplicate course order', async () => {
    expect(await problemsOf('duplicate-course-order')).toEqual([
      expect.stringContaining('duplicate course order 1'),
    ])
  })

  test('duplicate lesson id', async () => {
    expect(await problemsOf('duplicate-lesson-id')).toEqual([
      expect.stringContaining('/basics/02-b/lesson.md: duplicate lesson id "basics/same"'),
    ])
  })

  test('duplicate lesson order', async () => {
    expect(await problemsOf('duplicate-lesson-order')).toEqual([
      expect.stringContaining('/basics/02-b/lesson.md: duplicate lesson order'),
    ])
  })

  test('duplicate check id', async () => {
    expect(await problemsOf('duplicate-check-id')).toEqual([
      expect.stringContaining('duplicate check id "same"'),
    ])
  })

  test('checks.ts without lesson.md', async () => {
    expect(await problemsOf('orphan-checks')).toEqual([
      expect.stringContaining('/basics/01-a/checks.ts: no lesson.md'),
    ])
  })

  test('reports every problem at once', () => {
    const lesson = { id: 'a', title: 'A', order: 1, sources: [], slides: [], exercises: [] }
    expect.assertions(2)
    try {
      buildCatalog({
        courses: {},
        lessons: { '/c/a/lesson.md': lesson, '/c/b/lesson.md': lesson },
        checks: {},
      })
    } catch (error) {
      expect(error).toBeInstanceOf(CatalogError)
      expect((error as CatalogError).problems).toHaveLength(2)
    }
  })
})

describe('real content', () => {
  test('content/ passes every cross-file rule', async () => {
    const root = fileURLToPath(new URL('../../content', import.meta.url))
    const input = await loadContentDir(root)
    expect(() => buildCatalog(input)).not.toThrow()
  })
})
