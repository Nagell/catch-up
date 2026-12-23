---
id: menu-button
title: Menu button
order: 14
section: Widgets
sources:
  - {
      title: 'WAI-ARIA APG: Menu Button pattern',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/',
    }
  - {
      title: 'WAI-ARIA APG: Disclosure Navigation Menu example',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/',
    }
  - {
      title: 'MDN: menu role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/menu_role',
    }
  - {
      title: 'MDN: menuitem role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/menuitem_role',
    }
  - {
      title: 'MDN: aria-haspopup',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-haspopup',
    }
  - {
      title: 'MDN: aria-expanded',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded',
    }
---

# Menu button: when to use it

A menu button is a button that opens a menu of actions, like the "File" or "Edit" menus of a desktop application: Cut, Copy, Paste.

`role="menu"` means application-style menu, not website navigation. For a site navigation with dropdowns, use a plain list of links and a disclosure button (`aria-expanded`, lesson 7), as in the APG disclosure navigation example. Assistive technologies expect a widget with the `menu` role to provide the full menu keyboard model, which typical site navigation does not need and links do not follow.

If the choices are values to pick rather than commands, a `<select>` or a listbox is usually the better fit. And if you need one more action next to a button, two buttons beat a menu.

---

# Menu button: roles and properties

- The button has `aria-haspopup="menu"` (it says a menu opens) and `aria-expanded`: `"false"` while closed, `"true"` while open. It may also have `aria-controls` pointing at the menu.
- The popup has `role="menu"`, named by the button with `aria-labelledby`.
- Each entry has `role="menuitem"` (or `menuitemcheckbox` / `menuitemradio` for toggles). Entries are focusable with `tabindex="-1"`, so they receive focus from script but are not in the Tab order.

```html
<button type="button" id="mb" aria-haspopup="menu" aria-expanded="false" aria-controls="m">Actions</button>
<ul id="m" role="menu" aria-labelledby="mb" hidden>
  <li role="menuitem" tabindex="-1">Cut</li>
</ul>
```

A screen reader announces the button with its name and collapsed state, usually mentioning the menu popup, and, once the menu is open, each menu item with its name and position; wording varies.

---

# Menu button: keyboard and focus

Unlike the combobox, DOM focus moves into the menu: the focused item is the active one (a roving focus; the menu items use `tabindex="-1"` and you call `focus()`).

| Where | Key | Behaviour |
| --- | --- | --- |
| Button | Enter, Space | Opens the menu and focuses the first item (the native button turns them into a click) |
| Button | ArrowDown (optional in the APG) | Opens the menu and focuses the first item |
| Button | ArrowUp (optional in the APG) | Opens the menu and focuses the last item |
| Menu | ArrowDown / ArrowUp | Next / previous item, wrapping at both ends |
| Menu | Home / End | First / last item |
| Menu | Enter, Space | Activates the item, closes the menu, returns focus to the button |
| Menu | Escape | Closes the menu, focus returns to the button |
| Menu | Tab | Closes the menu and lets focus move on |

The APG also describes typeahead (typing a letter jumps to the item that starts with it). It is not covered in these exercises.

Real screen readers differ from the simulated output used here: how they announce `aria-haspopup` on the button and the menu items varies.

## Exercise: Part 1: Fix the markup

The JavaScript below works: the button opens the menu (click, Enter, Space or ArrowDown), the first item gets focus, arrow keys move between items, Escape closes the menu and returns focus to the button, and it keeps `aria-expanded` on the button up to date once it is used. The markup is missing its ARIA.

Make the button announce that it opens a menu and start collapsed, link it to the menu, and make the list a menu named by the button, whose entries are menu items. Do not change the JavaScript.

```html starter
<button type="button" id="menu-button">Actions</button>
<ul id="menu" hidden>
  <li tabindex="-1">Cut</li>
  <li tabindex="-1">Copy</li>
  <li tabindex="-1">Paste</li>
</ul>
```

```js starter
var button = document.getElementById('menu-button')
var menu = document.getElementById('menu')
var items = Array.from(menu.querySelectorAll('li'))

function openMenu(index) {
  menu.hidden = false
  button.setAttribute('aria-expanded', 'true')
  items[index].focus()
}

function closeMenu(returnFocus) {
  menu.hidden = true
  button.setAttribute('aria-expanded', 'false')
  if (returnFocus) button.focus()
}

button.addEventListener('click', function () {
  if (menu.hidden) openMenu(0)
  else closeMenu(false)
})

button.addEventListener('keydown', function (event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    openMenu(0)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    openMenu(items.length - 1)
  }
})

menu.addEventListener('keydown', function (event) {
  var index = items.indexOf(event.target)
  var last = items.length - 1
  var next = null
  if (event.key === 'ArrowDown') next = index === last ? 0 : index + 1
  else if (event.key === 'ArrowUp') next = index === 0 ? last : index - 1
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = last
  if (next !== null) {
    event.preventDefault()
    items[next].focus()
  } else if (event.key === 'Escape') {
    event.preventDefault()
    closeMenu(true)
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    closeMenu(true)
  } else if (event.key === 'Tab') {
    closeMenu(false)
  }
})

items.forEach(function (item) {
  item.addEventListener('click', function () {
    closeMenu(true)
  })
})
```

