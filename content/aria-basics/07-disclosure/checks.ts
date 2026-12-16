import { defineChecks } from '@/engine/contract'
import {
  afterKeys,
  check,
  hasRole,
  noAxeViolations,
  noErrors,
  notSpoken,
  spoken,
} from '@/engine/check-builders'

const BUTTON = 'What is a screen reader?'

export default defineChecks({
  'announce-the-expanded-state': [
    check(
      {
        id: 'starts-collapsed',
        label: 'The button starts as collapsed (aria-expanded="false")',
        hint: 'The panel is hidden at first. Which state tells that to a screen reader?',
      },
      noErrors(),
      hasRole('button', { name: BUTTON, states: { expanded: false } }),
    ),
    check(
      {
        id: 'enter-expands',
        label: 'Pressing Enter on the button expands it and shows the answer',
        hint: 'After the click, the state must change to true and the panel must be visible.',
      },
      afterKeys(
        { focus: { role: 'button', name: BUTTON }, keys: ['Enter'] },
        hasRole('button', { name: BUTTON, states: { expanded: true } }),
        spoken('braille'),
      ),
    ),
    check(
      {
        id: 'second-press-collapses',
        label: 'Pressing it again collapses it and hides the answer',
        hint: 'The state has to go back to false, and the panel has to be hidden again.',
      },
      afterKeys(
        { focus: { role: 'button', name: BUTTON }, keys: ['Enter', 'Enter'] },
        hasRole('button', { name: BUTTON, states: { expanded: false } }),
        notSpoken('braille'),
      ),
    ),
    check(
      {
        id: 'no-axe-violations',
        label: 'The automated audit finds no problems',
        hint: 'If you used aria-controls, the id must exist exactly once.',
      },
      noAxeViolations(),
    ),
  ],
})
