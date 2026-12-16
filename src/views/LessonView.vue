<script setup lang="ts">
/** Exercise link text; titles that already say "Part N" are used as they are. */
function partLabel(title: string, index: number): string {
  return /^part\s+\d/i.test(title) ? title : `Part ${index + 1}: ${title}`
}

import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ExerciseWorkspace from '@/components/ExerciseWorkspace.vue'
import TheoryPanel from '@/components/TheoryPanel.vue'
import { useAppContext } from '@/keys'
import { findLesson, lessonLocation } from '@/lookup'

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
  <template v-if="found">
    <h1 ref="heading" tabindex="-1">{{ found.lesson.title }}</h1>
    <TheoryPanel
      :slides="found.lesson.slides"
      :sources="found.lesson.sources"
      :slide="slide"
      @update:slide="setSlide"
    />
    <section v-if="exercise" aria-labelledby="exercise-heading" class="exercise">
      <h2 id="exercise-heading">Exercise: {{ exercise.title }}</h2>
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
      <ExerciseWorkspace
        :key="`${found.course.id}/${found.lesson.id}/${exercise.id}`"
        :course-id="found.course.id"
        :lesson-id="found.lesson.id"
        :exercise="exercise"
      />
    </section>
  </template>
  <template v-else>
    <h1>No lessons yet</h1>
    <p>
      Add a course under <code>content/</code>, or run <code>pnpm new-lesson</code>, to get started.
    </p>
  </template>
</template>
