import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import type { Ref } from 'vue'
import type { ExerciseCode } from '@/content/types'
import type { Check } from '@/engine/contract'
import { renderFrame } from '@/engine/render'
import type { RenderedFrame } from '@/engine/render'
import { createStepper, isAbortError, runExercise } from '@/engine/run'
import { extractTree } from '@/engine/tree'
import type { AccessibleNode } from '@/engine/contract'
import type { RunResult, Stepper } from '@/engine/run'

/** What the step buttons do: move the reading cursor. Real keys go to the page itself. */
export type StepAction = 'next' | 'previous'

/** Attributes whose change a screen reader announces on the focused element. */
const STATE_ATTRIBUTES = [
  'aria-expanded',
  'aria-pressed',
  'aria-checked',
  'aria-selected',
  'aria-current',
  'aria-disabled',
  'aria-invalid',
  'aria-busy',
  'disabled',
  'checked',
  'open',
  'hidden',
]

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
  /** What the guide announced in step mode, oldest first; the last entry is the current one. */
  const heard = ref<string[]>([])
  /** The accessibility tree of the visible preview in step mode, kept current as the page changes. */
  const liveTree = shallowRef<AccessibleNode[] | null>(null)
  /** Position of the spoken phrase in the transcript, -1 when unknown. */
  const spokenIndex = ref(-1)

  let frame: RenderedFrame | undefined
  let stepper: Stepper | undefined
  /** Removes the focus and state listeners from the visible preview. */
  let unwatch: (() => void) | undefined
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
    unwatch?.()
    unwatch = undefined
    liveTree.value = null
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
      el.style.outline = '1.5px solid #17181b'
    })
  }

  const MAX_HEARD = 50

  function hear(phrase: string): void {
    if (phrase && heard.value.at(-1) !== phrase)
      heard.value = [...heard.value, phrase].slice(-MAX_HEARD)
  }

  /** Rebuild the tree from the visible preview. */
  function refreshTree(): void {
    if (frame && stepper) liveTree.value = extractTree(frame.doc.body)
  }

  /** Publish the phrase after the reader moved, and mark its cursor. */
  function publish(phrase: string, expected: number): void {
    spoken.value = phrase
    hear(phrase)
    spokenIndex.value = locate(phrase, expected)
    paintCursor()
  }

  /** Say what real focus (or a state change on it) made the reader say, in the guide. */
  function announce(refresh: boolean): Promise<void> {
    return enqueue(async () => {
      const active = stepper
      if (!active) return
      const focused = frame?.doc.activeElement
      const phrase = refresh ? await active.refresh() : await active.sync(focused)
      if (stepper === active) {
        refreshTree()
        publish(phrase, spokenIndex.value + 1)
      }
    })
  }

  /**
   * Follow the learner's real use of the preview: the reader itself moves to whatever gets
   * focus; this announces it in the guide, and re-reads the element when its state changes.
   * Keys are never intercepted.
   */
  function watchPreview(rendered: RenderedFrame): void {
    const { doc, win } = rendered
    const onFocusIn = () => void announce(false)
    doc.addEventListener('focusin', onFocusIn)
    const observer = new (win as Window & typeof globalThis).MutationObserver((records) => {
      const here = doc.activeElement
      const cursor = stepper?.current()
      // The tree follows every change; the guide speaks only for the focused element.
      refreshTree()
      if (records.some((r) => r.target === here || r.target === cursor)) void announce(true)
    })
    observer.observe(doc.body, {
      attributes: true,
      attributeFilter: STATE_ATTRIBUTES,
      subtree: true,
    })
    unwatch = () => {
      doc.removeEventListener('focusin', onFocusIn)
      observer.disconnect()
    }
  }

  async function startStepper(): Promise<void> {
    await stopStepper()
    if (!frame) return
    stepper = createStepper(frame)
    const phrase = await stepper.start()
    paintCursor()
    spokenIndex.value = -1
    spoken.value = phrase
    heard.value = []
    hear(phrase)
    refreshTree()
    watchPreview(frame)
  }

  async function update(signal: AbortSignal): Promise<void> {
    const code = { ...options.code.value }
    spokenIndex.value = -1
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
        heard.value = []
      }
    })
  }

  function step(action: StepAction): Promise<void> {
    return enqueue(async () => {
      if (!stepper) return
      // Keep focus where the learner has it (on the button they used).
      const active = document.activeElement
      try {
        const from = spokenIndex.value
        if (action === 'next') publish(await stepper.next(), from + 1)
        else publish(await stepper.previous(), from - 1)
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
    heard,
    liveTree,
    spokenIndex,
    /** Run now instead of after the pause (used after Reset). */
    runNow: () => {
      announceNext = true
      schedule(0)
    },
    setStepMode,
    step,
  }
}
