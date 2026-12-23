<script setup lang="ts">
import { SkipBack, SkipForward } from '@lucide/vue'
import { computed, nextTick, ref, watch } from 'vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Toggle } from '@/components/ui/toggle'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import type { StepAction } from './useExerciseSession'
import { useScrollFade } from './useScrollFade'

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
const { moreBelow } = useScrollFade(list)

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
  <section
    class="group/guide flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
    :data-stepping="stepMode"
    aria-labelledby="transcript-heading"
  >
    <div
      class="flex min-h-11 flex-none flex-wrap items-center gap-2 bg-bar-bg px-4 py-1 text-bar-text [--focus-ring:white]"
    >
      <h2 id="transcript-heading" class="m-0 mr-auto text-[0.9375rem] leading-[1.4] font-semibold">
        Screen reader guide
      </h2>
      <!-- Previous and Next item exist only in step mode; there is no reserved space for them. -->
      <TooltipProvider v-if="stepMode">
        <div role="group" aria-label="Move the reader" class="flex gap-2">
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="bar"
                size="icon"
                aria-label="Previous item"
                @click="emit('step', 'previous')"
              >
                <SkipBack aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Previous item</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="bar"
                size="icon"
                aria-label="Next item"
                @click="emit('step', 'next')"
              >
                <SkipForward aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Next item</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
      <Toggle variant="bar" :model-value="stepMode" @update:model-value="emit('toggle')">
        Step mode
      </Toggle>
    </div>
    <p
      v-if="!stepMode"
      class="m-0 flex-none px-4 pt-3 text-sm text-muted-foreground min-[1100px]:min-h-[3.2rem]"
    >
      What a screen reader would say, reading the preview top to bottom. Real screen readers differ
      in wording.
    </p>
    <p
      v-else
      class="m-0 flex-none px-4 pt-3 text-sm text-muted-foreground min-[1100px]:min-h-[3.2rem]"
    >
      Click or Tab into the preview and use your keyboard. Next and Previous item read text you
      cannot focus.
    </p>
    <p v-if="stepMode" class="sr-only" aria-live="polite">
      <span data-testid="spoken-text">{{ spoken }}</span>
    </p>
    <p v-if="pending" class="m-0 flex-none px-4 pt-3 text-sm text-muted-foreground">
      Reading the preview…
    </p>
    <!-- Desktop panes share the column height; stacked on a phone the list takes its content height, with room for several steps. -->
    <div v-else class="relative flex min-h-0 flex-1 basis-0 flex-col max-[1099px]:flex-none">
      <ol
        ref="list"
        class="focus-ring-inset m-0 flex min-h-12 flex-1 basis-0 list-none flex-col gap-0.5 overflow-y-auto p-2 [counter-reset:line] max-[1099px]:max-h-88 max-[1099px]:flex-none group-data-[stepping=true]/guide:max-[1099px]:min-h-56"
        tabindex="0"
        aria-label="Transcript"
      >
        <li
          v-for="(phrase, index) in rows"
          :key="index"
          class="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-2 rounded-sm px-2 py-1 font-mono text-code leading-normal outline-1 -outline-offset-1 outline-transparent transition-[background-color,outline-color,color] duration-(--duration) ease-standard [counter-increment:line] before:font-sans before:text-muted-foreground before:tabular-nums before:content-[counter(line)] aria-[current=true]:bg-orange-tint aria-[current=true]:font-medium aria-[current=true]:text-orange-tint-text aria-[current=true]:outline-orange aria-[current=true]:before:text-orange-tint-text"
          :aria-current="isSpeaking(index) ? 'true' : undefined"
        >
          <span>{{ phrase }}</span>
          <Badge v-if="isSpeaking(index)" variant="orange" class="font-sans font-semibold"
            >Speaking</Badge
          >
        </li>
      </ol>
      <div class="scroll-fade" :data-visible="moreBelow || undefined" aria-hidden="true" />
    </div>
  </section>
</template>
