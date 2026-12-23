import { createRouter, createWebHashHistory } from 'vue-router'
import type { Router, RouterHistory } from 'vue-router'
import type { Course } from '@/content/types'
import { findLesson, lessonLocation, startLesson } from '@/lookup'
import type { Progress } from '@/progress'
import LessonView from '@/views/LessonView.vue'

/**
 * Hash-history router: `#/<course>/<lesson>/<exercise?>`. Anything that is not
 * an existing lesson (including `#/`) redirects to the start lesson.
 */
export function createAppRouter(
  courses: Course[],
  progress: Progress,
  history: RouterHistory = createWebHashHistory(),
): Router {
  const router = createRouter({
    history,
    routes: [
      { path: '/', name: 'home', component: LessonView },
      { path: '/:course/:lesson/:exercise?', name: 'lesson', component: LessonView },
      { path: '/:rest(.*)*', name: 'unknown', component: LessonView },
    ],
  })

  router.beforeEach((to) => {
    if (to.name === 'lesson') {
      const { course, lesson } = to.params
      if (
        typeof course === 'string' &&
        typeof lesson === 'string' &&
        findLesson(courses, course, lesson)
      ) {
        return true
      }
    }
    const start = startLesson(courses, progress)
    return start ? lessonLocation(start.course.id, start.lesson.id) : true
  })

  return router
}
