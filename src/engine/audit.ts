import axeSource from 'axe-core/axe.min.js?raw'
import type { AuditOptions, AuditViolation } from './contract'

/** axe reports these as "needs review" (incomplete), but for a lesson they are plain failures. */
const INCOMPLETE_IS_FAILURE = ['duplicate-id-aria']

const PAGE_RULES = ['region', 'landmark-one-main', 'page-has-heading-one']

interface AxeRuleResult {
  id: string
  help: string
  nodes: unknown[]
}

interface AxeResults {
  violations: AxeRuleResult[]
  incomplete: AxeRuleResult[]
}

interface AxeApi {
  run(context: Element, options: unknown): Promise<AxeResults>
}

interface AxeWindow extends Window {
  axe?: AxeApi
}

/**
 * Run axe-core inside a runner frame (axe's source is injected into the frame
 * on first use) and return its violations. Page-level rules are disabled
 * unless `options.pageRules` is set or the rule is listed in `options.rules`.
 * `duplicate-id-aria`, which axe files under "needs review", counts as a violation.
 */
export async function runAudit(
  frameWin: Window,
  body: Element,
  options: AuditOptions = {},
): Promise<AuditViolation[]> {
  const win = frameWin as AxeWindow
  if (!win.axe) {
    const script = win.document.createElement('script')
    script.textContent = axeSource
    win.document.head.append(script)
  }
  const axe = win.axe
  if (!axe) throw new Error('axe-core could not be loaded into the preview')

  const runOptions: Record<string, unknown> = { resultTypes: ['violations', 'incomplete'] }
  if (options.rules?.length) runOptions['runOnly'] = { type: 'rule', values: options.rules }
  if (!options.pageRules) {
    const disabled = PAGE_RULES.filter((id) => !options.rules?.includes(id))
    runOptions['rules'] = Object.fromEntries(disabled.map((id) => [id, { enabled: false }]))
  }
  const results = await axe.run(body, runOptions)
  const failures = [
    ...results.violations,
    ...results.incomplete.filter((r) => INCOMPLETE_IS_FAILURE.includes(r.id)),
  ]
  return failures.map((v) => ({ id: v.id, help: v.help, nodes: v.nodes.length }))
}
