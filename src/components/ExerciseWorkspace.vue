<script setup lang="ts">
import { Eye, RotateCcw } from '@lucide/vue'
import { computed, nextTick, ref, watch } from 'vue'
import type { Exercise } from '@/content/types'
import { useAppContext } from '@/keys'
import { exerciseKey } from '@/progress'
import type { CheckProgress } from '@/views/progress-types'
import ChecklistPanel from './ChecklistPanel.vue'
import CodeEditor from './CodeEditor.vue'
import PreviewPanel from './PreviewPanel.vue'
import SolutionDialog from './SolutionDialog.vue'
import TranscriptPanel from './TranscriptPanel.vue'
import TreePanel from './TreePanel.vue'
import WallLabel from './WallLabel.vue'
import { useExerciseSession } from './useExerciseSession'

const props = defineProps<{ courseId: string; lessonId: string; exercise: Exercise }>()
const emit = defineEmits<{ progress: [value: CheckProgress | null] }>()

const { progress, safe } = useAppContext()
const key = exerciseKey(props.courseId, props.lessonId, props.exercise.id)
const starterHash = props.exercise.starterHash

const saved = computed(() => progress.getExercise(key))
const code = ref({ ...(saved.value?.code ?? props.exercise.starter) })
const hasJs = props.exercise.starter.js.trim() !== '' || props.exercise.solution.js.trim() !== ''
const stale = computed(() => saved.value !== undefined && saved.value.starterHash !== starterHash)

const previewPanel = ref<InstanceType<typeof PreviewPanel> | null>(null)
const preview = computed(() => previewPanel.value?.iframe ?? null)

const {
  result,
  errors,
  failure,
  announcement,
  summary,
  complete,
  stepMode,
  spoken,
  spokenIndex,
  current,
  runNow,
  setStepMode,
  step,
} = useExerciseSession({
  code,
  checks: props.exercise.checks,
  safe,
  preview,
  onComplete: (checked) => progress.markDone(key, checked, starterHash),
})

// The header of the lesson screen shows the counts; null until the first run.
watch(
  [result, complete],
  ([run, done]) =>
    emit(
      'progress',
      run
        ? {
            passed: run.checks.filter((c) => c.passed).length,
            total: run.checks.length,
            complete: done,
          }
        : null,
    ),
  { immediate: true },
)

watch(code, (value) => progress.saveCode(key, value, starterHash), { deep: true })

const solutionOpen = ref(false)
const solutionButton = ref<HTMLButtonElement | null>(null)

function showSolution(): void {
  if (window.confirm('Show the solution? Your own code stays as it is.')) solutionOpen.value = true
}

function closeSolution(): void {
  solutionOpen.value = false
  solutionButton.value?.focus()
}

async function reset(): Promise<void> {
  if (!window.confirm('Reset to the starter code? Your changes to this exercise are lost.')) return
  code.value = { ...props.exercise.starter }
  progress.resetCode(key, code.value, starterHash)
  await nextTick()
  runNow()
}
</script>

<template>
  <div class="workspace">
    <div class="panes">
      <div v-if="stale" class="notice" role="group" aria-label="Lesson updated">
        <p>
          This exercise changed after you saved your code. Your saved code is shown. To start from
          the new starter, reset it.
        </p>
        <button type="button" @click="reset">Reset to the new starter</button>
      </div>
      <section class="pane pane-editor" aria-labelledby="editor-heading">
        <h2 id="editor-heading" class="visually-hidden">Code editor</h2>
        <CodeEditor v-model="code" :has-js="hasJs">
          <div class="button-row">
            <button ref="solutionButton" type="button" @click="showSolution">
              <Eye :size="16" aria-hidden="true" />
              Show solution
            </button>
            <button type="button" @click="reset">
              <RotateCcw :size="16" aria-hidden="true" />
              Reset
            </button>
          </div>
        </CodeEditor>
      </section>
      <div class="stage">
        <div class="stage-left">
          <PreviewPanel ref="previewPanel" :errors="errors" />
          <WallLabel :node="current" :step-mode="stepMode" />
        </div>
        <TranscriptPanel
          :phrases="result?.transcript ?? []"
          :pending="result === null"
          :step-mode="stepMode"
          :spoken="spoken"
          :speaking-index="spokenIndex"
          @toggle="setStepMode(!stepMode)"
          @step="step"
        />
      </div>
    </div>
    <div class="side">
      <ChecklistPanel :result="result" :summary="summary" :complete="complete" :failure="failure" />
      <TreePanel :nodes="result?.tree ?? []" :pending="result === null" />
    </div>
    <div
      class="visually-hidden"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      data-testid="check-announcement"
    >
      {{ announcement }}
    </div>
    <SolutionDialog
      :open="solutionOpen"
      :learner="code"
      :solution="exercise.solution"
      :has-js="hasJs"
      @close="closeSolution"
    />
  </div>
</template>
