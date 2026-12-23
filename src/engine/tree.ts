import { computeAccessibleDescription, computeAccessibleName, getRole } from 'dom-accessibility-api'
import type { AccessibleNode } from './contract'

/** Roles that do not appear in the tree; their children still do. */
const TRANSPARENT_ROLES = new Set(['generic', 'presentation', 'none'])

/** `aria-*` attributes copied into `states` (name without the `aria-` prefix). */
const ARIA_STATES = [
  'expanded',
  'pressed',
  'checked',
  'selected',
  'disabled',
  'invalid',
  'current',
  'haspopup',
  'required',
  'modal',
  'level',
]

function isHidden(el: Element): boolean {
  if (el.getAttribute('aria-hidden') === 'true' || el.hasAttribute('hidden')) return true
  const win = el.ownerDocument.defaultView
  if (!win) return false
  const style = win.getComputedStyle(el)
  return style.display === 'none' || style.visibility === 'hidden'
}

function isNativeDisabled(el: Element): boolean {
  return el.matches(':disabled')
}

function readStates(el: Element, role: string): Record<string, string> {
  const states: Record<string, string> = {}
  for (const name of ARIA_STATES) {
    const value = el.getAttribute(`aria-${name}`)
    if (value !== null && value !== '') states[name] = value
  }
  if (isNativeDisabled(el)) states['disabled'] = 'true'
  const input = el as HTMLInputElement
  if (
    el.localName === 'input' &&
    !('checked' in states) &&
    (input.type === 'checkbox' || input.type === 'radio')
  ) {
    states['checked'] = String(input.checked)
  }
  if (['input', 'select', 'textarea'].includes(el.localName) && input.required)
    states['required'] = 'true'
  if (role === 'heading' && !('level' in states)) {
    const match = /^H([1-6])$/.exec(el.tagName)
    if (match) states['level'] = match[1]!
  }
  return states
}

/**
 * The tree entry for `node` or its nearest ancestor that has one (a text node
 * belongs to its element). Null when none of them is in the tree.
 */
export function nodeAt(tree: readonly AccessibleNode[], node: Node | null): AccessibleNode | null {
  for (let n: Node | null = node; n; n = n.parentNode) {
    const hit = tree.find((entry) => entry.element === n)
    if (hit) return hit
  }
  return null
}

/**
 * Walk the DOM under `root` and return the accessibility tree in document order.
 *
 * Elements without a role (or with `generic`, `presentation`, `none`) are left
 * out, but their children are still visited. Subtrees hidden with `hidden`,
 * `aria-hidden="true"`, `display: none` or `visibility: hidden` are skipped.
 * `depth` counts nesting among the nodes that are kept.
 */
export function extractTree(root: Element): AccessibleNode[] {
  const nodes: AccessibleNode[] = []

  function walk(el: Element, depth: number): void {
    if (isHidden(el)) return
    // dom-accessibility-api gives <input type=password> no role; readers announce a textbox.
    const role =
      getRole(el) ??
      (el.localName === 'input' && (el as HTMLInputElement).type === 'password' ? 'textbox' : null)
    let childDepth = depth
    if (role && !TRANSPARENT_ROLES.has(role)) {
      nodes.push({
        role,
        name: computeAccessibleName(el).trim(),
        description: computeAccessibleDescription(el).trim(),
        states: readStates(el, role),
        depth,
        element: el,
        explicitRole: (el.getAttribute('role') ?? '').trim() !== '',
      })
      childDepth = depth + 1
    }
    for (const child of Array.from(el.children)) walk(child, childDepth)
  }

  walk(root, 0)
  return nodes
}
