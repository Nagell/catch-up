import { defineChecks } from '@/engine/contract'
import type { Assertion } from '@/engine/contract'
import { afterKeys, check, focusIs, hasRole, noAxeViolations, noRole } from '@/engine/check-builders'

const field = { role: 'combobox', name: 'Fruit' }
const down = { focus: field, keys: ['ArrowDown'] }

/** The combobox's aria-controls points at an element with role listbox. */
const controlsListbox: Assertion = (ctx) => {
  const box = ctx.tree.find((n) => n.role === 'combobox')
  if (!box) return { passed: false, message: 'There is no combobox yet.' }
  const id = box.element.getAttribute('aria-controls')
  const target = id ? box.element.ownerDocument.getElementById(id) : null
  return target?.getAttribute('role') === 'listbox'
    ? { passed: true }
    : { passed: false, message: 'The combobox needs aria-controls with the id of the element that has role="listbox".' }
}

/** aria-activedescendant on the combobox points at the option with this text. */
const activeIs = (text: string): Assertion => (ctx) => {
  const box = ctx.tree.find((n) => n.role === 'combobox')
  if (!box) return { passed: false, message: 'There is no combobox.' }
  const id = box.element.getAttribute('aria-activedescendant')
  const target = id ? box.element.ownerDocument.getElementById(id) : null
  const actual = target?.textContent?.trim() ?? 'nothing'
  return actual === text
    ? { passed: true }
    : { passed: false, message: `aria-activedescendant should point at "${text}", but it points at ${actual === 'nothing' ? 'nothing' : `"${actual}"`}.` }
}

/** Nothing is highlighted any more: the closed combobox has no aria-activedescendant. */
const noActiveDescendant: Assertion = (ctx) => {
  const box = ctx.tree.find((n) => n.role === 'combobox')
  return box?.element.hasAttribute('aria-activedescendant')
    ? { passed: false, message: 'When the list closes, remove aria-activedescendant from the input.' }
    : { passed: true }
}

/** The text input holds this value. */
const valueIs = (text: string): Assertion => (ctx) => {
  const box = ctx.tree.find((n) => n.role === 'combobox')
  const value = (box?.element as HTMLInputElement | undefined)?.value
  return value === text
    ? { passed: true }
    : { passed: false, message: `The input should contain "${text}", but contains "${value ?? ''}".` }
}

