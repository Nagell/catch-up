import { defineChecks } from '@/engine/contract'
import { check, hasRole } from '@/engine/check-builders'

export default defineChecks({
  'fix-the-fake-button': [
    check(
      { id: 'save-is-button', label: 'Save is a button', hint: 'Use a button element.' },
      hasRole('button', { name: 'Save' }),
    ),
    check(
      { id: 'still-there', label: 'Something is announced', hint: 'Keep the text.' },
      hasRole('button'),
    ),
  ],
})
