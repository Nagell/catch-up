import { defineChecks } from '@/engine/contract'
import { check, hasRole, noErrors, spoken } from '@/engine/check-builders'

export default defineChecks({
  'menu-disclosure': [
    check(
      { id: 'menu-button', label: 'Menu is a collapsed button', hint: 'Set aria-expanded.' },
      hasRole('button', { name: 'Menu', states: { expanded: 'false' } }),
    ),
  ],
  'throwing-script': [
    check(
      { id: 'says-hello', label: 'Hello is read', hint: 'Keep the paragraph.' },
      spoken('Hello'),
    ),
    check(
      { id: 'no-errors', label: 'The script does not throw', hint: 'Remove the throw.' },
      noErrors(),
    ),
  ],
})
