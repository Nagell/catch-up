/**
 * Contract between lesson `checks.ts` files and the exercise engine.
 *
 * This module must stay Node-safe: no DOM, axe-core or screen-reader imports,
 * because `checks.ts` files are also loaded by Node-side validation.
 *
 * A lesson's `checks.ts` looks like:
 *
 *   import { defineChecks } from '@/engine/contract'
 *   import { check, hasRole, spoken } from '@/engine/check-builders'
 *
 *   export default defineChecks({
 *     'fix-the-button': [
 *       check({ id: 'is-button', label: 'Save is a button', hint: 'Use <button>.' },
 *         hasRole('button', { name: 'Save' })),
 *     ],
 *   })
 */

/** One element of the preview's accessibility tree. */
export interface AccessibleNode {
  /** Computed ARIA role, e.g. "button", "textbox", "heading". */
  role: string
  /** Computed accessible name ("" when none). */
  name: string
  /** Computed accessible description ("" when none). */
  description: string
  /**
   * ARIA states and properties that matter to users, as strings, e.g.
   * { expanded: "false", checked: "true", level: "2", disabled: "true" }.
   * Native states count too (a disabled <button> has disabled: "true").
   */
  states: Record<string, string>
  /** Nesting depth among accessible nodes, 0 = top level. */
  depth: number
  /** The DOM element inside the runner frame. */
  element: Element
  /** True when the role was set with an explicit `role` attribute. */
  explicitRole: boolean
}

/** One rule violation reported by axe-core. */
export interface AuditViolation {
  /** axe rule id, e.g. "duplicate-id-aria". */
  id: string
  /** Human-readable summary from axe. */
  help: string
  /** Number of offending nodes. */
  nodes: number
}

export interface AuditOptions {
  /** Only report these rule ids. */
  rules?: string[]
  /**
   * Include page-level rules (region, landmark-one-main, page-has-heading-one),
   * which are off by default because exercises are page fragments.
   */
  pageRules?: boolean
}

/** What a check can inspect for one render of the learner's code. */
export interface CheckContext {
  /** Accessibility tree in document order. */
  readonly tree: readonly AccessibleNode[]
  /** Screen-reader read-through, top to bottom, one phrase per entry. */
  readonly transcript: readonly string[]
  /** Errors thrown by the learner's JavaScript so far (messages). */
  readonly errors: readonly string[]
  /** Run axe-core on the preview (results are cached per options). */
  audit(options?: AuditOptions): Promise<AuditViolation[]>
  /**
   * Render the same code again in a fresh runner frame for interaction.
   * The engine disposes it after the check finishes.
   */
  fresh(): Promise<InteractiveContext>
}

/** A fresh render that can be driven with the keyboard. */
export interface InteractiveContext extends CheckContext {
  /** Focus an element (moves real DOM focus inside the runner frame). */
  focus(target: AccessibleNode | Element): void
  /**
   * Press keys in order on the focused element, using KeyboardEvent.key names:
   * "Tab", "Shift+Tab", "Enter", " " (Space), "ArrowDown", "Escape", "Home", "End"...
   * Default browser actions are emulated (Tab moves focus, Enter clicks buttons).
   */
  press(...keys: string[]): Promise<void>
  /** The accessible node that has focus, if any. */
  focused(): AccessibleNode | undefined
  /** Recompute `tree` and `transcript` after interaction. */
  refresh(): Promise<void>
}

/** Outcome of one assertion or check. */
export interface CheckResult {
  passed: boolean
  /** Why it failed (shown in the checklist), e.g. 'No button named "Save".' */
  message?: string
}

/** A single condition; builders such as hasRole() return these. */
export type Assertion = (ctx: CheckContext) => CheckResult | Promise<CheckResult>

/** Text shown for a check in the checklist. */
export interface CheckMeta {
  /** Unique within the exercise; used in test failure messages. */
  id: string
  /** What the learner must achieve, e.g. "The Save control is a button". */
  label: string
  /** Shown on request when the check fails. */
  hint: string
}

/** A named check made of one or more assertions that must all pass. */
export interface Check extends CheckMeta {
  run(ctx: CheckContext): Promise<CheckResult>
}

/** Checks of one lesson, keyed by exercise id (the slug of the exercise title). */
export type LessonChecks = Record<string, Check[]>

/** Identity helper that gives `checks.ts` files type checking. */
export function defineChecks(checks: LessonChecks): LessonChecks {
  return checks
}
