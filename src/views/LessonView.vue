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
import { tabClass } from '@/components/ui/tabs'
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
  <div v-if="found" class="flex h-full flex-col p-3 max-[1099px]:h-auto">
    <div class="flex min-h-0 flex-1 flex-col rounded-lg border border-border bg-card">
      <!-- One height for every lesson: the part tabs share the title row (F4). On a phone the count sits under the title and the tabs wrap onto further rows (F5). -->
      <header
        class="flex flex-none flex-wrap items-center gap-x-4 border-b border-border px-4 min-[1100px]:h-11 min-[1100px]:flex-nowrap max-[1099px]:pt-2"
        :class="{ 'max-[1099px]:pb-2': found.lesson.exercises.length < 2 }"
      >
        <h1
          ref="heading"
          class="m-0 flex items-center gap-3 text-[1.5rem] outline-none leading-[1.2] font-bold tracking-[-0.02em] whitespace-nowrap text-heading"
          tabindex="-1"
        >
          <span
            class="relative inline-grid size-8 flex-none place-items-center rounded-full bg-orange text-[0.9375rem] font-bold text-on-orange tabular-nums"
            :class="{
              'bg-done-disc text-on-done-disc': checkProgress?.complete,
              'before:absolute before:inset-0 before:animate-disc-fill before:rounded-full before:bg-done-disc before:content-[\'\'] [&_svg]:relative [&_svg_path]:animate-check-draw [&_svg_path]:[stroke-dasharray:24]':
                celebrate,
            }"
            aria-hidden="true"
          >
            <Check v-if="checkProgress?.complete" :size="18" :stroke-width="3" />
            <template v-else>{{ stopNumber }}</template>
          </span>
          {{ found.lesson.title }}
        </h1>
        <ul
          v-if="found.lesson.exercises.length > 1"
          class="m-0 flex list-none gap-1 self-stretch p-0 max-[1099px]:order-3 max-[1099px]:basis-full max-[1099px]:flex-wrap max-[1099px]:self-auto min-[1100px]:ml-2"
          aria-label="Exercise parts"
        >
          <li
            v-for="(part, index) in found.lesson.exercises"
            :key="part.id"
            class="flex shrink-0 max-[1099px]:h-9"
          >
            <RouterLink
              v-slot="{ href, navigate }"
              custom
              :to="lessonLocation(found.course.id, found.lesson.id, part.id)"
            >
              <a
                :class="tabClass"
                :href="href"
                :aria-current="isCurrentExercise(part.id) ? 'true' : undefined"
                @click="navigate"
              >
                {{ partLabel(part.title, index) }}
              </a>
            </RouterLink>
          </li>
        </ul>
        <p
          class="m-0 flex items-center gap-3 text-sm font-semibold whitespace-nowrap text-heading tabular-nums max-[1099px]:order-2 max-[1099px]:basis-full max-[1099px]:pt-1 max-[1099px]:pb-2 min-[1100px]:ml-auto"
        >
          <span v-if="checkProgress" class="flex gap-1" aria-hidden="true">
            <i
              v-for="n in checkProgress.total"
              :key="n"
              class="h-2 w-3.5 rounded-[4px] border border-input bg-card transition-[background-color,border-color] duration-(--duration) ease-standard"
              :class="{ 'border-pass bg-pass': n <= checkProgress.passed }"
            />
          </span>
          <span class="progress-text">{{ progressText }}</span>
        </p>
      </header>
      <ExerciseWorkspace
        v-if="exercise"
        :key="`${found.course.id}/${found.lesson.id}/${exercise.id}`"
        :course-id="found.course.id"
        :lesson-id="found.lesson.id"
        :exercise="exercise"
        @progress="onProgress"
      >
        <template #theory>
          <TheoryPanel
            :slides="found.lesson.slides"
            :sources="found.lesson.sources"
            :slide="slide"
            @update:slide="setSlide"
          />
        </template>
      </ExerciseWorkspace>
    </div>
  </div>
  <div v-else class="p-6">
    <h1>No lessons yet</h1>
    <p>
      Add a course under <code>content/</code>, or run <code>pnpm new-lesson</code>, to get started.
    </p>
  </div>
</template>
