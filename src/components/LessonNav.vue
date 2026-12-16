<script setup lang="ts">
import { useRoute } from 'vue-router'
import type { Course, Lesson } from '@/content/types'
import { lessonLocation } from '@/lookup'
import { useAppContext } from '@/keys'
import { exerciseKey } from '@/progress'

const { courses, progress } = useAppContext()
const route = useRoute()

/** Text for the lesson's done mark: "Done", "1 of 2 done", or nothing. */
function doneText(course: Course, lesson: Lesson): string {
  const done = lesson.exercises.filter((e) =>
    progress.isDone(exerciseKey(course.id, lesson.id, e.id)),
  ).length
  if (done === 0) return ''
  return done === lesson.exercises.length ? 'Done' : `${done} of ${lesson.exercises.length} done`
}

function isCurrent(course: Course, lesson: Lesson): boolean {
  return route.params.course === course.id && route.params.lesson === lesson.id
}
</script>

<template>
  <nav class="lesson-nav" aria-label="Lessons">
    <div v-for="course in courses" :key="course.id" class="course">
      <h2>{{ course.title }}</h2>
      <ol>
        <li v-for="(lesson, index) in course.lessons" :key="lesson.id">
          <RouterLink v-slot="{ href, navigate }" custom :to="lessonLocation(course.id, lesson.id)">
            <a
              :href="href"
              :aria-current="isCurrent(course, lesson) ? 'page' : undefined"
              @click="navigate"
            >
              <span class="lesson-number">{{ index + 1 }}.</span>{{ ' ' }}
              <span class="lesson-title">{{ lesson.title }}</span>{{ ' ' }}
              <span v-if="doneText(course, lesson)" class="done-mark">
                <span aria-hidden="true">✓ </span>{{ doneText(course, lesson) }}
              </span>
            </a>
          </RouterLink>
        </li>
      </ol>
    </div>
  </nav>
</template>
