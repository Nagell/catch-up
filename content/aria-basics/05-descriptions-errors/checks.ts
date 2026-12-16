import { defineChecks } from '@/engine/contract'
import { check, hasRole, noAxeViolations, spoken } from '@/engine/check-builders'

export default defineChecks({
  'connect-the-hint-and-the-error': [
    check(
      {
        id: 'hint-in-description',
        label: 'The field is described by the hint "Use your work address"',
        hint: 'Which attribute links a field to the text that explains it? It takes element ids.',
      },
      hasRole('textbox', { name: 'Email', description: /Use your work address/ }),
    ),
    check(
      {
        id: 'error-in-description',
        label: 'The description also contains the error message',
        hint: 'One attribute can list several ids, separated by spaces. Keep the hint when you add the error.',
      },
      hasRole('textbox', { name: 'Email', description: /Enter a complete email address/ }),
    ),
    check(
      {
        id: 'marked-invalid',
        label: 'The field is marked as invalid',
        hint: 'A state tells the user the value is wrong before they hear the message.',
      },
      hasRole('textbox', { name: 'Email', states: { invalid: true } }),
    ),
    check(
      {
        id: 'spoken-invalid',
        label: 'The screen reader says the field is invalid',
        hint: 'Check the transcript: does it mention the state after the name?',
      },
      spoken(/Email.*invalid/i),
    ),
    check(
      {
        id: 'no-axe-violations',
        label: 'The automated audit finds no problems',
        hint: 'The ids you reference must exist exactly once.',
      },
      noAxeViolations(),
    ),
  ],
})
