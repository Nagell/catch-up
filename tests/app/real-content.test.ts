import { afterEach, describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { createMemoryHistory } from 'vue-router'
import { createTrainingApp } from '@/app'
import { loadCourses } from '@/content/loader'
import { LONG, MemoryStorage } from './harness'

const courses = loadCourses()
let cleanup: (() => void) | undefined
afterEach(() => cleanup?.())

async function open(path: string): Promise<HTMLElement> {
  const { app, router, progress } = createTrainingApp({
    courses,
    storage: new MemoryStorage(),
    history: createMemoryHistory(),
  })
  const host = document.createElement('div')
  document.body.append(host)
  await router.push(path)
  app.mount(host)
  cleanup = () => {
    progress.dispose()
    app.unmount()
    host.remove()
  }
  return host
}

describe('the real content in the app', () => {
  test('the list shows every lesson of every course, numbered from 1 in order', async () => {
    await open('/')
    const nav = page.getByRole('navigation', { name: 'Lessons' })
    const headings = nav.getByRole('heading', { level: 2 }).elements()
    expect(headings.map((h) => h.textContent?.trim())).toEqual(courses.map((c) => c.title))
    // Each link starts with its number and its title; courses follow one another in order.
    const links = nav.getByRole('link').elements()
    const expected = courses.flatMap((course) =>
      course.lessons.map((lesson, n) => `${n + 1}. ${lesson.title}`),
    )
    expect(links).toHaveLength(expected.length)
    links.forEach((link, index) => {
      expect(link.textContent?.replace(/\s+/g, ' ').trim().startsWith(expected[index]!)).toBe(true)
    })
  })

  const lessons = courses.flatMap((course) =>
    course.lessons.map((lesson) => ({ courseId: course.id, id: lesson.id, title: lesson.title })),
  )

  test.each(lessons)('$courseId / $title opens and its first exercise runs', async (lesson) => {
    await open(`/${lesson.courseId}/${lesson.id}`)
    await expect.element(page.getByRole('heading', { level: 1, name: lesson.title })).toBeVisible()
    await expect.element(page.getByText(/checks pass/).first(), LONG).toBeVisible()
  })
})
