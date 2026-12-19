<script setup lang="ts">
import { Eye, RotateCcw } from '@lucide/vue'
import { useElementSize } from '@vueuse/core'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import type { Exercise } from '@/content/types'
import { useAppContext } from '@/keys'
import { exerciseKey } from '@/progress'
import type { CheckProgress } from '@/views/progress-types'
import ChecklistPanel from './ChecklistPanel.vue'
import CodeEditor from './CodeEditor.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import PreviewPanel from './PreviewPanel.vue'
import SolutionDialog from './SolutionDialog.vue'
import TranscriptPanel from './TranscriptPanel.vue'
import TreePanel from './TreePanel.vue'
import SplitHandle from './SplitHandle.vue'
import { useExerciseSession } from './useExerciseSession'
import { usePaneSizes } from './usePaneSizes'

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
  heard,
  liveTree,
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

/** The task as plain paragraphs: the editor shows it as a comment, not as HTML. */
function plainText(html: string): string[] {
  const body = new DOMParser().parseFromString(html, 'text/html').body
  const blocks = [...body.children].map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim())
  const text = blocks.length ? blocks : [(body.textContent ?? '').trim()]
  return text.filter(Boolean)
}
const task = plainText(props.exercise.introHtml)

// Pane sizes: stored in percent, kept between the limits that leave every pane usable.
const { layout, set } = usePaneSizes()
const columns = ref<HTMLElement | null>(null)
const theoryCol = ref<HTMLElement | null>(null)
const previewCol = ref<HTMLElement | null>(null)
const { width } = useElementSize(columns)
const { height: theoryHeight } = useElementSize(theoryCol)
const { height: previewHeight } = useElementSize(previewCol)

const EDITOR_MIN = 340
const THEORY_MIN = 260
const PREVIEW_MIN = 280
const CHECKS_MIN = 120
const SLIDE_MIN = 200
const STAGE_MIN = 140
const GUIDE_MIN = 150
const TREE_MIN = 96
const TREE_HEAD = 44

