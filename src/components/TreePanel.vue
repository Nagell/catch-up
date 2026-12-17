<script setup lang="ts">
import type { AccessibleNode } from '@/engine/contract'

defineProps<{ nodes: readonly AccessibleNode[]; pending: boolean }>()
</script>

<template>
  <section class="side-panel tree-panel" aria-labelledby="tree-heading">
    <h2 id="tree-heading">Accessibility tree</h2>
    <p class="note">Role, name, description and states the browser exposes for the preview.</p>
    <p v-if="pending" class="note">Reading the preview…</p>
    <p v-else-if="nodes.length === 0" class="note">No accessible elements.</p>
    <ul v-else class="tree" aria-label="Accessible elements">
      <li
        v-for="(node, index) in nodes"
        :key="index"
        :style="{ paddingInlineStart: `${node.depth}rem` }"
      >
        <strong class="role">{{ node.role }}</strong>
        <span v-if="node.name" class="name">"{{ node.name }}"</span>
        <span v-else class="muted">(no name)</span>
        <span v-if="node.description" class="description"
          >description: "{{ node.description }}"</span
        >
        <span v-for="(value, state) in node.states" :key="state" class="state"
          >{{ state }}: {{ value }}</span
        >
      </li>
    </ul>
  </section>
</template>
