<script setup lang="ts">
/** Exercise link text; titles that already say "Part N" are used as they are. */
function partLabel(title: string, index: number): string {
  return /^part\s+\d/i.test(title) ? title : `Part ${index + 1}: ${title}`
}

import { Check } from '@lucide/vue'
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ExerciseWorkspace from '@/components/ExerciseWorkspace.vue'
import TheoryPanel from '@/components/TheoryPanel.vue'
import { useAppContext } from '@/keys'
import { findLesson, lessonLocation } from '@/lookup'
import type { CheckProgress } from './progress-types'

const { courses, progress } = useAppContext()
const route = useRoute()

const found = computed(() => {
  const { course, lesson } = route.params
  return typeof course === 'string' && typeof lesson === 'string'
    ? findLesson(courses, course, lesson)
    : undefined
})

/** The exercise from the URL, else the saved one, else the first. */
const exercise = computed(() => {
  const current = found.value
  if (!current) return undefined
  const fromUrl = typeof route.params.exercise === 'string' ? route.params.exercise : undefined
  const wanted = fromUrl ?? progress.getLesson(current.course.id, current.lesson.id)?.exercise
  return current.lesson.exercises.find((e) => e.id === wanted) ?? current.lesson.exercises[0]
})

/** The saved slide, kept inside the lesson's current slide range. */
const slide = computed(() => {
  const current = found.value
  if (!current) return 0
  const saved = progress.getLesson(current.course.id, current.lesson.id)?.slide ?? 0
  return Math.min(Math.max(saved, 0), current.lesson.slides.length - 1)
})

function setSlide(index: number): void {
  const current = found.value
  if (current) progress.setLesson(current.course.id, current.lesson.id, { slide: index })
}

function isCurrentExercise(id: string): boolean {
  return exercise.value?.id === id
}

watch(
  found,
  (current) => {
    if (!current) return
    progress.setLast(current.course.id, current.lesson.id)
    document.title = `${current.lesson.title} - ARIA training`
  },
  { immediate: true },
)

watch(
  [found, exercise],
  ([current, selected]) => {
    if (current && selected)
      progress.setLesson(current.course.id, current.lesson.id, { exercise: selected.id })
  },
  { immediate: true },
)

const heading = ref<HTMLElement | null>(null)

/** Number of the stop (the lesson's place in its course). */
const stopNumber = computed(() =>
  found.value ? found.value.course.lessons.indexOf(found.value.lesson) + 1 : 0,
)

const checkProgress = ref<CheckProgress | null>(null)
/** True for one pass of the stop disc animation, after the exercise went from failing to passing. */
const celebrate = ref(false)

function onProgress(value: CheckProgress | null): void {
  const wasOpen = checkProgress.value !== null && !checkProgress.value.complete
  celebrate.value = wasOpen && value?.complete === true
  checkProgress.value = value
}

// A part keeps its own count; do not carry the old one into the next part.
watch(exercise, () => {
  checkProgress.value = null
  celebrate.value = false
})

const progressText = computed(() => {
  const value = checkProgress.value
  return value ? `${value.passed} of ${value.total} checks pass` : 'Running checks…'
})

// A newly opened lesson starts at its title; the first render must not move focus.
watch(
  () => found.value?.lesson.id,
  async (_, previous) => {
    if (previous === undefined) return
    await nextTick()
    heading.value?.focus()
  },
)
</script>

<template>
  <div v-if="found" class="lesson">
    <header class="stop-head">
      <h1 ref="heading" tabindex="-1">
        <span
          class="stop-disc"
          :class="{ complete: checkProgress?.complete, celebrate }"
          aria-hidden="true"
        >
          <Check v-if="checkProgress?.complete" :size="18" :stroke-width="3" />
          <template v-else>{{ stopNumber }}</template>
        </span>
        {{ found.lesson.title }}
      </h1>
      <ul v-if="found.lesson.exercises.length > 1" class="parts" aria-label="Exercise parts">
        <li v-for="(part, index) in found.lesson.exercises" :key="part.id">
          <RouterLink
            v-slot="{ href, navigate }"
            custom
            :to="lessonLocation(found.course.id, found.lesson.id, part.id)"
          >
            <a
              :href="href"
              :aria-current="isCurrentExercise(part.id) ? 'true' : undefined"
              @click="navigate"
            >
              {{ partLabel(part.title, index) }}
            </a>
          </RouterLink>
        </li>
      </ul>
      <p class="progress">
        <span v-if="checkProgress" class="segments" aria-hidden="true">
          <i
            v-for="n in checkProgress.total"
            :key="n"
            :class="{ passed: n <= checkProgress.passed }"
          />
        </span>
        <span class="progress-text">{{ progressText }}</span>
      </p>
    </header>
    <div class="theory-col">
      <TheoryPanel
        :slides="found.lesson.slides"
        :sources="found.lesson.sources"
        :slide="slide"
        @update:slide="setSlide"
      />
      <section v-if="exercise" class="task" aria-labelledby="task-heading">
        <h2 id="task-heading">Your exhibit</h2>
        <!-- eslint-disable-next-line vue/no-v-html -- lesson content is trusted repo code -->
        <div class="intro" v-html="exercise.introHtml" />
      </section>
    </div>
    <ExerciseWorkspace
      v-if="exercise"
      :key="`${found.course.id}/${found.lesson.id}/${exercise.id}`"
      :course-id="found.course.id"
      :lesson-id="found.lesson.id"
      :exercise="exercise"
      @progress="onProgress"
    />
  </div>
  <div v-else class="empty">
    <h1>No lessons yet</h1>
    <p>
      Add a course under <code>content/</code>, or run <code>pnpm new-lesson</code>, to get started.
    </p>
  </div>
</template>
