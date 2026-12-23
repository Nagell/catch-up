import { defineChecks } from '@/engine/contract'
import { check, hasRole, noAxeViolations, notSpoken } from '@/engine/check-builders'

export default defineChecks({
  'hide-the-right-things': [
    check(
      {
        id: 'star-not-spoken',
        label: 'The decorative star is not read aloud',
        hint: 'The star adds nothing to "Featured". Hide it from assistive technology only.',
      },
      notSpoken('★'),
    ),
    check(
      {
        id: 'close-button-available',
        label: 'The Close button is available to screen readers',
        hint: 'This button must be reachable by everyone. What currently removes it?',
      },
      hasRole('button', { name: 'Close' }),
    ),
    check(
      {
        id: 'link-has-file-details',
        label: 'The report link is announced with "PDF, 2 MB"',
        hint: 'display: none hides text from everyone. Which technique hides it only visually?',
      },
      hasRole('link', { name: /Annual report.*PDF, 2 MB/ }),
    ),
    check(
      {
        id: 'no-axe-violations',
        label: 'The automated audit finds no problems',
        hint: 'Hidden content must not be focusable. Which rule does the audit name?',
      },
      noAxeViolations(),
    ),
  ],
})
