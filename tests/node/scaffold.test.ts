import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { parseLesson } from '@/content/parse'
import { scaffoldLesson, ScaffoldError } from '../../scripts/scaffold'

let root: string
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'scaffold-'))
  mkdirSync(join(root, 'basics'))
  writeFileSync(
    join(root, 'basics', 'course.md'),
    '---\nid: basics\ntitle: Basics\norder: 1\n---\n',
  )
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const snapshot = () => readdirSync(root, { recursive: true }).map(String).sort()

describe('scaffoldLesson', () => {
  test('creates a lesson that parses, with id, title and order filled in', () => {
    const { dir, id, order } = scaffoldLesson({
      contentRoot: root,
      course: 'basics',
      slug: '15-tree-view',
    })
    expect(dir).toBe(join(root, 'basics', '15-tree-view'))
    expect([id, order]).toEqual(['tree-view', 1])
    const lesson = parseLesson(readFileSync(join(dir, 'lesson.md'), 'utf8'), 'lesson.md')
    expect(lesson).toMatchObject({ id: 'tree-view', title: 'Tree view', order: 1 })
    expect(lesson.exercises.map((exercise) => exercise.id)).toEqual(['fix-the-fake-button'])
    expect(readFileSync(join(dir, 'checks.ts'), 'utf8')).toContain("'fix-the-fake-button'")
  })

  test('assigns the next order after the highest sibling', () => {
    scaffoldLesson({ contentRoot: root, course: 'basics', slug: '01-a' })
    scaffoldLesson({ contentRoot: root, course: 'basics', slug: '02-b' })
    const { order } = scaffoldLesson({ contentRoot: root, course: 'basics', slug: 'c' })
    expect(order).toBe(3)
  })

  test('refuses an existing lesson and changes nothing', () => {
    scaffoldLesson({ contentRoot: root, course: 'basics', slug: '01-a' })
    const file = join(root, 'basics', '01-a', 'lesson.md')
    writeFileSync(file, 'edited')
    const before = snapshot()
    expect(() => scaffoldLesson({ contentRoot: root, course: 'basics', slug: '01-a' })).toThrow(
      /already exists/,
    )
    expect(snapshot()).toEqual(before)
    expect(readFileSync(file, 'utf8')).toBe('edited')
  })

  test.each(['../x', 'Bad', '', 'a/b', '-x'])('rejects slug %j and creates nothing', (slug) => {
    const before = snapshot()
    expect(() => scaffoldLesson({ contentRoot: root, course: 'basics', slug })).toThrow(
      ScaffoldError,
    )
    expect(snapshot()).toEqual(before)
  })

  test('rejects a number-only slug whose id would be empty', () => {
    expect(() => scaffoldLesson({ contentRoot: root, course: 'basics', slug: '15-' })).toThrow(
      /no id after its number/,
    )
  })

  test('rejects an unknown course and a course folder without course.md', () => {
    mkdirSync(join(root, 'bare'))
    const before = snapshot()
    for (const course of ['nope', 'bare', '../basics']) {
      expect(() => scaffoldLesson({ contentRoot: root, course, slug: '01-a' })).toThrow(
        ScaffoldError,
      )
    }
    expect(snapshot()).toEqual(before)
  })

  test('a numeric-looking slug still yields a text id', () => {
    scaffoldLesson({ contentRoot: root, course: 'basics', slug: '15' })
    const lesson = parseLesson(
      readFileSync(join(root, 'basics', '15', 'lesson.md'), 'utf8'),
      'lesson.md',
    )
    expect(lesson.id).toBe('15')
  })
})

test('the shipped template parses', () => {
  const template = new URL('../../scripts/template/lesson.md', import.meta.url)
  expect(existsSync(template)).toBe(true)
  const lesson = parseLesson(readFileSync(template, 'utf8'), 'scripts/template/lesson.md')
  expect(lesson.exercises[0]!.starter.html).toContain('<div class="button"')
})
