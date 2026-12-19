<script setup lang="ts">
import { Check, PanelLeftClose, PanelLeftOpen } from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Button } from '@/components/ui/button'
import type { Course, Lesson } from '@/content/types'
import { lessonLocation } from '@/lookup'
import { useAppContext } from '@/keys'
import { exerciseKey } from '@/progress'

const { courses, progress } = useAppContext()
const route = useRoute()

interface Stop {
  lesson: Lesson
  /** Number shown on the disc, counted over the whole course. */
  number: number
}

interface Group {
  title: string | undefined
  stops: Stop[]
}

/** Consecutive lessons with the same `section` form one group; lessons without one stay ungrouped. */
function groupsOf(course: Course): Group[] {
  const groups: Group[] = []
  course.lessons.forEach((lesson, index) => {
    const last = groups.at(-1)
    const stop = { lesson, number: index + 1 }
    if (last && last.title === lesson.section) last.stops.push(stop)
    else groups.push({ title: lesson.section, stops: [stop] })
  })
  return groups
}

function doneCount(course: Course, lesson: Lesson): number {
  return lesson.exercises.filter((e) => progress.isDone(exerciseKey(course.id, lesson.id, e.id)))
    .length
}

function isDone(course: Course, lesson: Lesson): boolean {
  return doneCount(course, lesson) === lesson.exercises.length
}

/** Text for the lesson's done mark: "Done", "1 of 2 done", or nothing. */
function doneText(course: Course, lesson: Lesson): string {
  const done = doneCount(course, lesson)
  if (done === 0) return ''
  return done === lesson.exercises.length ? 'Done' : `${done} of ${lesson.exercises.length} done`
}

function isCurrent(course: Course, lesson: Lesson): boolean {
  return route.params.course === course.id && route.params.lesson === lesson.id
}

function stopsDone(course: Course): number {
  return course.lessons.filter((lesson) => isDone(course, lesson)).length
}

// Below 1600 px the list starts as discs only, until the learner chooses.
const narrow = window.matchMedia('(max-width: 1599px)')
const isNarrow = ref(narrow.matches)
function onNarrowChange(event: MediaQueryListEvent): void {
  isNarrow.value = event.matches
}
onMounted(() => narrow.addEventListener('change', onNarrowChange))
onBeforeUnmount(() => narrow.removeEventListener('change', onNarrowChange))

const collapsed = computed(() => progress.getRailCollapsed() ?? isNarrow.value)

function toggle(): void {
  progress.setRailCollapsed(!collapsed.value)
}
</script>

<template>
  <div class="rail" :class="{ collapsed }">
    <header class="rail-head">
      <p class="app-title">ARIA training</p>
      <Button
        variant="ghost"
        size="icon"
        class="text-rail-text focus-visible:outline-white enabled:hover:bg-rail-hover enabled:active:bg-rail-current"
        aria-controls="lesson-list"
        :aria-expanded="!collapsed"
        aria-label="Lesson titles"
        @click="toggle"
      >
        <PanelLeftOpen v-if="collapsed" class="size-5" aria-hidden="true" />
        <PanelLeftClose v-else class="size-5" aria-hidden="true" />
      </Button>
    </header>
    <nav id="lesson-list" class="lesson-nav" aria-label="Lessons">
      <div v-for="course in courses" :key="course.id" class="course">
        <h2>{{ course.title }}</h2>
        <p class="course-progress">
          <span class="full"
            >{{ stopsDone(course) }} of {{ course.lessons.length }} stops done</span
          >
          <span class="compact" aria-hidden="true"
            >{{ stopsDone(course) }}/{{ course.lessons.length }}</span
          >
        </p>
        <div v-for="(group, g) in groupsOf(course)" :key="g" class="group">
          <h3 v-if="group.title" class="section">{{ group.title }}</h3>
          <ol>
            <li v-for="stop in group.stops" :key="stop.lesson.id">
              <RouterLink
                v-slot="{ href, navigate }"
                custom
                :to="lessonLocation(course.id, stop.lesson.id)"
              >
                <a
                  :href="href"
                  :title="collapsed ? stop.lesson.title : undefined"
                  :aria-current="isCurrent(course, stop.lesson) ? 'page' : undefined"
                  :class="{ done: isDone(course, stop.lesson) }"
                  @click="navigate"
                >
                  <span class="disc" :data-number="stop.number" aria-hidden="true">
                    <Check v-if="isDone(course, stop.lesson)" :size="14" :stroke-width="3" />
                  </span>
                  <span class="lesson-number">{{ stop.number }}.</span>{{ ' ' }}
                  <span class="lesson-title">{{ stop.lesson.title }}</span>{{ ' ' }}
                  <span
                    v-if="doneText(course, stop.lesson)"
                    class="done-mark"
                    :class="{ complete: isDone(course, stop.lesson) }"
                  >
                    {{ doneText(course, stop.lesson) }}
                  </span>
                </a>
              </RouterLink>
            </li>
          </ol>
        </div>
      </div>
    </nav>
  </div>
</template>
