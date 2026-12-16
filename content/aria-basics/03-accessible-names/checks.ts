import { defineChecks } from '@/engine/contract'
import { check, hasRole, noAxeViolations } from '@/engine/check-builders'

export default defineChecks({
  'name-every-control': [
    check(
      {
        id: 'email-textbox-name',
        label: 'The email field is named "Email"',
        hint: 'A placeholder is not a name. Which element labels a form field?',
      },
      hasRole('textbox', { name: 'Email' }),
    ),
    check(
      {
        id: 'send-button-name',
        label: 'The icon button is named "Send"',
        hint: 'The button contains only a graphic. Give it a name that does not rely on the picture.',
      },
      hasRole('button', { name: 'Send' }),
    ),
    check(
      {
        id: 'logo-name',
        label: 'The logo image is named "Acme logo"',
        hint: 'Images need a text alternative. Which attribute holds it?',
      },
      hasRole('img', { name: 'Acme logo' }),
    ),
    check(
      {
        id: 'no-axe-violations',
        label: 'The automated audit finds no problems',
        hint: 'The audit lists what is still unnamed. Fix the checks above first.',
      },
      noAxeViolations(),
    ),
  ],
})
