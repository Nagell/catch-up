/**
 * Builders for lesson checks. Node-safe: only `import type` from other engine
 * modules, so `checks.ts` files load without a DOM.
 */
import type {
  AccessibleNode,
  Assertion,
  AuditOptions,
  Check,
  CheckContext,
  CheckMeta,
  CheckResult,
  InteractiveContext,
} from './contract'

export { defineChecks } from './contract'

/** Maximum time one check may take. */
export const CHECK_TIMEOUT_MS = 5000

/** An exact (trimmed) string or a pattern. */
export type Matcher = string | RegExp

export interface NodeQuery {
  /** Accessible name: a string matches exactly (trimmed), a RegExp is tested. */
  name?: Matcher
}

export interface HasRoleOptions extends NodeQuery {
  /** Accessible description. */
  description?: Matcher
  /** States that must be present, e.g. { expanded: false, level: 2 }. */
  states?: Record<string, string | number | boolean>
}

const pass: CheckResult = { passed: true }
const fail = (message: string): CheckResult => ({ passed: false, message })

function matches(matcher: Matcher, value: string): boolean {
  return typeof matcher === 'string' ? value.trim() === matcher.trim() : matcher.test(value)
}

function show(matcher: Matcher): string {
  return typeof matcher === 'string' ? `"${matcher}"` : String(matcher)
}

function describeNode(node: AccessibleNode): string {
  return node.name ? `${node.role} "${node.name}"` : node.role
}

function describeFound(tree: readonly AccessibleNode[]): string {
  if (tree.length === 0) return 'Found: nothing in the accessibility tree'
  const shown = tree.slice(0, 8).map(describeNode).join(', ')
  return `Found: ${shown}${tree.length > 8 ? ', ...' : ''}`
}

function describeWanted(role: string, name?: Matcher): string {
  return name === undefined ? role : `${role} named ${show(name)}`
}

/**
 * Run assertions in order and report the first failure. A throwing assertion
 * fails the check with the error message; a check that runs longer than
 * {@link CHECK_TIMEOUT_MS} fails with "Timed out".
 */
export function check(meta: CheckMeta, ...assertions: Assertion[]): Check {
  return {
    ...meta,
    async run(ctx: CheckContext): Promise<CheckResult> {
      let timer: ReturnType<typeof setTimeout> | undefined
      const timeout = new Promise<CheckResult>((resolve) => {
        timer = setTimeout(() => resolve(fail('Timed out')), CHECK_TIMEOUT_MS)
      })
      const work = (async (): Promise<CheckResult> => {
        try {
          for (const assertion of assertions) {
            const result = await assertion(ctx)
            if (!result.passed) return result
          }
          return pass
        } catch (error) {
          return fail(error instanceof Error ? error.message : String(error))
        }
      })()
      try {
        return await Promise.race([work, timeout])
      } finally {
        clearTimeout(timer)
      }
    },
  }
}

/** Require an element with this role, optionally with name, description and states. */
export function hasRole(role: string, options: HasRoleOptions = {}): Assertion {
  return (ctx) => {
    const sameRole = ctx.tree.filter((n) => n.role === role)
    const named = sameRole.filter(
      (n) => options.name === undefined || matches(options.name, n.name),
    )
    if (named.length === 0) {
      return fail(`No ${describeWanted(role, options.name)}. ${describeFound(ctx.tree)}`)
    }
    const problems: string[] = []
    for (const node of named) {
      const own: string[] = []
      if (options.description !== undefined && !matches(options.description, node.description)) {
        own.push(`its description is "${node.description}", expected ${show(options.description)}`)
      }
      for (const [key, expected] of Object.entries(options.states ?? {})) {
        const actual = node.states[key]
        if (actual !== String(expected)) {
          own.push(
            `${key} is ${actual === undefined ? 'not set' : `"${actual}"`}, expected "${String(expected)}"`,
          )
        }
      }
      if (own.length === 0) return pass
      problems.push(`${describeNode(node)}: ${own.join('; ')}`)
    }
    return fail(`Found ${describeWanted(role, options.name)}, but ${problems.join(' | ')}`)
  }
}

