import { defineChecks } from '@/engine/contract'
import { afterKeys, check, focusIs, hasRole, noAxeViolations } from '@/engine/check-builders'

export default defineChecks({
  'fix-the-fake-controls': [
    check(
      {
        id: 'save-is-button',
        label: '"Save draft" is a button',
        hint: 'Which HTML element means "a control that does something when pressed"?',
      },
      hasRole('button', { name: 'Save draft' }),
    ),
    check(
      {
        id: 'pricing-is-link',
        label: '"pricing page" is a link',
        hint: 'Something that takes you to another place is a link. It needs an href.',
      },
      hasRole('link', { name: 'pricing page' }),
    ),
    check(
      {
        id: 'tab-reaches-button',
        label: 'Tab reaches the Save draft button first',
        hint: 'Native controls are focusable by default. What are you using now?',
      },
      afterKeys({ keys: ['Tab'] }, focusIs('button', { name: 'Save draft' })),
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
