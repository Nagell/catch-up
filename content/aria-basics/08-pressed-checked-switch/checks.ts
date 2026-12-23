import { defineChecks } from '@/engine/contract'
import { afterKeys, check, hasRole, noAxeViolations, noErrors } from '@/engine/check-builders'

export default defineChecks({
  'add-the-missing-states': [
    check(
      {
        id: 'bold-is-toggle-button',
        label: 'Bold is a toggle button that starts not pressed',
        hint: 'A button that stays on or off needs a state. Which attribute has the values true and false?',
      },
      noErrors(),
      hasRole('button', { name: 'Bold', states: { pressed: false } }),
    ),
    check(
      {
        id: 'dark-is-switch',
        label: 'Dark mode is a switch that starts off',
        hint: 'A setting that applies immediately has its own role, and a "checked" state.',
      },
      hasRole('switch', { name: 'Dark mode', states: { checked: false } }),
    ),
    check(
      {
        id: 'bold-toggles',
        label: 'Pressing Bold sets it to pressed and keeps its name',
        hint: 'The script must update the state when the button is clicked, not only the look.',
      },
      afterKeys(
        { focus: { role: 'button', name: 'Bold' }, keys: ['Enter'] },
        hasRole('button', { name: 'Bold', states: { pressed: true } }),
      ),
    ),
    check(
      {
        id: 'dark-toggles',
        label: 'Pressing Space on Dark mode turns the switch on',
        hint: 'Update the switch state in the click handler too.',
      },
      afterKeys(
        { focus: { role: 'switch', name: 'Dark mode' }, keys: [' '] },
        hasRole('switch', { name: 'Dark mode', states: { checked: true } }),
      ),
    ),
    check(
      {
        id: 'no-axe-violations',
        label: 'The automated audit finds no problems',
        hint: 'Each state attribute must be valid for the role it is on.',
      },
      noAxeViolations(),
    ),
  ],
})
