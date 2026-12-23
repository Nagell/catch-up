<script setup lang="ts">
import { Check, PanelLeftClose, PanelLeftOpen } from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Button } from '@/components/ui/button'
import type { Course, Lesson } from '@/content/types'
import { lessonLocation } from '@/lookup'
import { useAppContext } from '@/keys'
import { exerciseKey } from '@/progress'
import ThemeMenu from './ThemeMenu.vue'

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

/** Disc colours: orange where you are, filled once done, outlined otherwise. */
function discClass(course: Course, lesson: Lesson): string {
  if (isCurrent(course, lesson)) return 'border-orange bg-orange text-on-orange'
  if (isDone(course, lesson)) return 'border-rail-done bg-rail-done text-on-rail-done'
  return 'border-rail-line text-rail-text'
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
  <!-- data-collapsed drives the variants below; the phone rules (under 1100 px) restack the collapsed rail into rows. -->
  <div
    class="group/rail row-start-2 col-start-1 flex min-h-0 w-58 flex-col overflow-y-auto bg-rail-bg px-2 py-3 text-rail-text [--focus-ring:white] data-[collapsed]:w-15 data-[collapsed]:items-center data-[collapsed]:px-1 max-[1099px]:w-auto max-[1099px]:items-stretch max-[1099px]:overflow-visible max-[1099px]:data-[collapsed]:w-auto"
    :data-collapsed="collapsed || undefined"
  >
    <header
      class="flex w-full items-center justify-between gap-2 pr-1 pb-3 pl-2 group-data-[collapsed]/rail:justify-center group-data-[collapsed]/rail:p-0 group-data-[collapsed]/rail:pb-2 max-[1099px]:group-data-[collapsed]/rail:justify-between max-[1099px]:group-data-[collapsed]/rail:pr-1 max-[1099px]:group-data-[collapsed]/rail:pl-2"
    >
      <p
        class="m-0 text-lg font-semibold text-rail-text group-data-[collapsed]/rail:sr-only max-[1099px]:group-data-[collapsed]/rail:not-sr-only"
      >
        ARIA training
      </p>
      <div
        class="flex gap-1 group-data-[collapsed]/rail:flex-col max-[1099px]:group-data-[collapsed]/rail:flex-row"
      >
        <Button
          variant="ghost"
          size="icon"
          class="text-rail-text enabled:hover:bg-rail-hover enabled:active:bg-[color-mix(in_oklab,var(--rail-hover),var(--rail-text)_12%)]"
          aria-controls="lesson-list"
          :aria-expanded="!collapsed"
          aria-label="Lesson titles"
          @click="toggle"
        >
          <PanelLeftOpen v-if="collapsed" class="size-5" aria-hidden="true" />
          <PanelLeftClose v-else class="size-5" aria-hidden="true" />
        </Button>
        <ThemeMenu />
      </div>
    </header>
    <nav id="lesson-list" class="w-full" aria-label="Lessons">
      <div v-for="course in courses" :key="course.id">
        <h2
          class="mx-2 text-[0.9375rem] font-semibold text-rail-text group-data-[collapsed]/rail:sr-only"
        >
          {{ course.title }}
        </h2>
        <p
          class="mx-2 mt-3.5 mb-2 text-sm text-rail-muted tabular-nums group-data-[collapsed]/rail:mx-0 group-data-[collapsed]/rail:mb-1 group-data-[collapsed]/rail:text-center max-[1099px]:group-data-[collapsed]/rail:ps-2 max-[1099px]:group-data-[collapsed]/rail:text-start"
        >
          <span class="group-data-[collapsed]/rail:sr-only"
            >{{ stopsDone(course) }} of {{ course.lessons.length }} stops done</span
          >
          <span
            class="hidden text-xs font-semibold text-rail-text group-data-[collapsed]/rail:inline"
            aria-hidden="true"
            >{{ stopsDone(course) }}/{{ course.lessons.length }}
            <span class="block font-medium text-rail-muted max-[1099px]:inline">done</span></span
          >
        </p>
        <div
          v-for="(group, g) in groupsOf(course)"
          :key="g"
          class="group-data-[collapsed]/rail:not-first-of-type:mt-2 group-data-[collapsed]/rail:not-first-of-type:border-t group-data-[collapsed]/rail:not-first-of-type:border-rail-rule group-data-[collapsed]/rail:not-first-of-type:pt-2 max-[1099px]:group-data-[collapsed]/rail:grid max-[1099px]:group-data-[collapsed]/rail:grid-cols-[4.25rem_minmax(0,1fr)] max-[1099px]:group-data-[collapsed]/rail:items-center max-[1099px]:group-data-[collapsed]/rail:gap-x-2 max-[1099px]:group-data-[collapsed]/rail:gap-y-1 max-[1099px]:group-data-[collapsed]/rail:ps-2 max-[1099px]:group-data-[collapsed]/rail:not-first-of-type:mt-0 max-[1099px]:group-data-[collapsed]/rail:not-first-of-type:border-t-0 max-[1099px]:group-data-[collapsed]/rail:not-first-of-type:pt-0"
        >
          <h3
            v-if="group.title"
            class="mx-2 mt-3 mb-1 text-sm font-semibold text-rail-muted group-data-[collapsed]/rail:m-0 group-data-[collapsed]/rail:mb-0.5 group-data-[collapsed]/rail:overflow-hidden group-data-[collapsed]/rail:text-center group-data-[collapsed]/rail:text-xs group-data-[collapsed]/rail:text-ellipsis group-data-[collapsed]/rail:whitespace-nowrap max-[1099px]:group-data-[collapsed]/rail:m-0 max-[1099px]:group-data-[collapsed]/rail:text-start"
          >
            {{ group.title }}
          </h3>
          <ol
            class="m-0 flex list-none flex-col gap-px p-0 max-[1099px]:group-data-[collapsed]/rail:col-start-2 max-[1099px]:group-data-[collapsed]/rail:min-w-0 max-[1099px]:group-data-[collapsed]/rail:flex-row max-[1099px]:group-data-[collapsed]/rail:flex-nowrap max-[1099px]:group-data-[collapsed]/rail:overflow-x-auto max-[1099px]:group-data-[collapsed]/rail:p-[3px] max-[1099px]:group-data-[collapsed]/rail:[scrollbar-width:thin]"
          >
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
                  class="focus-ring relative flex min-h-9 items-center gap-3 rounded-sm px-2 py-1 text-sm leading-[1.2] text-rail-text no-underline transition-[background-color,translate] duration-(--duration-fast) ease-standard group-data-[collapsed]/rail:justify-center group-data-[collapsed]/rail:p-1 hover:bg-rail-hover aria-[current=page]:hover:bg-rail-current active:translate-y-px active:bg-[color-mix(in_oklab,var(--rail-hover),var(--rail-text)_12%)] aria-[current=page]:bg-rail-current aria-[current=page]:shadow-[inset_0_0_0_1px_var(--rail-current-ring)] aria-[current=page]:font-semibold aria-[current=page]:text-rail-current-text"
                  @click="navigate"
                >
                  <span
                    class="inline-grid size-6 flex-none place-items-center rounded-full border text-xs font-semibold tabular-nums transition-colors duration-(--duration) ease-standard empty:before:content-[attr(data-number)]"
                    :class="discClass(course, stop.lesson)"
                    :data-number="stop.number"
                    aria-hidden="true"
                  >
                    <Check v-if="isDone(course, stop.lesson)" :size="14" :stroke-width="3" />
                  </span>
                  <span class="sr-only">{{ stop.number }}.</span>{{ ' ' }}
                  <span class="group-data-[collapsed]/rail:sr-only">{{ stop.lesson.title }}</span>{{
                    ' '
                  }}
                  <span
                    v-if="doneText(course, stop.lesson)"
                    class="ms-auto text-xs font-medium whitespace-nowrap text-rail-muted tabular-nums group-data-[collapsed]/rail:sr-only"
                    :class="{ 'sr-only': isDone(course, stop.lesson) }"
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
