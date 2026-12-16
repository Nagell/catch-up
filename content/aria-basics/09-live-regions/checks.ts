import { defineChecks } from '@/engine/contract'
import type { Assertion } from '@/engine/contract'
import { afterKeys, check, hasRole, noAxeViolations, noErrors } from '@/engine/check-builders'

/** The live region with this role exists and its text matches. */
function regionText(role: string, text: RegExp): Assertion {
  return (ctx) => {
    const region = ctx.tree.find((node) => node.role === role)
    if (!region) return { passed: false, message: `There is no element with role "${role}" on the page.` }
    const content = (region.element.textContent ?? '').trim()
    return text.test(content)
      ? { passed: true }
      : { passed: false, message: `The ${role} region says "${content}", expected text matching ${String(text)}.` }
  }
}

export default defineChecks({
  'make-the-messages-announce': [
    check(
      {
        id: 'status-in-markup',
        label: 'A status region is in the page before anything happens',
        hint: 'The region has to be in the page when it loads. Which role marks a polite status message?',
      },
      noErrors(),
      hasRole('status'),
    ),
    check(
      {
        id: 'alert-in-markup',
        label: 'An alert region is in the page before anything happens',
        hint: 'The error region must exist from the start too, not be created with its message.',
      },
      hasRole('alert'),
    ),
    check(
      {
        id: 'add-updates-status',
        label: 'Add to cart puts "Added to cart" into the status region',
        hint: 'After the click, the text should be inside the live region, not in a plain div.',
      },
      afterKeys(
        { focus: { role: 'button', name: 'Add to cart' }, keys: ['Enter'] },
        regionText('status', /Added to cart/),
      ),
    ),
    check(
      {
        id: 'remove-updates-alert',
        label: 'Remove item puts the error into the alert region',
        hint: 'The script should only change the text of the region that already exists.',
      },
      afterKeys(
        { focus: { role: 'button', name: 'Remove item' }, keys: ['Enter'] },
        regionText('alert', /Could not remove/),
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
