import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import type { Ref } from 'vue'
import type { ExerciseCode } from '@/content/types'
import type { Check } from '@/engine/contract'
import { renderFrame } from '@/engine/render'
import type { RenderedFrame } from '@/engine/render'
import { createStepper, isAbortError, runExercise } from '@/engine/run'
import { extractTree, nodeAt } from '@/engine/tree'
import type { AccessibleNode } from '@/engine/contract'
import type { RunResult, Stepper } from '@/engine/run'

/** What step mode can do: move the reading cursor or press a key. */
export type StepAction = 'next' | 'previous' | { key: string }

export interface ExerciseSessionOptions {
  code: Ref<ExerciseCode>
  checks: Check[]
  /** Skip the learner's JavaScript. */
  safe: boolean
  /** The visible preview iframe (null until mounted). */
  preview: Ref<HTMLIFrameElement | null>
  /** Pause after the last edit before the pipeline runs; default 400 ms. */
  debounceMs?: number
  /** Called after a run in which every check passed, with the code that was checked. */
  onComplete?: (code: ExerciseCode) => void
}

/**
 * Drives one exercise: after the code has been unchanged for `debounceMs` it
 * renders the visible preview, runs the engine and publishes the result. A new
 * edit aborts the run in flight. Step mode and runs share one queue, so step
 * mode always ends before a run and restarts from the top afterwards.
 */
export function useExerciseSession(options: ExerciseSessionOptions) {
  const debounceMs = options.debounceMs ?? 400
  const result = shallowRef<RunResult | null>(null)
  const errors = ref<string[]>([])
  const failure = ref('')
  const announcement = ref('')
  const stepMode = ref(false)
  const spoken = ref('')
  /** Position of the spoken phrase in the transcript, -1 when unknown. */
  const spokenIndex = ref(-1)
  /** The element the reader cursor is on (or ended on) in the visible preview. */
  const current = shallowRef<AccessibleNode | null>(null)

  let frame: RenderedFrame | undefined
  let stepper: Stepper | undefined
  let controller: AbortController | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let tail: Promise<unknown> = Promise.resolve()
  /** Set by edits and Reset; the run that follows announces its summary. Opening a lesson does not. */
  let announceNext = false

  const summary = computed(() => {
    const run = result.value
    if (!run) return ''
    const passed = run.checks.filter((c) => c.passed).length
    return passed === run.checks.length
      ? 'All checks pass — exercise complete'
      : `${passed} of ${run.checks.length} checks pass`
  })
  const complete = computed(
    () =>
      result.value !== null &&
      result.value.checks.length > 0 &&
      result.value.checks.every((c) => c.passed),
  )

  function enqueue<T>(job: () => Promise<T>): Promise<T> {
    const next = tail.then(job, job)
    tail = next.catch(() => undefined)
    return next
  }

  async function stopStepper(): Promise<void> {
    const current = stepper
    stepper = undefined
    await current?.stop()
  }

  /** Where `phrase` sits in the transcript: the match nearest the position the move should reach. */
  function locate(phrase: string, expected: number): number {
    const list = result.value?.transcript ?? []
    let best = -1
    list.forEach((item, index) => {
      if (
        item === phrase &&
        (best === -1 || Math.abs(index - expected) <= Math.abs(best - expected))
      )
        best = index
    })
    return best
  }

  /** The reader draws its cursor as a dashed black box; draw it in the app's orange instead. */
  function paintCursor(): void {
    const orange =
      getComputedStyle(document.documentElement).getPropertyValue('--orange').trim() || '#f28c28'
    frame?.doc.querySelectorAll<HTMLElement>('div[aria-hidden="true"]').forEach((el) => {
      if (!el.style.border.includes('dashed')) return
      el.style.border = `3px solid ${orange}`
      el.style.outline = '1.5px solid #0e3b43'
    })
  }

  /** Publish the phrase and cursor element after the reader moved. */
  function publish(phrase: string, expected: number): void {
    spoken.value = phrase
    spokenIndex.value = locate(phrase, expected)
    // The cursor lives in the visible frame, so read its tree there, not from the run result.
    const tree = frame && stepper ? extractTree(frame.doc.body) : []
    current.value = nodeAt(tree, stepper?.current() ?? null)
    paintCursor()
  }

  async function startStepper(): Promise<void> {
    await stopStepper()
    if (!frame) return
    stepper = createStepper(frame)
    const phrase = await stepper.start()
    paintCursor()
    spokenIndex.value = -1
    current.value = null
    spoken.value = phrase
  }

  async function update(signal: AbortSignal): Promise<void> {
    const code = { ...options.code.value }
    spokenIndex.value = -1
    current.value = null
    await stopStepper()
    try {
      const iframe = options.preview.value
      if (!iframe || signal.aborted) return
      const rendered = await renderFrame(code, { safe: options.safe, visible: iframe })
      if (signal.aborted) return
      frame = rendered
      const run = await runExercise(code, options.checks, { safe: options.safe, signal })
      errors.value = [...new Set([...rendered.errors(), ...run.errors])]
      failure.value = ''
      result.value = run
      if (announceNext) announcement.value = summary.value
      announceNext = false
      if (complete.value) options.onComplete?.(code)
    } catch (error) {
      if (!isAbortError(error))
        failure.value = error instanceof Error ? error.message : String(error)
    }
    if (stepMode.value && !signal.aborted) await startStepper()
  }

  /** Run after `delay` ms; an earlier pending or running run is abandoned. */
  function schedule(delay: number): void {
    clearTimeout(timer)
    controller?.abort()
    timer = setTimeout(() => {
      const mine = new AbortController()
      controller = mine
      void enqueue(() => update(mine.signal))
    }, delay)
  }

  function setStepMode(on: boolean): Promise<void> {
    stepMode.value = on
    return enqueue(async () => {
      if (on) await startStepper()
      else {
        await stopStepper()
        spoken.value = ''
      }
    })
  }

  function step(action: StepAction): Promise<void> {
    return enqueue(async () => {
      if (!stepper) return
      // The reader moves focus into the preview; give it back to the button that was used.
      const active = document.activeElement
      try {
        const from = spokenIndex.value
        if (action === 'next') publish(await stepper.next(), from + 1)
        else if (action === 'previous') publish(await stepper.previous(), from - 1)
        else publish(await stepper.press(action.key), from)
      } finally {
        if (active instanceof HTMLElement) active.focus()
      }
    })
  }

  watch(
    options.code,
    () => {
      announceNext = true
      schedule(debounceMs)
    },
    { deep: true },
  )
  watch(options.preview, (iframe) => iframe && schedule(0), { immediate: true })

  onBeforeUnmount(() => {
    clearTimeout(timer)
    controller?.abort()
    void enqueue(stopStepper)
  })

  return {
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
    /** Run now instead of after the pause (used after Reset). */
    runNow: () => {
      announceNext = true
      schedule(0)
    },
    setStepMode,
    step,
  }
}
