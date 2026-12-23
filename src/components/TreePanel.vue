<script setup lang="ts">
import { ChevronDown, ChevronRight } from '@lucide/vue'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import type { AccessibleNode } from '@/engine/contract'
import { ref } from 'vue'
import { useScrollFade } from './useScrollFade'

defineProps<{ nodes: readonly AccessibleNode[]; pending: boolean; open: boolean }>()
const emit = defineEmits<{ 'update:open': [open: boolean] }>()

const scroller = ref<HTMLElement | null>(null)
const { moreBelow } = useScrollFade(scroller)
</script>

<template>
  <Collapsible
    as="section"
    class="group/tree flex h-full flex-col"
    :open="open"
    aria-labelledby="tree-heading"
    @update:open="emit('update:open', $event)"
  >
    <!-- Same header open and closed: 44 px, a line below it while open (the splitter line sits above), a line above it while closed. -->
    <h2
      id="tree-heading"
      class="pane-head relative z-3 p-0 group-data-[state=closed]/tree:border-t group-data-[state=closed]/tree:border-b-0"
    >
      <CollapsibleTrigger
        class="focus-ring-inset flex min-h-10.5 flex-1 self-stretch cursor-pointer items-center gap-2 px-4 text-start text-[0.9375rem] font-semibold text-heading transition-colors duration-(--duration-fast) ease-standard hover:bg-foreground/12 active:bg-foreground/22"
      >
        <component :is="open ? ChevronDown : ChevronRight" :size="16" aria-hidden="true" />
        Accessibility tree
      </CollapsibleTrigger>
    </h2>
    <!-- Desktop: the pane grows (ExerciseWorkspace) while the content fades. Phones: the content grows in height. -->
    <CollapsibleContent
      class="relative flex min-h-0 flex-1 flex-col overflow-hidden duration-(--duration) ease-standard data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 max-[1099px]:max-h-80 max-[1099px]:flex-none max-[1099px]:data-[state=closed]:animate-collapsible-up max-[1099px]:data-[state=open]:animate-collapsible-down"
    >
      <div ref="scroller" class="min-h-0 flex-1 overflow-auto p-4">
        <p class="m-0 mb-2 text-sm text-muted-foreground">
          Role, name, description and states the browser exposes for the preview.
        </p>
        <p v-if="pending" class="m-0 text-sm text-muted-foreground">Reading the preview…</p>
        <p v-else-if="nodes.length === 0" class="m-0 text-sm text-muted-foreground">
          No accessible elements.
        </p>
        <ul
          v-else
          class="m-0 list-none p-0 font-mono text-code leading-[1.6]"
          aria-label="Accessible elements"
        >
          <li
            v-for="(node, index) in nodes"
            :key="index"
            class="wrap-anywhere"
            :style="{ paddingInlineStart: `${node.depth}rem` }"
          >
            <strong class="me-1 text-heading">{{ node.role }}</strong>
            <span v-if="node.name">"{{ node.name }}"</span>
            <span v-else class="text-muted-foreground">(no name)</span>
            <span v-if="node.description" class="ms-1 inline-block text-muted-foreground"
              >description: "{{ node.description }}"</span
            >
            <span
              v-for="(value, state) in node.states"
              :key="state"
              class="ms-1 inline-block text-muted-foreground"
              >{{ state }}: {{ value }}</span
            >
          </li>
        </ul>
      </div>
      <div class="scroll-fade" :data-visible="moreBelow || undefined" aria-hidden="true" />
    </CollapsibleContent>
  </Collapsible>
</template>
