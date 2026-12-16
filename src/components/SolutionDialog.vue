<script setup lang="ts">
import { diffLines } from 'diff'
import { computed, nextTick, ref, watch } from 'vue'
import type { ExerciseCode } from '@/content/types'

const props = defineProps<{
  open: boolean
  learner: ExerciseCode
  solution: ExerciseCode
  /** Show a JavaScript diff as well. */
  hasJs: boolean
}>()
const emit = defineEmits<{ close: [] }>()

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

const dialog = ref<HTMLDialogElement | null>(null)

watch(
  () => props.open,
  async (open) => {
    await nextTick()
    if (open && !dialog.value?.open) dialog.value?.showModal()
    if (!open && dialog.value?.open) dialog.value.close()
  },
  { flush: 'post' },
)
</script>

<template>
  <dialog
    ref="dialog"
    class="solution-dialog"
    aria-labelledby="solution-title"
    @close="emit('close')"
  >
    <template v-if="open">
      <h2 id="solution-title">Solution compared with your code</h2>
      <p>
        Lines marked + are only in the solution, lines marked − are only in your code. Your code in
        the editor has not changed.
      </p>
      <section
        v-for="section in sections"
        :key="section.title"
        :aria-label="`${section.title} diff`"
      >
        <h3>{{ section.title }}</h3>
        <ul class="diff">
          <li v-for="(line, index) in section.lines" :key="index" :class="`diff-${line.kind}`">
            <span class="diff-mark" aria-hidden="true">{{ MARKS[line.kind] }}</span>
            <span v-if="line.kind !== 'same'" class="visually-hidden"
              >{{ WORDS[line.kind] }}:
            </span>
            <code>{{ line.text }}</code>
          </li>
        </ul>
      </section>
      <button type="button" class="primary" @click="emit('close')">Close</button>
    </template>
  </dialog>
</template>
