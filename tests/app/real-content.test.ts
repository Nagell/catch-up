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
    const host = await open('/')
    const lists = [...host.querySelectorAll('.lesson-nav .course')]
    expect(lists).toHaveLength(courses.length)
    lists.forEach((list, index) => {
      const course = courses[index]!
      const links = [...list.querySelectorAll('a')]
      expect(links.map((a) => a.querySelector('.lesson-number')?.textContent)).toEqual(
        course.lessons.map((_, n) => `${n + 1}.`),
      )
      expect(links.map((a) => a.querySelector('.lesson-title')?.textContent)).toEqual(
        course.lessons.map((lesson) => lesson.title),
      )
    })
  })

  const lessons = courses.flatMap((course) =>
    course.lessons.map((lesson) => ({ courseId: course.id, id: lesson.id, title: lesson.title })),
  )

  test.each(lessons)('$courseId / $title opens and its first exercise runs', async (lesson) => {
    const host = await open(`/${lesson.courseId}/${lesson.id}`)
    await expect.element(page.getByRole('heading', { level: 1, name: lesson.title })).toBeVisible()
    await expect
      .poll(() => host.querySelector('.summary')?.textContent ?? '', LONG)
      .toMatch(/checks pass/)
  })
})