export default defineChecks({
  'part-1-fix-the-markup': [
    check(
      {
        id: 'combobox-collapsed',
        label: 'The input is a combobox named "Fruit" that starts collapsed',
        hint: 'Add role="combobox" and aria-expanded="false" to the input.',
      },
      hasRole('combobox', { name: 'Fruit', states: { expanded: false } }),
    ),
    check(
      {
        id: 'controls-listbox',
        label: 'The combobox controls the list',
        hint: 'Add aria-controls="fruit-list" to the input, and role="listbox" to the list.',
      },
      controlsListbox,
    ),
    check(
      {
        id: 'autocomplete',
        label: 'The combobox says it offers a list of suggestions',
        hint: 'Add aria-autocomplete="list" to the input.',
      },
      (ctx) => {
        const box = ctx.tree.find((n) => n.role === 'combobox')
        return box?.element.getAttribute('aria-autocomplete') === 'list'
          ? { passed: true }
          : { passed: false, message: 'The combobox has no aria-autocomplete="list".' }
      },
    ),
    check(
      {
        id: 'open-listbox-options',
        label: 'ArrowDown opens a listbox with the options Apple, Banana and Cherry',
        hint: 'Give the list role="listbox" and each li role="option".',
      },
      afterKeys(
        down,
        hasRole('combobox', { name: 'Fruit', states: { expanded: true } }),
        hasRole('listbox', { name: 'Fruits' }),
        hasRole('option', { name: 'Apple' }),
        hasRole('option', { name: 'Banana' }),
        hasRole('option', { name: 'Cherry' }),
      ),
    ),
    check(
      {
        id: 'active-option',
        label: 'ArrowDown, ArrowDown highlights Banana (selected) and focus stays in the input',
        hint: 'The JavaScript sets aria-selected on the active option; it only counts once the li has role="option".',
      },
      afterKeys(
        { focus: field, keys: ['ArrowDown', 'ArrowDown'] },
        hasRole('option', { name: 'Banana', states: { selected: true } }),
        hasRole('option', { name: 'Apple', states: { selected: false } }),
        activeIs('Banana'),
        focusIs('combobox', { name: 'Fruit' }),
      ),
    ),
    check(
      {
        id: 'enter-closes',
        label: 'Enter picks the option, fills the input and collapses the combobox',
        hint: 'The JavaScript does this once the roles exist.',
      },
      afterKeys(
        { focus: field, keys: ['ArrowDown', 'Enter'] },
        hasRole('combobox', { name: 'Fruit', states: { expanded: false } }),
        noRole('listbox'),
        valueIs('Apple'),
      ),
    ),
    check(
      {
        id: 'audit-open',
        label: 'The open combobox passes the automated audit',
        hint: 'Read the rule names in the failure message: a listbox needs options, and a combobox needs aria-expanded.',
      },
      afterKeys(down, noAxeViolations()),
    ),
  ],

  'part-2-add-keyboard-support': [
    check(
      {
        id: 'arrow-down-opens',
        label: 'ArrowDown opens the list and highlights the first option',
        hint: 'On ArrowDown call open(), then setActive(0). Set aria-expanded="true".',
      },
      afterKeys(
        down,
        hasRole('combobox', { name: 'Fruit', states: { expanded: true } }),
        hasRole('listbox', { name: 'Fruits' }),
        hasRole('option', { name: 'Apple', states: { selected: true } }),
        activeIs('Apple'),
      ),
    ),
    check(
      {
        id: 'focus-stays',
        label: 'Focus stays in the input while options are highlighted',
        hint: 'Do not call option.focus(). Use aria-activedescendant instead.',
      },
      afterKeys({ focus: field, keys: ['ArrowDown', 'ArrowDown'] }, focusIs('combobox', { name: 'Fruit' })),
    ),
    check(
      {
        id: 'arrow-down-next',
        label: 'A second ArrowDown highlights the next option and only that one',
        hint: 'When the list is open, move the active index by one and update aria-selected on every option.',
      },
      afterKeys(
        { focus: field, keys: ['ArrowDown', 'ArrowDown'] },
        hasRole('option', { name: 'Banana', states: { selected: true } }),
        hasRole('option', { name: 'Apple', states: { selected: false } }),
        activeIs('Banana'),
      ),
    ),
    check(
      {
        id: 'arrow-up',
        label: 'ArrowUp moves back to the previous option',
        hint: 'On ArrowUp decrease the active index by one.',
      },
      afterKeys(
        { focus: field, keys: ['ArrowDown', 'ArrowDown', 'ArrowUp'] },
        hasRole('option', { name: 'Apple', states: { selected: true } }),
        activeIs('Apple'),
      ),
    ),
    check(
      {
        id: 'enter-selects',
        label: 'Enter puts the highlighted option in the input and closes the list',
        hint: 'On Enter copy the active option text to input.value, then close the list (aria-expanded="false").',
      },
      afterKeys(
        { focus: field, keys: ['ArrowDown', 'ArrowDown', 'Enter'] },
        valueIs('Banana'),
        hasRole('combobox', { name: 'Fruit', states: { expanded: false } }),
        noRole('listbox'),
        noActiveDescendant,
        focusIs('combobox', { name: 'Fruit' }),
      ),
    ),
    check(
      {
        id: 'escape-closes',
        label: 'Escape closes the list and keeps focus in the input',
        hint: 'On Escape call close(), which hides the list and sets aria-expanded="false".',
      },
      afterKeys(
        { focus: field, keys: ['ArrowDown', 'Escape'] },
        hasRole('combobox', { name: 'Fruit', states: { expanded: false } }),
        noRole('listbox'),
        noActiveDescendant,
        focusIs('combobox', { name: 'Fruit' }),
      ),
    ),
    check(
      {
        id: 'audit-open',
        label: 'The open combobox passes the automated audit',
        hint: 'aria-activedescendant must point at an existing option id.',
      },
      afterKeys({ focus: field, keys: ['ArrowDown', 'ArrowDown'] }, noAxeViolations()),
    ),
  ],
})
