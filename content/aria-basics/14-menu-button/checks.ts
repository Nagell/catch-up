import { defineChecks } from '@/engine/contract'
import type { Assertion } from '@/engine/contract'
import { afterKeys, check, focusIs, hasRole, noAxeViolations, noRole } from '@/engine/check-builders'

const onButton = { role: 'button', name: 'Actions' }

/** The menu button's aria-controls points at an element with role menu. */
const controlsMenu: Assertion = (ctx) => {
  const button = ctx.tree.find((n) => n.role === 'button' && n.name === 'Actions')
  if (!button) return { passed: false, message: 'There is no button named "Actions".' }
  const id = button.element.getAttribute('aria-controls')
  const target = id ? button.element.ownerDocument.getElementById(id) : null
  return target?.getAttribute('role') === 'menu'
    ? { passed: true }
    : { passed: false, message: 'The button needs aria-controls with the id of the element that has role="menu".' }
}

const collapsed = hasRole('button', { name: 'Actions', states: { expanded: false } })
const expanded = hasRole('button', { name: 'Actions', states: { expanded: true } })

export default defineChecks({
  'part-1-fix-the-markup': [
    check(
      {
        id: 'button-haspopup-collapsed',
        label: 'The button announces a menu popup and starts collapsed',
        hint: 'Add aria-haspopup="menu" and aria-expanded="false" to the button.',
      },
      hasRole('button', { name: 'Actions', states: { haspopup: 'menu', expanded: false } }),
    ),
    check(
      {
        id: 'controls-menu',
        label: 'The button controls the menu',
        hint: 'Add aria-controls="menu" to the button, and role="menu" to the list.',
      },
      controlsMenu,
    ),
    check(
      {
        id: 'menu-and-items',
        label: 'Opened, there is a menu named "Actions" with items Cut, Copy and Paste',
        hint: 'Give the list role="menu" and aria-labelledby="menu-button", and each li role="menuitem".',
      },
      afterKeys(
        { focus: onButton, keys: ['Enter'] },
        expanded,
        hasRole('menu', { name: 'Actions' }),
        hasRole('menuitem', { name: 'Cut' }),
        hasRole('menuitem', { name: 'Copy' }),
        hasRole('menuitem', { name: 'Paste' }),
      ),
    ),
    check(
      {
        id: 'focus-first-item',
        label: 'Opening moves focus to the first menu item',
        hint: 'The JavaScript focuses the first item; it counts once the li has role="menuitem".',
      },
      afterKeys({ focus: onButton, keys: ['Enter'] }, focusIs('menuitem', { name: 'Cut' })),
    ),
    check(
      {
        id: 'escape-closes',
        label: 'Escape closes the menu and focus returns to the button',
        hint: 'The JavaScript already does this. Check the button is still a button named "Actions" with aria-expanded.',
      },
      afterKeys(
        { focus: onButton, keys: ['Enter', 'Escape'] },
        collapsed,
        noRole('menu'),
        focusIs('button', { name: 'Actions' }),
      ),
    ),
    check(
      {
        id: 'audit-open',
        label: 'The open menu passes the automated audit',
        hint: 'Read the rule names in the failure message: a menu needs menu items, and menu items need a menu parent.',
      },
      afterKeys({ focus: onButton, keys: ['Enter'] }, noAxeViolations()),
    ),
  ],

  'part-2-add-keyboard-support': [
    check(
      {
        id: 'enter-opens',
        label: 'Enter on the button opens the menu and focuses the first item',
        hint: 'Add a click listener on the button (Enter produces a click): show the menu, set aria-expanded="true", focus items[0].',
      },
      afterKeys({ focus: onButton, keys: ['Enter'] }, expanded, hasRole('menu', { name: 'Actions' }), focusIs('menuitem', { name: 'Cut' })),
    ),
    check(
      {
        id: 'space-opens',
        label: 'Space on the button opens the menu and focuses the first item',
        hint: 'Space also produces a click on a button, so the same click listener handles it.',
      },
      afterKeys({ focus: onButton, keys: [' '] }, expanded, focusIs('menuitem', { name: 'Cut' })),
    ),
    check(
      {
        id: 'arrow-down-opens',
        label: 'ArrowDown on the button opens the menu and focuses the first item',
        hint: 'Listen for keydown on the button; for event.key === "ArrowDown" call event.preventDefault() and open the menu at index 0.',
      },
      afterKeys({ focus: onButton, keys: ['ArrowDown'] }, expanded, focusIs('menuitem', { name: 'Cut' })),
    ),
    check(
      {
        id: 'arrow-up-opens',
        label: 'ArrowUp on the button opens the menu and focuses the last item',
        hint: 'For "ArrowUp" open the menu at the last index (items.length - 1).',
      },
      afterKeys({ focus: onButton, keys: ['ArrowUp'] }, expanded, focusIs('menuitem', { name: 'Paste' })),
    ),
    check(
      {
        id: 'arrows-move-and-wrap',
        label: 'ArrowDown and ArrowUp move between items and wrap around',
        hint: 'Next index: i + 1, or 0 after the last. Previous index: i - 1, or the last index before the first. Call focus() on the item.',
      },
      afterKeys({ focus: onButton, keys: ['Enter', 'ArrowDown'] }, focusIs('menuitem', { name: 'Copy' })),
      afterKeys({ focus: onButton, keys: ['Enter', 'ArrowDown', 'ArrowDown', 'ArrowDown'] }, focusIs('menuitem', { name: 'Cut' })),
      afterKeys({ focus: onButton, keys: ['Enter', 'ArrowUp'] }, focusIs('menuitem', { name: 'Paste' })),
    ),
    check(
      {
        id: 'home-end',
        label: 'Home focuses the first item and End the last',
        hint: 'Handle event.key === "Home" (index 0) and "End" (last index) on keydown in the menu.',
      },
      afterKeys({ focus: onButton, keys: ['Enter', 'End'] }, focusIs('menuitem', { name: 'Paste' })),
      afterKeys({ focus: onButton, keys: ['Enter', 'End', 'Home'] }, focusIs('menuitem', { name: 'Cut' })),
    ),
    check(
      {
        id: 'escape-closes',
        label: 'Escape closes the menu and returns focus to the button',
        hint: 'On Escape hide the menu, set aria-expanded="false" and call button.focus().',
      },
      afterKeys(
        { focus: onButton, keys: ['Enter', 'ArrowDown', 'Escape'] },
        collapsed,
        noRole('menu'),
        focusIs('button', { name: 'Actions' }),
      ),
    ),
    check(
      {
        id: 'activate-closes',
        label: 'Enter on a menu item closes the menu and returns focus to the button',
        hint: 'On Enter or Space in the menu, close it and focus the button (this is where you would run the item\'s action).',
      },
      afterKeys(
        { focus: onButton, keys: ['Enter', 'Enter'] },
        collapsed,
        noRole('menu'),
        focusIs('button', { name: 'Actions' }),
      ),
    ),
    check(
      {
        id: 'tab-closes',
        label: 'Tab closes the menu',
        hint: 'On Tab close the menu (set aria-expanded="false"); do not call preventDefault() so focus can move on.',
      },
      afterKeys({ focus: onButton, keys: ['Enter', 'Tab'] }, collapsed, noRole('menu')),
    ),
    check(
      {
        id: 'audit-open',
        label: 'The open menu passes the automated audit',
        hint: 'Keep the markup as it is and only add script.',
      },
      afterKeys({ focus: onButton, keys: ['Enter', 'ArrowDown'] }, noAxeViolations()),
    ),
  ],
})
