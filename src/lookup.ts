import type { RouteLocationNamedRaw } from 'vue-router'
import type { Course, Lesson } from '@/content/types'
import type { Progress } from '@/progress'

/** A lesson with the course it belongs to. */
export interface LessonRef {
  course: Course
  lesson: Lesson
}

/** Find a lesson by ids; `undefined` when course or lesson does not exist. */
export function findLesson(
  courses: Course[],
  courseId: string,
  lessonId: string,
): LessonRef | undefined {
  const course = courses.find((c) => c.id === courseId)
  const lesson = course?.lessons.find((l) => l.id === lessonId)
  return course && lesson ? { course, lesson } : undefined
}

/** Route to a lesson (and optionally one of its exercises). */
export function lessonLocation(
  courseId: string,
  lessonId: string,
  exerciseId?: string,
): RouteLocationNamedRaw {
  return {
    name: 'lesson',
    params: { course: courseId, lesson: lessonId, exercise: exerciseId ?? null },
  }
}

/** The last opened lesson if it still exists, else the first lesson of the first course. */
export function startLesson(courses: Course[], progress: Progress): LessonRef | undefined {
  const last = progress.data.last
  const saved = last && findLesson(courses, last.course, last.lesson)
  if (saved) return saved
  for (const course of courses) {
    const lesson = course.lessons[0]
    if (lesson) return { course, lesson }
  }
  return undefined
}