/** Require that no element with this role (and name, if given) exists. */
export function noRole(role: string, options: NodeQuery = {}): Assertion {
  return (ctx) => {
    const found = ctx.tree.filter(
      (n) => n.role === role && (options.name === undefined || matches(options.name, n.name)),
    )
    if (found.length === 0) return pass
    return fail(
      `There should be no ${describeWanted(role, options.name)}, but found ${found.map(describeNode).join(', ')}`,
    )
  }
}

function matchesPhrase(pattern: Matcher, phrase: string): boolean {
  return typeof pattern === 'string'
    ? phrase.toLowerCase().includes(pattern.toLowerCase())
    : pattern.test(phrase)
}

/** Require that some spoken phrase contains the text (case-insensitive) or matches the pattern. */
export function spoken(pattern: Matcher): Assertion {
  return (ctx) => {
    if (ctx.transcript.some((p) => matchesPhrase(pattern, p))) return pass
    return fail(
      `The screen reader never says ${show(pattern)}. It says: ${ctx.transcript.join(' / ') || 'nothing'}`,
    )
  }
}

/** Require that no spoken phrase contains the text (case-insensitive) or matches the pattern. */
export function notSpoken(pattern: Matcher): Assertion {
  return (ctx) => {
    const hit = ctx.transcript.find((p) => matchesPhrase(pattern, p))
    return hit === undefined ? pass : fail(`The screen reader says ${show(pattern)}: "${hit}"`)
  }
}

/** Require an automated audit (axe-core) without violations; failures list the rule ids. */
export function noAxeViolations(options?: AuditOptions): Assertion {
  return async (ctx) => {
    const violations = await ctx.audit(options)
    if (violations.length === 0) return pass
    const list = violations.map((v) => `${v.id} (${v.help})`).join('; ')
    return fail(`Accessibility audit found: ${list}`)
  }
}

/** Require that the learner's JavaScript has not thrown. */
export function noErrors(): Assertion {
  return (ctx) =>
    ctx.errors.length === 0
      ? pass
      : fail(`Your JavaScript threw an error: ${ctx.errors.join(' | ')}`)
}

function isInteractive(ctx: CheckContext): ctx is InteractiveContext {
  return 'focused' in ctx && 'press' in ctx
}

/** Require that focus is on an element with this role (and name, if given). */
export function focusIs(role: string, options: NodeQuery = {}): Assertion {
  return (ctx) => {
    if (!isInteractive(ctx)) {
      return fail('focusIs() needs a keyboard check: use it inside afterKeys().')
    }
    const node = ctx.focused()
    if (!node)
      return fail(
        `Focus should be on ${describeWanted(role, options.name)}, but no accessible element has focus`,
      )
    if (node.role === role && (options.name === undefined || matches(options.name, node.name)))
      return pass
    return fail(
      `Focus should be on ${describeWanted(role, options.name)}, but it is on ${describeNode(node)}`,
    )
  }
}

export interface AfterKeysOptions {
  /** Element to focus first; when omitted, keys go to whatever has focus after render. */
  focus?: { role: string; name?: Matcher }
  /** Keys in order, as `KeyboardEvent.key` names: "Tab", "Shift+Tab", "Enter", " ", "ArrowRight"... */
  keys: string[]
}

/**
 * Render the code again in a fresh frame, focus `focus`, press `keys`, then run
 * `assertions` against the result. Fails when the learner's code throws while
 * handling the keys.
 */
export function afterKeys(options: AfterKeysOptions, ...assertions: Assertion[]): Assertion {
  return async (ctx) => {
    const page = await ctx.fresh()
    if (options.focus) {
      const { role, name } = options.focus
      const target = page.tree.find(
        (n) => n.role === role && (name === undefined || matches(name, n.name)),
      )
      if (!target) {
        return fail(
          `Cannot focus ${describeWanted(role, name)} to press keys. ${describeFound(page.tree)}`,
        )
      }
      page.focus(target)
    }
    const errorsBefore = page.errors.length
    await page.press(...options.keys)
    await page.refresh()
    const thrown = page.errors.slice(errorsBefore)
    if (thrown.length > 0) {
      return fail(
        `Your JavaScript threw an error after pressing ${options.keys.join(', ')}: ${thrown.join(' | ')}`,
      )
    }
    for (const assertion of assertions) {
      const result = await assertion(page)
      if (!result.passed) return result
    }
    return pass
  }
}
