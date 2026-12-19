import { createTrainingApp } from './app'
import { loadCourses } from './content/loader'

// The lesson renders after load, so the browser's own restore lands late and
// yanks the page while the learner is already scrolling. Start at the top.
history.scrollRestoration = 'manual'

const safe = new URLSearchParams(window.location.search).has('safe')
const { app, router } = createTrainingApp({ courses: loadCourses(), safe })

void router.isReady().then(() => app.mount('#app'))
