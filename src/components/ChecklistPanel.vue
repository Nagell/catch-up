<script setup lang="ts">
import { Check, Circle } from '@lucide/vue'
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import type { CheckOutcome, RunResult } from '@/engine/run'

defineProps<{
  result: RunResult | null
  summary: string
  complete: boolean
  failure: string
}>()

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
  <section class="side-panel checks-panel" aria-labelledby="checklist-heading">
    <h2 id="checklist-heading" class="pane-head">Checks</h2>
    <div class="pane-body" role="group" tabindex="0" aria-label="Check results">
      <p v-if="failure" class="note">Could not analyse the code: {{ failure }}</p>
      <p v-if="!result" class="note">Running checks…</p>
      <template v-else>
        <p class="summary visually-hidden">{{ summary }}</p>
        <ul class="checks">
          <li
            v-for="check in result.checks"
            :key="check.id"
            :class="check.passed ? 'passed' : 'failing'"
          >
            <span class="icon" aria-hidden="true">
              <Check v-if="check.passed" :size="14" :stroke-width="3" />
              <Circle v-else :size="14" :stroke-width="3" />
            </span>
            <span class="check-label">{{ check.label }}</span>
            <span class="check-side">
              <span class="status">{{ check.passed ? 'Passed' : 'Not yet' }}</span>
              <Button
                v-if="!check.passed"
                variant="outline"
                size="sm"
                :aria-expanded="openHints.has(check.id)"
                :aria-controls="hintId(check)"
                @click="toggleHint(check.id)"
              >
                Hint<span class="visually-hidden"> for: {{ check.label }}</span>
              </Button>
            </span>
            <div
              v-if="!check.passed"
              v-show="openHints.has(check.id)"
              :id="hintId(check)"
              class="hint-text"
            >
              <p>{{ check.hint }}</p>
              <p v-if="check.message" class="muted">{{ check.message }}</p>
            </div>
          </li>
        </ul>
        <p v-if="complete" class="complete">Exercise complete. Every check passes.</p>
        <template v-if="result.tips.length">
          <h3>Tips</h3>
          <ul class="tips">
            <li v-for="tip in result.tips" :key="tip.message">{{ tip.message }}</li>
          </ul>
        </template>
      </template>
    </div>
  </section>
</template>
