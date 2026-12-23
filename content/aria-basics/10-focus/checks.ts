import { defineChecks } from '@/engine/contract'
import type { Assertion } from '@/engine/contract'
import {
  afterKeys,
  check,
  focusIs,
  noAxeViolations,
  noErrors,
} from '@/engine/check-builders'

/** No element in the page uses a positive tabindex. */
const noPositiveTabindex: Assertion = (ctx) => {
  const offenders = ctx.tree
    .filter((node) => Number(node.element.getAttribute('tabindex')) > 0)
    .map((node) => `${node.role} "${node.name}" (tabindex="${node.element.getAttribute('tabindex')}")`)
  return offenders.length === 0
    ? { passed: true }
    : { passed: false, message: `Positive tabindex on: ${offenders.join(', ')}` }
}

/** The skip link points at an element that exists. */
const skipTargetExists: Assertion = (ctx) => {
  const link = ctx.tree.find((node) => node.role === 'link' && /skip/i.test(node.name))
  const href = link?.element.getAttribute('href') ?? ''
  if (!link || !href.startsWith('#')) return { passed: false, message: 'There is no skip link pointing at an id on the page.' }
  const target = link.element.ownerDocument.getElementById(href.slice(1))
  return target ? { passed: true } : { passed: false, message: `The skip link points at ${href}, but no element has that id.` }
}

export default defineChecks({
  'fix-the-focus-order': [
    check(
      {
        id: 'skip-link-first',
        label: 'The first Tab stop is a "Skip to content" link that points at the main content',
        hint: 'Add a link as the very first element in the page, pointing at the id of the main content.',
      },
      noErrors(),
      afterKeys({ keys: ['Tab'] }, focusIs('link', { name: 'Skip to content' })),
      skipTargetExists,
    ),
    check(
      {
        id: 'navigation-second',
        label: 'The second Tab stop is the Home link',
        hint: 'Something is jumping ahead of the navigation in the Tab order.',
      },
      afterKeys({ keys: ['Tab', 'Tab'] }, focusIs('link', { name: 'Home' })),
    ),
    check(
      {
        id: 'no-positive-tabindex',
        label: 'No element has a positive tabindex',
        hint: 'Positive values reorder the Tab sequence. Remove them and keep the DOM order sensible.',
      },
      noPositiveTabindex,
    ),
    check(
      {
        id: 'show-tips-moves-focus',
        label: 'Show tips moves focus to the Tips heading',
        hint: 'Focus has to be moved by script, and a heading can only take focus with the right tabindex.',
      },
      afterKeys(
        { focus: { role: 'button', name: 'Show tips' }, keys: ['Enter'] },
        focusIs('heading', { name: 'Tips' }),
      ),
    ),
    check(
      {
        id: 'no-axe-violations',
        label: 'The automated audit finds no problems',
        hint: 'Fix the checks above first, then run the audit again.',
      },
      noAxeViolations(),
    ),
  ],
})
