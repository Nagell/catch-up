import type { AccessibleNode } from './contract'

/** A non-failing suggestion shown next to the checklist. */
export interface Tip {
  message: string
}

interface NativeEquivalent {
  /** Lower-case tag names that already are the native element. */
  tags: string[]
  /** Suggested element, e.g. "<button>". */
  suggestion: string
  /** What the native element gives for free. */
  benefit: string
}

const NATIVE: Record<string, NativeEquivalent> = {
  button: {
    tags: ['button'],
    suggestion: '<button>',
    benefit: 'focusable, keyboard and name for free',
  },
  link: {
    tags: ['a', 'area'],
    suggestion: '<a href>',
    benefit: 'focusable, Enter key and navigation for free',
  },
  checkbox: {
    tags: ['input'],
    suggestion: '<input type="checkbox">',
    benefit: 'focusable, Space key and checked state for free',
  },
  radio: {
    tags: ['input'],
    suggestion: '<input type="radio">',
    benefit: 'grouping, arrow keys and checked state for free',
  },
  heading: {
    tags: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
    suggestion: '<h1>-<h6>',
    benefit: 'role and level for free',
  },
  list: { tags: ['ul', 'ol'], suggestion: '<ul> or <ol>', benefit: 'role and item count for free' },
  listitem: { tags: ['li'], suggestion: '<li>', benefit: 'role and position for free' },
  textbox: {
    tags: ['input', 'textarea'],
    suggestion: '<input> or <textarea>',
    benefit: 'editing, focus and label support for free',
  },
  img: { tags: ['img'], suggestion: '<img alt>', benefit: 'role and text alternative for free' },
  navigation: { tags: ['nav'], suggestion: '<nav>', benefit: 'landmark for free' },
  main: { tags: ['main'], suggestion: '<main>', benefit: 'landmark for free' },
  banner: { tags: ['header'], suggestion: '<header>', benefit: 'landmark for free' },
  contentinfo: { tags: ['footer'], suggestion: '<footer>', benefit: 'landmark for free' },
  table: { tags: ['table'], suggestion: '<table>', benefit: 'role, rows and cells for free' },
}

/**
 * Native-first tips: one per element that sets an explicit `role` which has a
 * native HTML equivalent, unless the element already is that native element.
 */
export function nativeFirstTips(tree: readonly AccessibleNode[]): Tip[] {
  const tips: Tip[] = []
  for (const node of tree) {
    const native = NATIVE[node.role]
    if (!native || !node.explicitRole) continue
    const tag = node.element.localName
    // Non-HTML elements (e.g. <svg role="img">) have no native HTML equivalent.
    if (node.element.namespaceURI !== 'http://www.w3.org/1999/xhtml') continue
    if (native.tags.includes(tag)) continue
    tips.push({
      message: `role="${node.role}" on <${tag}>: a native ${native.suggestion} is simpler (${native.benefit}).`,
    })
  }
  return tips
}
