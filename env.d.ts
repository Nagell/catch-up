/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}

declare module '*/lesson.md' {
  import type { ParsedLesson } from '@/content/types'
  const lesson: ParsedLesson
  export default lesson
}

declare module '*/course.md' {
  import type { ParsedCourse } from '@/content/types'
  const course: ParsedCourse
  export default course
}
