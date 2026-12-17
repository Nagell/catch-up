<script setup lang="ts">
import { computed } from 'vue'
import type { AccessibleNode } from '@/engine/contract'

const props = defineProps<{
  /** The element the reader is on, or null before any step. */
  node: AccessibleNode | null
  stepMode: boolean
}>()

/** "selected", "not selected", "level: 2": states the way a reader says them. */
const states = computed(() =>
  Object.entries(props.node?.states ?? {}).map(([name, value]) =>
    value === 'true' ? name : value === 'false' ? `not ${name}` : `${name}: ${value}`,
  ),
)

/** Position in a set, only when the markup gives it (aria-posinset and aria-setsize). */
const position = computed(() => {
  const el = props.node?.element
  const at = el?.getAttribute('aria-posinset')
  const of = el?.getAttribute('aria-setsize')
  return at && of ? `${at} of ${of}` : (at ?? '')
})

/** Ids named by aria-controls. */
const controls = computed(() => props.node?.element.getAttribute('aria-controls')?.trim() ?? '')

const empty = computed(() =>
  props.stepMode
    ? 'Press Next item to move the reader to the first element.'
    : 'Turn on step mode and step through the preview to inspect an element.',
)
</script>

<template>
  <section class="wall-label" aria-labelledby="wall-label-heading">
    <h2 id="wall-label-heading">Wall label</h2>
    <dl v-if="node">
      <dt>Role</dt>
      <dd class="mono">{{ node.role }}</dd>
      <dt>Name</dt>
      <dd v-if="node.name" class="mono">"{{ node.name }}"</dd>
      <dd v-else class="muted">(no name)</dd>
      <template v-if="node.description">
        <dt>Description</dt>
        <dd class="mono">"{{ node.description }}"</dd>
      </template>
      <dt>States</dt>
      <dd v-if="states.length" class="mono">{{ states.join(', ') }}</dd>
      <dd v-else class="muted">nothing yet</dd>
      <dt>Position</dt>
      <dd v-if="position" class="mono">{{ position }}</dd>
      <dd v-else class="muted">nothing yet</dd>
      <dt>Controls</dt>
      <dd v-if="controls" class="mono">{{ controls }}</dd>
      <dd v-else class="muted">nothing yet</dd>
    </dl>
    <p v-else class="note">{{ empty }}</p>
  </section>
</template>
