<script setup lang="ts">
import { SkipBack, SkipForward } from '@lucide/vue'
import { nextTick, ref, watch } from 'vue'
import type { StepAction } from './useExerciseSession'

const props = defineProps<{
  phrases: string[]
  stepMode: boolean
  /** Last phrase spoken in step mode. */
  spoken: string
  /** Index of the spoken phrase in `phrases`, -1 when unknown. */
  speakingIndex: number
  /** True until the first result is in. */
  pending: boolean
}>()
const emit = defineEmits<{ toggle: []; step: [action: StepAction] }>()

interface StepButton {
  label: string
  action: StepAction
}

const KEY_BUTTONS: StepButton[] = [
  { label: 'Tab', action: { key: 'Tab' } },
  { label: 'Shift+Tab', action: { key: 'Shift+Tab' } },
  { label: 'Enter', action: { key: 'Enter' } },
  { label: 'Space', action: { key: ' ' } },
  { label: 'Arrow up', action: { key: 'ArrowUp' } },
  { label: 'Arrow down', action: { key: 'ArrowDown' } },
  { label: 'Arrow left', action: { key: 'ArrowLeft' } },
  { label: 'Arrow right', action: { key: 'ArrowRight' } },
  { label: 'Home', action: { key: 'Home' } },
  { label: 'End', action: { key: 'End' } },
  { label: 'Escape', action: { key: 'Escape' } },
]

function isSpeaking(index: number): boolean {
  return props.stepMode && index === props.speakingIndex
}

const list = ref<HTMLElement | null>(null)

// Keep the phrase being spoken in view inside the scrolling list.
watch(
  () => (props.stepMode ? props.speakingIndex : -1),
  async () => {
    await nextTick()
    list.value?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
  },
)
</script>

<template>
  <section class="pane guide" aria-labelledby="transcript-heading">
    <div class="guide-bar">
      <h2 id="transcript-heading">Screen reader guide</h2>
      <div v-if="stepMode" role="group" aria-label="Move the reader" class="guide-moves">
        <button type="button" @click="emit('step', 'previous')">
          <SkipBack :size="16" aria-hidden="true" />
          Previous item
        </button>
        <button type="button" @click="emit('step', 'next')">
          Next item
          <SkipForward :size="16" aria-hidden="true" />
        </button>
      </div>
      <button type="button" class="toggle" :aria-pressed="stepMode" @click="emit('toggle')">
        Step mode
      </button>
    </div>
    <p class="note">
      What a screen reader would say, reading the preview top to bottom. Real screen readers differ
      in wording.
    </p>
    <div v-if="stepMode" class="step-controls">
      <p class="note">
        Move through the preview like a screen reader user. The current item is outlined in the
        preview.
      </p>
      <div role="group" aria-label="Step controls" class="button-row">
        <button
          v-for="button in KEY_BUTTONS"
          :key="button.label"
          type="button"
          @click="emit('step', button.action)"
        >
          {{ button.label }}
        </button>
      </div>
      <p class="spoken">
        <span class="label">Last spoken:</span>
        <span aria-live="polite" class="spoken-text">{{ spoken }}</span>
      </p>
    </div>
    <p v-if="pending" class="note">Reading the preview…</p>
    <ol v-else ref="list" class="transcript" tabindex="0" aria-label="Transcript">
      <li
        v-for="(phrase, index) in phrases"
        :key="index"
        :class="{ speaking: isSpeaking(index) }"
        :aria-current="isSpeaking(index) ? 'true' : undefined"
      >
        <span class="phrase">{{ phrase }}</span>
        <span v-if="isSpeaking(index)" class="speaking-label">Speaking</span>
      </li>
    </ol>
  </section>
</template>
