import './cross-realm'
import { virtual } from '@guidepup/virtual-screen-reader'
import userEvent from '@testing-library/user-event'
import { runAudit } from './audit'
import type {
  AccessibleNode,
  AuditOptions,
  AuditViolation,
  Check,
  CheckContext,
  InteractiveContext,
} from './contract'
import { screenReaderMutex } from './mutex'
import { renderFrame, waitFrames } from './render'
import type { ExerciseCode, RenderedFrame } from './render'
import { readThrough } from './speech'
import { nativeFirstTips } from './tips'
import type { Tip } from './tips'
import { extractTree } from './tree'

export type { ExerciseCode } from './render'

export interface RunOptions {
  /** Skip the learner's JavaScript (safe mode). */
  safe?: boolean
  /** Abort a run that is out of date; `runExercise` then rejects with an AbortError. */
  signal?: AbortSignal
}

export interface CheckOutcome {
  id: string
  label: string
  hint: string
  passed: boolean
  message?: string
}

export interface RunResult {
  tree: AccessibleNode[]
  transcript: string[]
  /** Messages of errors thrown by the learner's JavaScript during render. */
  errors: string[]
  checks: CheckOutcome[]
  tips: Tip[]
  /** Result of the default audit (page-level rules off). */
  auditViolations: AuditViolation[]
}

/** True for the error `runExercise` rejects with when its signal is aborted. */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw new DOMException('Run was superseded', 'AbortError')
}

