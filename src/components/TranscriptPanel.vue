<script setup lang="ts">
import { SkipBack, SkipForward } from '@lucide/vue'
import { computed, nextTick, ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import type { StepAction } from './useExerciseSession'

const props = defineProps<{
  /** The read-through of the whole preview. */
  phrases: string[]
  /** What was announced in step mode, oldest first. */
  heard: string[]
  stepMode: boolean
  /** Last phrase spoken in step mode. */
  spoken: string
  /** True until the first result is in. */
  pending: boolean
}>()
const emit = defineEmits<{ toggle: []; step: [action: StepAction] }>()

/** Step mode lists what was actually announced; otherwise the full read-through. */
const rows = computed(() => (props.stepMode ? props.heard : props.phrases))

function isSpeaking(index: number): boolean {
  return props.stepMode && index === rows.value.length - 1
}

const list = ref<HTMLElement | null>(null)

// Keep the newest phrase in view inside the scrolling list.
watch(
  () => (props.stepMode ? props.heard.length : -1),
  async () => {
    await nextTick()
    list.value?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
  },
)
</script>

<template>
  <section class="guide" :class="{ stepping: stepMode }" aria-labelledby="transcript-heading">
    <div class="guide-bar">
      <h2 id="transcript-heading">Screen reader guide</h2>
      <button type="button" class="toggle" :aria-pressed="stepMode" @click="emit('toggle')">
        Step mode
      </button>
    </div>
    <div v-if="stepMode" role="group" aria-label="Move the reader" class="guide-moves">
      <Button variant="outline" @click="emit('step', 'previous')">
        <SkipBack aria-hidden="true" />
        Previous item
      </Button>
      <Button variant="outline" @click="emit('step', 'next')">
        Next item
        <SkipForward aria-hidden="true" />
      </Button>
    </div>
    <p v-if="!stepMode" class="note">
      What a screen reader would say, reading the preview top to bottom. Real screen readers differ
      in wording.
    </p>
    <p v-else class="note">
      Click or Tab into the preview and use it with your keyboard. Next and Previous item read text
      you cannot focus.
    </p>
    <p v-if="stepMode" class="visually-hidden" aria-live="polite">
      <span class="spoken-text">{{ spoken }}</span>
    </p>
    <p v-if="pending" class="note">Reading the preview…</p>
    <ol v-else ref="list" class="transcript" tabindex="0" aria-label="Transcript">
      <li
        v-for="(phrase, index) in rows"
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
