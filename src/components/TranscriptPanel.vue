<script setup lang="ts">
import type { StepAction } from './useExerciseSession'

defineProps<{
  phrases: string[]
  stepMode: boolean
  /** Last phrase spoken in step mode. */
  spoken: string
  /** True until the first result is in. */
  pending: boolean
}>()
const emit = defineEmits<{ toggle: []; step: [action: StepAction] }>()

interface StepButton {
  label: string
  action: StepAction
}

const STEP_BUTTONS: StepButton[] = [
  { label: 'Next item', action: 'next' },
  { label: 'Previous item', action: 'previous' },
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
</script>

<template>
  <section class="panel" aria-labelledby="transcript-heading">
    <h3 id="transcript-heading">Screen reader</h3>
    <p class="note">
      What a screen reader would say, reading the preview top to bottom. Real screen readers differ
      in wording.
    </p>
    <button type="button" class="toggle" :aria-pressed="stepMode" @click="emit('toggle')">
      Step mode
    </button>
    <div v-if="stepMode" class="step-controls">
      <p class="note">
        Move through the preview like a screen reader user. The current item is outlined in the
        preview.
      </p>
      <div role="group" aria-label="Step controls" class="button-row">
        <button
          v-for="button in STEP_BUTTONS"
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
    <ol v-else class="transcript" aria-label="Transcript">
      <li v-for="(phrase, index) in phrases" :key="index">{{ phrase }}</li>
    </ol>
  </section>
</template>