/** Turn "Shift+Tab" into user-event's `{Shift>}{Tab}{/Shift}`. */
function toKeyboardInput(key: string): string {
  const parts = key.length > 1 ? key.split('+') : [key]
  const main = parts.pop() ?? ''
  const mods = parts
  const token = main.length === 1 ? main.replace(/[{[]/g, (c) => c + c) : `{${main}}`
  return (
    mods.map((m) => `{${m}>}`).join('') +
    token +
    mods
      .reverse()
      .map((m) => `{/${m}}`)
      .join('')
  )
}

async function snapshot(
  frame: RenderedFrame,
): Promise<{ tree: AccessibleNode[]; transcript: string[] }> {
  return { tree: extractTree(frame.doc.body), transcript: await readThrough(frame.doc, frame.win) }
}

function makeAudit(frame: RenderedFrame): CheckContext['audit'] {
  const cache = new Map<string, Promise<AuditViolation[]>>()
  return (options?: AuditOptions) => {
    const key = JSON.stringify(options ?? {})
    let result = cache.get(key)
    if (!result) {
      result = runAudit(frame.win, frame.doc.body, options)
      cache.set(key, result)
    }
    return result
  }
}

/**
 * Render `code` once, run every check against it and collect tree, transcript,
 * audit and tips. Keyboard checks call `ctx.fresh()` for their own frame, which
 * is disposed after the check. The page's focus is restored at the end.
 * Rejects with an AbortError when `options.signal` aborts.
 */
export async function runExercise(
  code: ExerciseCode,
  checks: Check[],
  options: RunOptions = {},
): Promise<RunResult> {
  const { safe, signal } = options
  const previousFocus = document.activeElement
  const frames: RenderedFrame[] = []

  async function render(): Promise<RenderedFrame> {
    const frame = await renderFrame(code, { safe })
    frames.push(frame)
    return frame
  }

  try {
    throwIfAborted(signal)
    const main = await render()
    throwIfAborted(signal)
    const { tree, transcript } = await snapshot(main)
    throwIfAborted(signal)

    async function fresh(): Promise<InteractiveContext> {
      const frame = await render()
      const user = userEvent.setup({ document: frame.doc })
      let state = await snapshot(frame)
      return {
        get tree() {
          return state.tree
        },
        get transcript() {
          return state.transcript
        },
        get errors() {
          return frame.errors()
        },
        audit: makeAudit(frame),
        fresh,
        focus(target) {
          const el = 'element' in target ? target.element : target
          ;(el as HTMLElement).focus()
        },
        async press(...keys) {
          for (const key of keys) await user.keyboard(toKeyboardInput(key))
          await waitFrames(1)
        },
        focused() {
          const active = frame.doc.activeElement
          return state.tree.find((n) => n.element === active)
        },
        async refresh() {
          state = await snapshot(frame)
        },
      }
    }

    const ctx: CheckContext = {
      tree,
      transcript,
      get errors() {
        return main.errors()
      },
      audit: makeAudit(main),
      fresh,
    }

    const outcomes: CheckOutcome[] = []
    for (const check of checks) {
      throwIfAborted(signal)
      const mark = frames.length
      let outcome: CheckOutcome
      try {
        const result = await check.run(ctx)
        outcome = { id: check.id, label: check.label, hint: check.hint, ...result }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        outcome = { id: check.id, label: check.label, hint: check.hint, passed: false, message }
      }
      for (const frame of frames.splice(mark)) frame.dispose()
      outcomes.push(outcome)
    }
    throwIfAborted(signal)

    return {
      tree,
      transcript,
      errors: main.errors(),
      checks: outcomes,
      tips: nativeFirstTips(tree),
      auditViolations: await ctx.audit(),
    }
  } finally {
    for (const frame of frames) frame.dispose()
    if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus()
  }
}

/** One macrotask: the reader's own `focusin` handling finishes within microtasks. */
function settle(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

/** The first text node with something to read inside `element`. */
function firstText(element: Element): Text | null {
  const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode())
    if (node.textContent?.trim()) return node as Text
  return null
}

/** Step-by-step reading of a visible preview, like a screen reader user would navigate. */
export interface Stepper {
  /** Start the reader at the top of the preview; holds the screen-reader lock until `stop()`. */
  start(): Promise<string>
  next(): Promise<string>
  previous(): Promise<string>
  /**
   * Wait for the reader to catch up with real focus (it listens for `focusin` itself) and
   * return the last spoken phrase. The reader ignores focus on an element it does not list
   * (a plain `div` with `tabindex`); then its text is read instead, as a screen reader would.
   */
  sync(focused?: Element | null): Promise<string>
  /**
   * Make the reader say the element under its cursor again after its state changed
   * (`aria-expanded`, `aria-pressed`...), which the reader does not announce on its own.
   */
  refresh(): Promise<string>
  /** The DOM node under the reader's cursor, or null when not started. */
  current(): Node | null
  /** Stop and release the lock. Safe to call when not started. */
  stop(): Promise<void>
}

/**
 * Create a stepper for a rendered (usually visible) frame. Every method returns
 * the last spoken phrase.
 */
export function createStepper(frame: RenderedFrame): Stepper {
  let release: (() => void) | undefined

  const spokenNow = () => virtual.lastSpokenPhrase()
  const active = (): void => {
    if (!release) throw new Error('Stepper is not started')
  }

  return {
    async start() {
      if (release) await this.stop()
      release = await screenReaderMutex.acquire()
      try {
        await virtual.start({ container: frame.doc.body, window: frame.win, displayCursor: true })
      } catch (error) {
        release()
        release = undefined
        throw error
      }
      return spokenNow()
    },
    async next() {
      active()
      await virtual.next()
      return spokenNow()
    },
    async previous() {
      active()
      await virtual.previous()
      return spokenNow()
    },
    async sync(focused) {
      active()
      await settle()
      if (focused && !focused.contains(virtual.activeNode)) {
        const text = firstText(focused)
        if (text) {
          text.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
          await settle()
        }
      }
      return spokenNow()
    },
    async refresh() {
      active()
      const node = virtual.activeNode
      if (node instanceof Element) {
        // A `focusin` on the cursor element makes the reader re-read it; it skips an unchanged phrase.
        const view = node.ownerDocument.defaultView as (Window & typeof globalThis) | null
        node.dispatchEvent(new (view?.FocusEvent ?? FocusEvent)('focusin', { bubbles: true }))
      }
      await settle()
      return spokenNow()
    },
    current() {
      return release ? virtual.activeNode : null
    },
    async stop() {
      if (!release) return
      try {
        await virtual.stop()
      } finally {
        release()
        release = undefined
      }
    },
  }
}
