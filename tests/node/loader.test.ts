import { expect, test } from 'vitest'
import { loadCourses } from '@/content/loader'

test('loadCourses returns the sorted courses found under content/', () => {
  const courses = loadCourses()
  expect(courses.map((course) => course.order)).toEqual(
    courses.map((course) => course.order).sort((a, b) => a - b),
  )
})
