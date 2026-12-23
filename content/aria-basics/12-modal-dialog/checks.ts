import { defineChecks } from '@/engine/contract'
import type { Assertion, CheckContext, InteractiveContext } from '@/engine/contract'
import { afterKeys, check, focusIs, hasRole, noAxeViolations, noRole } from '@/engine/check-builders'

/** Focus is on an element inside the open dialog. */
const focusInDialog: Assertion = (ctx: CheckContext) => {
  const dialog = ctx.tree.find((n) => n.role === 'dialog')
  if (!dialog) return { passed: false, message: 'The dialog is not open.' }
  const focused = (ctx as InteractiveContext).focused?.()
  if (!focused) return { passed: false, message: 'Focus is not on an accessible element.' }
  return dialog.element.contains(focused.element)
    ? { passed: true }
    : { passed: false, message: `Focus is on ${focused.role} "${focused.name}", outside the dialog.` }
}

const open = { focus: { role: 'button', name: 'Open settings' } }

export default defineChecks({
  'part-1-fix-the-markup': [
    check(
      {
        id: 'closed-at-start',
        label: 'The dialog is not in the page until it is opened',
        hint: 'Keep the hidden attribute on the dialog container.',
      },
      noRole('dialog'),
      hasRole('button', { name: 'Open settings' }),
    ),
    check(
      {
        id: 'dialog-role-and-name',
        label: 'Opened, it is a dialog named "Settings"',
        hint: 'Add role="dialog" and aria-labelledby with the id of the heading ("dialog-title").',
      },
      afterKeys({ ...open, keys: ['Enter'] }, hasRole('dialog', { name: 'Settings' })),
    ),
    check(
      {
        id: 'modal',
        label: 'The dialog is marked modal',
        hint: 'Add aria-modal="true".',
      },
      afterKeys({ ...open, keys: ['Enter'] }, hasRole('dialog', { name: 'Settings', states: { modal: true } })),
    ),
    check(
      {
        id: 'audit-open',
        label: 'The open dialog passes the automated audit',
        hint: 'A dialog needs an accessible name; the id in aria-labelledby must exist.',
      },
      afterKeys({ ...open, keys: ['Enter'] }, noAxeViolations()),
    ),
    check(
      {
        id: 'js-works',
        label: 'Escape closes the dialog and focus returns to "Open settings"',
        hint: 'The JavaScript already does this. Make sure you did not remove the ids it uses.',
      },
      afterKeys({ ...open, keys: ['Enter', 'Escape'] }, noRole('dialog'), focusIs('button', { name: 'Open settings' })),
    ),
  ],

  'part-2-add-keyboard-support': [
    check(
      {
        id: 'opens',
        label: 'Pressing Enter on "Open settings" opens the dialog',
        hint: 'In openDialog() set dialog.hidden = false.',
      },
      afterKeys({ ...open, keys: ['Enter'] }, hasRole('dialog', { name: 'Settings', states: { modal: true } })),
    ),
    check(
      {
        id: 'focus-moves-in',
        label: 'Opening moves focus into the dialog',
        hint: 'Call focus() on the first focusable element (or the heading with tabindex="-1") in openDialog().',
      },
      afterKeys({ ...open, keys: ['Enter'] }, focusInDialog),
    ),
    check(
      {
        id: 'tab-trapped',
        label: 'Tab stays inside the dialog and wraps from the last element to the first',
        hint: 'On keydown Tab, if focus is on the last focusable element and Shift is not held, call event.preventDefault() and focus the first one.',
      },
      afterKeys({ ...open, keys: ['Enter', 'Tab', 'Tab', 'Tab', 'Tab'] }, focusInDialog),
    ),
    check(
      {
        id: 'shift-tab-trapped',
        label: 'Shift+Tab stays inside the dialog and wraps from the first element to the last',
        hint: 'If focus is on the first focusable element and event.shiftKey is true, call event.preventDefault() and focus the last one.',
      },
      afterKeys({ ...open, keys: ['Enter', 'Shift+Tab'] }, focusInDialog),
    ),
    check(
      {
        id: 'escape-closes',
        label: 'Escape closes the dialog',
        hint: 'On keydown with event.key === "Escape" call closeDialog().',
      },
      afterKeys({ ...open, keys: ['Enter', 'Escape'] }, noRole('dialog')),
    ),
    check(
      {
        id: 'focus-returns',
        label: 'After closing, focus is back on "Open settings"',
        hint: 'In closeDialog() call opener.focus() after hiding the dialog.',
      },
      afterKeys({ ...open, keys: ['Enter', 'Escape'] }, focusIs('button', { name: 'Open settings' })),
    ),
  ],
})