function percent(pixels: number, total: number): number {
  return total > 0 ? (pixels / total) * 100 : 0
}
function between(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

const theoryMin = computed(() => percent(THEORY_MIN, width.value))
const previewMin = computed(() => percent(PREVIEW_MIN, width.value))
const editorMin = computed(() => percent(EDITOR_MIN, width.value))
const previewMax = computed(() => 100 - layout.theory - editorMin.value)
const previewSize = computed(() => between(layout.preview, previewMin.value, previewMax.value))
const theoryMax = computed(() => 100 - previewSize.value - editorMin.value)
const theorySize = computed(() => between(layout.theory, theoryMin.value, theoryMax.value))

const checksMin = computed(() => percent(CHECKS_MIN, theoryHeight.value))
const checksMax = computed(() => 100 - percent(SLIDE_MIN, theoryHeight.value))
const checksSize = computed(() => between(layout.checks, checksMin.value, checksMax.value))

const stageMin = computed(() => percent(STAGE_MIN, previewHeight.value))
const stageMax = computed(
  () =>
    100 -
    percent(GUIDE_MIN, previewHeight.value) -
    (layout.treeOpen ? layout.tree : percent(TREE_HEAD, previewHeight.value)),
)
const stageSize = computed(() => between(layout.stage, stageMin.value, stageMax.value))
const treeMin = computed(() => percent(TREE_MIN, previewHeight.value))
const treeMax = computed(() => 100 - stageSize.value - percent(GUIDE_MIN, previewHeight.value))
const treeSize = computed(() => between(layout.tree, treeMin.value, treeMax.value))

const vars = computed(() => ({
  '--theory': `${theorySize.value}%`,
  '--preview': `${previewSize.value}%`,
  '--checks': `${checksSize.value}%`,
  '--stage': `${stageSize.value}%`,
  '--tree': `${treeSize.value}%`,
}))

// Opening or closing the tree animates the pane's size. Dragging the splitter must not, so the
// transition only applies while this flag is set (one duration after a toggle).
const treeAnimating = ref(false)
let treeTimer: ReturnType<typeof setTimeout> | undefined
function setTreeOpen(open: boolean): void {
  treeAnimating.value = true
  set('treeOpen', open)
  clearTimeout(treeTimer)
  treeTimer = setTimeout(() => (treeAnimating.value = false), 220)
}
onBeforeUnmount(() => clearTimeout(treeTimer))

const solutionOpen = ref(false)
const solutionButton = ref<InstanceType<typeof Button> | null>(null)

/** The solution dialog is not opened by a trigger, so it hands focus back to Show solution itself. */
function focusSolutionButton(): void {
  const opener = solutionButton.value?.$el as HTMLElement | undefined
  opener?.focus()
}

async function reset(): Promise<void> {
  code.value = { ...props.exercise.starter }
  progress.resetCode(key, code.value, starterHash)
  await nextTick()
  runNow()
}
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col max-[1099px]:block">
    <div
      ref="columns"
      data-testid="columns"
      class="flex min-h-0 flex-1 max-[1099px]:block"
      :style="vars"
    >
      <div
        id="pane-theory"
        ref="theoryCol"
        class="flex min-h-0 min-w-65 flex-[0_0_var(--theory)] flex-col max-[1099px]:flex-none max-[1099px]:min-w-0 max-[1099px]:[&>*+*]:border-t max-[1099px]:[&>*+*]:border-border"
      >
        <div
          class="flex min-h-0 flex-1 basis-0 flex-col overflow-hidden max-[1099px]:flex-none max-[1099px]:overflow-visible"
        >
          <slot name="theory" />
        </div>
        <SplitHandle
          orientation="horizontal"
          edge="end"
          label="Resize slide and checks"
          controls="pane-checks"
          :model-value="checksSize"
          :min="checksMin"
          :max="checksMax"
          @update:model-value="set('checks', $event)"
        />
        <div
          id="pane-checks"
          class="flex min-h-0 flex-[0_0_var(--checks)] flex-col max-[1099px]:flex-none"
        >
          <ChecklistPanel
            :result="result"
            :summary="summary"
            :complete="complete"
            :failure="failure"
          />
        </div>
      </div>
      <SplitHandle
        orientation="vertical"
        label="Resize slide column and editor"
        controls="pane-theory"
        :model-value="theorySize"
        :min="theoryMin"
        :max="theoryMax"
        @update:model-value="set('theory', $event)"
      />
      <div
        class="flex min-h-0 min-w-85 flex-[1_1_0] flex-col gap-3 max-[1099px]:flex-none max-[1099px]:min-w-0 max-[1099px]:border-t max-[1099px]:border-border max-[1099px]:[&>*+*]:border-t max-[1099px]:[&>*+*]:border-border"
      >
        <div
          v-if="stale"
          class="flex flex-none flex-wrap items-center gap-x-4 gap-y-2 rounded-sm border border-banner-line bg-banner-bg px-4 py-2 text-banner-text"
          role="group"
          aria-label="Lesson updated"
        >
          <p class="m-0 text-sm">
            This exercise changed after you saved your code. Your saved code is shown. To start from
            the new starter, reset it.
          </p>
          <ConfirmDialog
            title="Reset to the new starter?"
            description="Your saved code for this exercise is replaced with the new starter code."
            confirm-label="Reset"
            @confirm="reset"
          >
            <Button variant="outline">Reset to the new starter</Button>
          </ConfirmDialog>
        </div>
        <CodeEditor v-model="code" :has-js="hasJs" :task="task">
          <div class="flex flex-wrap gap-2">
            <ConfirmDialog
              title="Show the solution?"
              description="You see it next to your code. Your own code stays as it is."
              confirm-label="Show solution"
              @confirm="solutionOpen = true"
            >
              <Button ref="solutionButton" variant="outline">
                <Eye aria-hidden="true" />
                Show solution
              </Button>
            </ConfirmDialog>
            <ConfirmDialog
              title="Reset to the starter code?"
              description="Your changes to this exercise are lost."
              confirm-label="Reset"
              @confirm="reset"
            >
              <Button variant="outline">
                <RotateCcw aria-hidden="true" />
                Reset
              </Button>
            </ConfirmDialog>
          </div>
        </CodeEditor>
      </div>
      <SplitHandle
        orientation="vertical"
        edge="end"
        label="Resize editor and preview"
        controls="pane-preview"
        :model-value="previewSize"
        :min="previewMin"
        :max="previewMax"
        @update:model-value="set('preview', $event)"
      />
      <div
        id="pane-preview"
        ref="previewCol"
        class="flex min-h-0 min-w-70 flex-[0_0_var(--preview)] flex-col max-[1099px]:flex-none max-[1099px]:min-w-0 max-[1099px]:border-t max-[1099px]:border-border max-[1099px]:[&>*+*]:border-t max-[1099px]:[&>*+*]:border-border"
      >
        <div
          id="pane-stage"
          class="flex min-h-0 flex-[0_0_var(--stage)] flex-col max-[1099px]:flex-none"
        >
          <PreviewPanel ref="previewPanel" :errors="errors" />
        </div>
        <SplitHandle
          orientation="horizontal"
          label="Resize preview and guide"
          controls="pane-stage"
          :model-value="stageSize"
          :min="stageMin"
          :max="stageMax"
          @update:model-value="set('stage', $event)"
        />
        <div class="flex min-h-0 flex-1 basis-0 flex-col max-[1099px]:flex-none">
          <TranscriptPanel
            :phrases="result?.transcript ?? []"
            :heard="heard"
            :pending="result === null"
            :step-mode="stepMode"
            :spoken="spoken"
            @toggle="setStepMode(!stepMode)"
            @step="step"
          />
        </div>
        <SplitHandle
          v-if="layout.treeOpen"
          orientation="horizontal"
          edge="end"
          label="Resize guide and accessibility tree"
          controls="pane-tree"
          :model-value="treeSize"
          :min="treeMin"
          :max="treeMax"
          @update:model-value="set('tree', $event)"
        />
        <div
          id="pane-tree"
          class="min-h-0 flex-[0_0_2.75rem] overflow-hidden data-[open=true]:flex-[0_0_var(--tree)] data-[animating=true]:transition-[flex-basis] data-[animating=true]:duration-(--duration) data-[animating=true]:ease-standard max-[1099px]:flex-none max-[1099px]:data-[open=true]:flex-none max-[1099px]:data-[open=true]:overflow-visible"
          :data-open="layout.treeOpen"
          :data-animating="treeAnimating"
        >
          <TreePanel
            :nodes="(stepMode ? liveTree : null) ?? result?.tree ?? []"
            :pending="result === null"
            :open="layout.treeOpen"
            @update:open="setTreeOpen"
          />
        </div>
      </div>
    </div>
    <div
      class="sr-only"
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
      @close="solutionOpen = false"
      @closed="focusSolutionButton"
    />
  </div>
</template>
