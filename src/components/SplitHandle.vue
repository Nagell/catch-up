<script setup lang="ts">
import { useEventListener } from '@vueuse/core'
import { computed, ref } from 'vue'

/**
 * A window splitter (WAI-ARIA APG): a focusable separator that resizes one pane.
 * `modelValue` is the size of the controlled pane in percent of the container;
 * `edge` says where that pane sits: before the handle ('start') or after it ('end').
 */
const props = withDefaults(
  defineProps<{
    modelValue: number
    /** Direction of the separator line: a vertical line splits left and right panes. */
    orientation: 'vertical' | 'horizontal'
    edge?: 'start' | 'end'
    label: string
    /** Id of the controlled pane. */
    controls: string
    min: number
    max: number
  }>(),
  { edge: 'start' },
)
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

/** Arrow keys move the pane by this many percent. */
const STEP = 2

const handle = ref<HTMLElement | null>(null)
const dragging = ref(false)
let origin = { pointer: 0, value: 0, size: 1 }

const horizontal = computed(() => props.orientation === 'vertical')
const value = computed(() =>
  Math.min(
    Math.max(Math.round(props.modelValue), Math.ceil(props.min)),
    Math.max(Math.floor(props.max), Math.ceil(props.min)),
  ),
)

function clamp(next: number): number {
  return Math.round(Math.min(Math.max(next, props.min), props.max) * 10) / 10
}

function set(next: number): void {
  const clamped = clamp(next)
  if (clamped !== props.modelValue) emit('update:modelValue', clamped)
}

/** Positive moves the handle towards the end (right or down) of the container. */
function nudge(towardsEnd: number): void {
  set(value.value + (props.edge === 'start' ? towardsEnd : -towardsEnd))
}

function onKeydown(event: KeyboardEvent): void {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const [back, forward] = horizontal.value ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown']
  if (event.key === forward) nudge(STEP)
  else if (event.key === back) nudge(-STEP)
  else if (event.key === 'Home') set(props.min)
  else if (event.key === 'End') set(props.max)
  else return
  event.preventDefault()
}

function coordinate(event: PointerEvent): number {
  return horizontal.value ? event.clientX : event.clientY
}

function onPointerdown(event: PointerEvent): void {
  if (event.button !== 0 || !handle.value?.parentElement) return
  const box = handle.value.parentElement.getBoundingClientRect()
  origin = {
    pointer: coordinate(event),
    value: value.value,
    size: (horizontal.value ? box.width : box.height) || 1,
  }
  dragging.value = true
  document.documentElement.classList.add('is-resizing')
  try {
    handle.value.setPointerCapture(event.pointerId)
  } catch {
    // Not a real pointer (a synthetic event): the window listeners below still follow it.
  }
  event.preventDefault()
}

function stop(): void {
  if (!dragging.value) return
  dragging.value = false
  document.documentElement.classList.remove('is-resizing')
}

useEventListener(window, 'pointermove', (event: PointerEvent) => {
  if (!dragging.value) return
  const delta = ((coordinate(event) - origin.pointer) / origin.size) * 100
  set(origin.value + (props.edge === 'start' ? delta : -delta))
})
useEventListener(window, 'pointerup', stop)
useEventListener(window, 'pointercancel', stop)
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- APG window splitter: a focusable separator is interactive -->
  <div
    ref="handle"
    class="group/split relative z-2 flex-none touch-none outline-none before:absolute before:bg-border before:transition-[background-color,width,height] before:duration-(--duration-fast) before:ease-standard before:content-[''] hover:before:bg-orange focus-visible:before:bg-orange data-[dragging=true]:before:bg-orange max-[1099px]:hidden"
    :class="
      orientation === 'vertical'
        ? 'w-2 -mr-2 cursor-col-resize self-stretch before:inset-y-0 before:left-0 before:w-px hover:before:w-0.5 focus-visible:before:w-0.5 data-[dragging=true]:before:w-0.5 pointer-coarse:w-4 pointer-coarse:-mr-4'
        : 'h-2 -mt-2 cursor-row-resize before:inset-x-0 before:bottom-0 before:h-px hover:before:h-0.5 focus-visible:before:h-0.5 data-[dragging=true]:before:h-0.5 pointer-coarse:h-4 pointer-coarse:-mt-4'
    "
    :data-dragging="dragging"
    role="separator"
    tabindex="0"
    :aria-orientation="orientation"
    :aria-label="label"
    :aria-controls="controls"
    :aria-valuenow="value"
    :aria-valuemin="Math.ceil(min)"
    :aria-valuemax="Math.floor(max)"
    :data-orientation="orientation"
    @keydown="onKeydown"
    @pointerdown="onPointerdown"
  >
    <!--
      The hit area is an 8 px strip beside the line, inside the pane padding, so no control sits under it
      (vertical: right of the line; horizontal: above it). The grip is only drawn on hover, focus and
      drag, centred on the line, and never takes the pointer.
    -->
    <span
      class="pointer-events-none absolute z-1 rounded-full border border-border bg-card bg-[radial-gradient(circle,var(--scroll-thumb)_1.25px,transparent_1.75px)] bg-[length:6px_6px] bg-center opacity-0 transition-[opacity,background-color,border-color] duration-(--duration-fast) ease-standard group-hover/split:border-orange group-hover/split:opacity-100 group-focus-visible/split:border-orange group-focus-visible/split:opacity-100 group-focus-visible/split:outline-3 group-focus-visible/split:outline-offset-2 group-focus-visible/split:outline-ring group-data-[dragging=true]/split:border-orange group-data-[dragging=true]/split:bg-orange group-data-[dragging=true]/split:bg-none group-data-[dragging=true]/split:opacity-100"
      :class="
        orientation === 'vertical'
          ? 'top-1/2 left-0 h-7 w-2.5 -translate-x-1/2 -translate-y-1/2'
          : 'bottom-0 left-1/2 h-2.5 w-7 -translate-x-1/2 translate-y-1/2'
      "
      aria-hidden="true"
    />
  </div>
</template>
