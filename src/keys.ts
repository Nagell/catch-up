import { inject } from 'vue'
import type { InjectionKey } from 'vue'
import type { Course } from '@/content/types'
import type { Progress } from '@/progress'

/** Everything the views share, provided once by `createTrainingApp`. */
export interface AppContext {
  courses: Course[]
  progress: Progress
  /** `?safe` mode: the learner's JavaScript is never run. */
  safe: boolean
}

export const appContextKey: InjectionKey<AppContext> = Symbol('app-context')

/** The app context; throws when used outside `createTrainingApp`. */
export function useAppContext(): AppContext {
  const context = inject(appContextKey)
  if (!context) throw new Error('App context is not provided')
  return context
}