```html solution
<button type="button" id="menu-button" aria-haspopup="menu" aria-expanded="false" aria-controls="menu">Actions</button>
<ul id="menu" role="menu" aria-labelledby="menu-button" hidden>
  <li role="menuitem" tabindex="-1">Cut</li>
  <li role="menuitem" tabindex="-1">Copy</li>
  <li role="menuitem" tabindex="-1">Paste</li>
</ul>
```

```js solution
var button = document.getElementById('menu-button')
var menu = document.getElementById('menu')
var items = Array.from(menu.querySelectorAll('li'))

function openMenu(index) {
  menu.hidden = false
  button.setAttribute('aria-expanded', 'true')
  items[index].focus()
}

function closeMenu(returnFocus) {
  menu.hidden = true
  button.setAttribute('aria-expanded', 'false')
  if (returnFocus) button.focus()
}

button.addEventListener('click', function () {
  if (menu.hidden) openMenu(0)
  else closeMenu(false)
})

button.addEventListener('keydown', function (event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    openMenu(0)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    openMenu(items.length - 1)
  }
})

menu.addEventListener('keydown', function (event) {
  var index = items.indexOf(event.target)
  var last = items.length - 1
  var next = null
  if (event.key === 'ArrowDown') next = index === last ? 0 : index + 1
  else if (event.key === 'ArrowUp') next = index === 0 ? last : index - 1
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = last
  if (next !== null) {
    event.preventDefault()
    items[next].focus()
  } else if (event.key === 'Escape') {
    event.preventDefault()
    closeMenu(true)
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    closeMenu(true)
  } else if (event.key === 'Tab') {
    closeMenu(false)
  }
})

items.forEach(function (item) {
  item.addEventListener('click', function () {
    closeMenu(true)
  })
})
```

## Exercise: Part 2: Add keyboard support

The markup below is correct: `aria-haspopup`, `aria-expanded`, `aria-controls`, the menu role with its name and the menu items with `tabindex="-1"`. The JavaScript is missing, so the button opens nothing.

Implement the APG keyboard interaction. Enter, Space (both arrive as a click on the button) and ArrowDown open the menu and focus the first item, ArrowUp opens it and focuses the last. Inside the menu, ArrowDown and ArrowUp move focus and wrap around, and Home and End jump to the first and last item. Enter or Space on an item closes the menu. Escape closes it too. After closing with Escape or an activation, focus returns to the button. Keep `aria-expanded` in sync with the menu's `hidden` state.

If your code freezes the tab (for example an infinite loop), open the app with `?safe` to edit it without running it.

```html starter
<button type="button" id="menu-button" aria-haspopup="menu" aria-expanded="false" aria-controls="menu">Actions</button>
<ul id="menu" role="menu" aria-labelledby="menu-button" hidden>
  <li role="menuitem" tabindex="-1">Cut</li>
  <li role="menuitem" tabindex="-1">Copy</li>
  <li role="menuitem" tabindex="-1">Paste</li>
</ul>
```

```js starter
var button = document.getElementById('menu-button')
var menu = document.getElementById('menu')
var items = Array.from(menu.querySelectorAll('[role="menuitem"]'))

// TODO 1: openMenu(index): show the menu, set aria-expanded="true" on the button
//         and focus items[index].
//         closeMenu(returnFocus): hide the menu, set aria-expanded="false" and,
//         when returnFocus is true, focus the button.

// TODO 2: a click on the button (Enter and Space produce one) opens the menu at the first item
//         (or closes it if it is already open). ArrowDown on the button opens at the first item,
//         ArrowUp at the last. Call event.preventDefault() for keys you handle.

// TODO 3: keydown on the menu. Find the current item with items.indexOf(event.target).
//         ArrowDown / ArrowUp: next / previous item, wrapping around.
//         Home / End: first / last item.
//         Escape, Enter and " " (Space): close the menu and return focus to the button.
//         Tab: close the menu without returning focus.
```

```html solution
<button type="button" id="menu-button" aria-haspopup="menu" aria-expanded="false" aria-controls="menu">Actions</button>
<ul id="menu" role="menu" aria-labelledby="menu-button" hidden>
  <li role="menuitem" tabindex="-1">Cut</li>
  <li role="menuitem" tabindex="-1">Copy</li>
  <li role="menuitem" tabindex="-1">Paste</li>
</ul>
```

```js solution
var button = document.getElementById('menu-button')
var menu = document.getElementById('menu')
var items = Array.from(menu.querySelectorAll('[role="menuitem"]'))

function openMenu(index) {
  menu.hidden = false
  button.setAttribute('aria-expanded', 'true')
  items[index].focus()
}

function closeMenu(returnFocus) {
  menu.hidden = true
  button.setAttribute('aria-expanded', 'false')
  if (returnFocus) button.focus()
}

button.addEventListener('click', function () {
  if (menu.hidden) openMenu(0)
  else closeMenu(false)
})

button.addEventListener('keydown', function (event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    openMenu(0)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    openMenu(items.length - 1)
  }
})

menu.addEventListener('keydown', function (event) {
  var index = items.indexOf(event.target)
  var last = items.length - 1
  var next = null
  if (event.key === 'ArrowDown') next = index === last ? 0 : index + 1
  else if (event.key === 'ArrowUp') next = index === 0 ? last : index - 1
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = last
  if (next !== null) {
    event.preventDefault()
    items[next].focus()
  } else if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    closeMenu(true)
  } else if (event.key === 'Tab') {
    closeMenu(false)
  }
})

items.forEach(function (item) {
  item.addEventListener('click', function () {
    closeMenu(true)
  })
})
```
