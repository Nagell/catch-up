import { createTrainingApp } from './app'
import { loadCourses } from './content/loader'

const safe = new URLSearchParams(window.location.search).has('safe')
const { app, router } = createTrainingApp({ courses: loadCourses(), safe })

void router.isReady().then(() => app.mount('#app'))
