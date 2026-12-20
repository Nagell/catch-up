<script setup lang="ts">
import { Check } from '@lucide/vue'
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import type { CheckOutcome, RunResult } from '@/engine/run'
import { useScrollFade } from './useScrollFade'

defineProps<{
  result: RunResult | null
  summary: string
  complete: boolean
  failure: string
}>()

const scroller = ref<HTMLElement | null>(null)
const { moreBelow } = useScrollFade(scroller)

const openHints = ref(new Set<string>())

function toggleHint(id: string): void {
  const next = new Set(openHints.value)
  if (!next.delete(id)) next.add(id)
  openHints.value = next
}

function hintId(check: CheckOutcome): string {
  return `hint-${check.id}`
}
</script>

<template>
  <section
    class="flex min-h-0 flex-1 flex-col max-[1099px]:flex-none"
    aria-labelledby="checklist-heading"
  >
    <h2 id="checklist-heading" class="pane-head">Checks</h2>
    <div class="relative flex min-h-0 flex-1 basis-0 flex-col max-[1099px]:flex-none">
      <div
        ref="scroller"
        class="focus-ring-inset min-h-0 flex-1 overflow-auto p-4 max-[1099px]:flex-none max-[1099px]:overflow-visible"
        role="group"
        tabindex="0"
        aria-label="Check results"
      >
        <p v-if="failure" class="m-0 text-sm text-muted-foreground">
          Could not analyse the code: {{ failure }}
        </p>
        <p v-if="!result" class="m-0 text-sm text-muted-foreground">Running checks…</p>
        <template v-else>
          <p class="sr-only">{{ summary }}</p>
          <ul class="m-0 flex list-none flex-col p-0">
            <li
              v-for="check in result.checks"
              :key="check.id"
              class="grid min-h-[3.125rem] grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b border-border py-2 text-sm leading-[1.4] last:border-b-0"
            >
              <!-- The status is the icon: a green tick when passed, an empty circle when not. The words stay for screen readers. -->
              <span
                class="grid size-5 place-items-center rounded-full border transition-colors duration-(--duration) ease-standard"
                :class="
                  check.passed
                    ? 'border-pass bg-pass text-primary-foreground'
                    : 'border-input bg-transparent text-muted-foreground'
                "
                aria-hidden="true"
              >
                <Check v-if="check.passed" :size="14" :stroke-width="3" />
              </span>
              <span :class="check.passed ? 'col-span-2' : ''">
                <span>{{ check.label }}</span>
                {{ ' ' }}
                <span class="sr-only">{{ check.passed ? 'Passed' : 'Not yet' }}</span>
              </span>
              <Button
                v-if="!check.passed"
                variant="outline"
                size="sm"
                :aria-expanded="openHints.has(check.id)"
                :aria-controls="hintId(check)"
                @click="toggleHint(check.id)"
              >
                Hint<span class="sr-only"> for: {{ check.label }}</span>
              </Button>
              <Transition
                enter-active-class="animate-in fade-in-0 duration-(--duration) ease-standard"
              >
                <div
                  v-if="!check.passed"
                  v-show="openHints.has(check.id)"
                  :id="hintId(check)"
                  class="col-span-2 col-start-2 rounded-sm bg-muted p-2"
                >
                  <p class="m-0">{{ check.hint }}</p>
                  <p v-if="check.message" class="m-0 text-muted-foreground">{{ check.message }}</p>
                </div>
              </Transition>
            </li>
          </ul>
          <p
            v-if="complete"
            class="m-0 mt-2 animate-in rounded-sm bg-pass-tint px-3 py-2 text-sm font-semibold text-pass-text duration-(--duration) ease-standard fade-in-0"
          >
            Exercise complete. Every check passes.
          </p>
          <template v-if="result.tips.length">
            <h3 class="mt-4 mb-1 text-sm font-semibold text-heading">Tips</h3>
            <ul class="m-0 list-disc ps-5 text-sm">
              <li v-for="tip in result.tips" :key="tip.message">{{ tip.message }}</li>
            </ul>
          </template>
        </template>
      </div>
      <div class="scroll-fade" :data-visible="moreBelow || undefined" aria-hidden="true" />
    </div>
  </section>
</template>
