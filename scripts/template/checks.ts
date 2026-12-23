import { defineChecks } from '@/engine/contract'
import { check, hasRole } from '@/engine/check-builders'

// Keys are exercise ids: the lowercase, dashed title after "## Exercise:".
export default defineChecks({
  'fix-the-fake-button': [
    check(
      {
        id: 'save-is-button',
        label: 'Save is a button',
        hint: 'Use a <button> element instead of a <div>.',
      },
      hasRole('button', { name: 'Save' }),
    ),
  ],
})
