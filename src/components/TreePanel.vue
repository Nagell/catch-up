<script setup lang="ts">
import { ChevronDown, ChevronRight } from '@lucide/vue'
import type { AccessibleNode } from '@/engine/contract'

defineProps<{ nodes: readonly AccessibleNode[]; pending: boolean; open: boolean }>()
const emit = defineEmits<{ 'update:open': [open: boolean] }>()
</script>

<template>
  <section class="side-panel tree-panel" aria-labelledby="tree-heading">
    <h2 id="tree-heading" class="pane-head">
      <button
        type="button"
        class="disclosure"
        :aria-expanded="open"
        aria-controls="tree-body"
        @click="emit('update:open', !open)"
      >
        <component :is="open ? ChevronDown : ChevronRight" :size="16" aria-hidden="true" />
        Accessibility tree
      </button>
    </h2>
    <div v-show="open" id="tree-body" class="tree-body">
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
    </div>
  </section>
</template>
