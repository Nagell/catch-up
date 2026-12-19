import './styles/main.css'
import { createApp } from 'vue'
import type { App as VueApp } from 'vue'
import type { Router, RouterHistory } from 'vue-router'
import App from '@/App.vue'
import type { Course } from '@/content/types'
import { appContextKey } from '@/keys'
import { createProgress } from '@/progress'
import type { Progress } from '@/progress'
import { createAppRouter } from '@/router'

export interface TrainingAppOptions {
  courses: Course[]
  safe?: boolean
  storage?: Storage
  /** Defaults to hash history; tests pass memory history. */
  history?: RouterHistory
}

export interface TrainingApp {
  app: VueApp
  router: Router
  progress: Progress
}

/** Build the app (not mounted): router, progress store and shared context. */
export function createTrainingApp(options: TrainingAppOptions): TrainingApp {
  const storage = options.storage ?? window.localStorage
  const progress = createProgress({ storage })
  const router = createAppRouter(options.courses, progress, options.history)
  const app = createApp(App)
  app.use(router)
  app.provide(appContextKey, {
    courses: options.courses,
    progress,
    safe: options.safe ?? false,
    storage,
  })
  return { app, router, progress }
}
