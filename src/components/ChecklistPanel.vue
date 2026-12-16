<script setup lang="ts">
import { ref } from 'vue'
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
  <section class="panel" aria-labelledby="checklist-heading">
    <h3 id="checklist-heading">Checklist</h3>
    <p v-if="failure" class="note">Could not analyse the code: {{ failure }}</p>
    <p v-if="!result" class="note">Running checks…</p>
    <template v-else>
      <p class="summary">{{ summary }}</p>
      <ul class="checks">
        <li
          v-for="check in result.checks"
          :key="check.id"
          :class="check.passed ? 'passed' : 'failing'"
        >
          <span class="icon" aria-hidden="true">{{ check.passed ? '✓' : '○' }}</span>
          <span class="check-label">{{ check.label }}</span>
          <span class="status">{{ check.passed ? 'Passed' : 'Not yet' }}</span>
          <template v-if="!check.passed">
            <button
              type="button"
              class="hint-button"
              :aria-expanded="openHints.has(check.id)"
              :aria-controls="hintId(check)"
              @click="toggleHint(check.id)"
            >
              Hint<span class="visually-hidden"> for: {{ check.label }}</span>
            </button>
            <div v-show="openHints.has(check.id)" :id="hintId(check)" class="hint-text">
              <p>{{ check.hint }}</p>
              <p v-if="check.message" class="muted">{{ check.message }}</p>
            </div>
          </template>
        </li>
      </ul>
      <p v-if="complete" class="complete">Exercise complete. Every check passes.</p>
      <template v-if="result.tips.length">
        <h4>Tips</h4>
        <ul class="tips">
          <li v-for="tip in result.tips" :key="tip.message">{{ tip.message }}</li>
        </ul>
      </template>
    </template>
  </section>
</template>
