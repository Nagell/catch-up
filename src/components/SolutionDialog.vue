<script setup lang="ts">
import { diffLines } from 'diff'
import { computed } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { ExerciseCode } from '@/content/types'

const props = defineProps<{
  open: boolean
  learner: ExerciseCode
  solution: ExerciseCode
  /** Show a JavaScript diff as well. */
  hasJs: boolean
}>()
const emit = defineEmits<{ close: []; closed: [] }>()

interface DiffLine {
  kind: 'added' | 'removed' | 'same'
  text: string
}

interface DiffSection {
  title: string
  lines: DiffLine[]
}

function lineDiff(from: string, to: string): DiffLine[] {
  return diffLines(from, to).flatMap((part) => {
    const kind = part.added ? 'added' : part.removed ? 'removed' : 'same'
    return part.value
      .replace(/\n$/, '')
      .split('\n')
      .map((text) => ({ kind, text }) satisfies DiffLine)
  })
}

const sections = computed<DiffSection[]>(() => {
  const result = [{ title: 'HTML', lines: lineDiff(props.learner.html, props.solution.html) }]
  if (props.hasJs)
    result.push({ title: 'JavaScript', lines: lineDiff(props.learner.js, props.solution.js) })
  return result
})

const MARKS = { added: '+', removed: '−', same: '' } as const
const WORDS = { added: 'added', removed: 'removed', same: '' } as const
const LINE_CLASS = {
  added: 'bg-added-bg text-added-text',
  removed: 'bg-removed-bg text-removed-text',
  same: '',
} as const
</script>

<template>
  <Dialog :open="open" @update:open="(value) => !value && emit('close')">
    <!-- Our own Close button sits in the footer; focus goes back to the opener through `closed`. -->
    <DialogContent
      :show-close-button="false"
      class="flex max-h-[90dvh] flex-col overscroll-contain sm:max-w-3xl"
      @close-auto-focus.prevent="emit('closed')"
    >
      <DialogHeader class="flex-none">
        <DialogTitle>Solution compared with your code</DialogTitle>
        <DialogDescription>
          Lines marked + are only in the solution, lines marked − are only in your code. Your code
          in the editor has not changed.
        </DialogDescription>
      </DialogHeader>
      <div class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
        <section
          v-for="section in sections"
          :key="section.title"
          :aria-label="`${section.title} diff`"
        >
          <h3 class="m-0 mb-1 text-[0.9375rem] font-semibold text-heading">{{ section.title }}</h3>
          <ul
            class="m-0 list-none overflow-x-auto rounded-sm border border-border p-0 py-2 font-mono text-code whitespace-pre-wrap [&_code]:text-[1em]"
          >
            <li
              v-for="(line, index) in section.lines"
              :key="index"
              class="flex gap-2 px-2"
              :class="LINE_CLASS[line.kind]"
            >
              <span class="w-4 flex-none font-semibold" aria-hidden="true">{{
                MARKS[line.kind]
              }}</span>
              <span v-if="line.kind !== 'same'" class="sr-only">{{ WORDS[line.kind] }}: </span>
              <code>{{ line.text }}</code>
            </li>
          </ul>
        </section>
      </div>
      <DialogFooter class="flex-none">
        <DialogClose as-child>
          <Button variant="outline">Close</Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
