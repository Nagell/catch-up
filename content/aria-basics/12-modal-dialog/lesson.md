---
id: modal-dialog
title: Modal dialog
order: 12
section: Widgets
sources:
  - {
      title: 'WAI-ARIA APG: Dialog (Modal) pattern',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/',
    }
  - {
      title: 'MDN: dialog role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/dialog_role',
    }
  - {
      title: 'MDN: aria-modal',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-modal',
    }
  - {
      title: 'MDN: aria-labelledby',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-labelledby',
    }
  - {
      title: 'MDN: the dialog element',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog',
    }
---

# Modal dialog: roles and properties

A modal dialog is a window on top of the page that blocks everything behind it until it is closed. Three attributes describe it:

- `role="dialog"` on the dialog container.
- `aria-modal="true"`: tells assistive technology that content outside the dialog is inert.
- An accessible name, usually `aria-labelledby` pointing at the dialog's visible heading (or `aria-label`). A dialog without a name fails axe's `aria-dialog-name` rule.

A screen reader then announces the role and name ("Settings") when it opens; the exact wording differs. Use `role="alertdialog"` instead when the dialog interrupts with an urgent message that needs a response.

```html
<div role="dialog" aria-modal="true" aria-labelledby="dlg-title" hidden>
  <h2 id="dlg-title">Settings</h2>
  ...
  <button type="button">Close</button>
</div>
```

---

# Modal dialog: focus management and keyboard

ARIA only describes the dialog. Moving focus is your job, and it is the part most often missed.

| When | Behaviour |
| --- | --- |
| Dialog opens | Focus moves into the dialog: the first focusable element, or the heading or a short text element (with `tabindex="-1"`) when the content is long or a first button would be destructive |
| Tab | Moves to the next focusable element inside the dialog; from the last it wraps to the first |
| Shift+Tab | The reverse; from the first it wraps to the last |
| Escape | Closes the dialog |
| Dialog closes | Focus returns to the element that opened it (unless that element is gone) |

Without the trap, Tab leaves the dialog and focus lands on content that is visually covered. Without returning focus, keyboard users restart from the top of the page.

---

# Modal dialog: native alternative

The native `<dialog>` element opened with `showModal()` does much of this for you: it is exposed with role `dialog`, makes the rest of the page inert (so Tab cannot leave it), closes on Escape, moves focus inside (to the first focusable element, or to an element with `autofocus`) and returns focus to the previously focused element when it closes. Prefer it when you can.

- You still add the accessible name (`aria-labelledby` or `aria-label`).
- You do not need `aria-modal` on a `<dialog>` opened with `showModal()`.
- Use `role="dialog" aria-modal="true"` on a `<div>` only when you cannot use `<dialog>`; then you must write the focus code yourself, as in the exercises.

In this lesson's exercises, key presses are simulated as keyboard events. A real Escape press on a native `<dialog>` closes it through the browser, but a simulated one does not, so the exercises use a `<div role="dialog">` and handle Escape and Tab in JavaScript.

Real screen readers differ from the simulated output used here: support for `aria-modal` varies (some combinations may still let the user reach content behind the dialog with virtual cursor commands, which is why making the background inert is the more robust approach), and the announcement on open differs between screen readers.

## Exercise: Part 1: Fix the markup

The JavaScript below works: it opens the dialog, moves focus into it, traps Tab and Shift+Tab, closes on Escape and returns focus to the "Open settings" button. The dialog markup is missing its ARIA.

Make it a modal dialog named "Settings" that points at its visible heading. Do not change the JavaScript.

```html starter
<button type="button" id="open">Open settings</button>
<div id="dialog" hidden>
  <h2 id="dialog-title">Settings</h2>
  <label>Name <input type="text"></label>
  <button type="button" id="save">Save</button>
  <button type="button" id="close">Close</button>
</div>
```

```js starter
var opener = document.getElementById('open')
var dialog = document.getElementById('dialog')

function focusables() {
  return Array.from(dialog.querySelectorAll('input, button'))
}

function openDialog() {
  dialog.hidden = false
  focusables()[0].focus()
}

function closeDialog() {
  dialog.hidden = true
  opener.focus()
}

opener.addEventListener('click', openDialog)
document.getElementById('save').addEventListener('click', closeDialog)
document.getElementById('close').addEventListener('click', closeDialog)

dialog.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') {
    closeDialog()
    return
  }
  if (event.key !== 'Tab') return
  var items = focusables()
  var first = items[0]
  var last = items[items.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
})
```

```html solution
<button type="button" id="open">Open settings</button>
<div id="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" hidden>
  <h2 id="dialog-title">Settings</h2>
  <label>Name <input type="text"></label>
  <button type="button" id="save">Save</button>
  <button type="button" id="close">Close</button>
</div>
```

```js solution
var opener = document.getElementById('open')
var dialog = document.getElementById('dialog')

function focusables() {
  return Array.from(dialog.querySelectorAll('input, button'))
}

function openDialog() {
  dialog.hidden = false
  focusables()[0].focus()
}

function closeDialog() {
  dialog.hidden = true
  opener.focus()
}

opener.addEventListener('click', openDialog)
document.getElementById('save').addEventListener('click', closeDialog)
document.getElementById('close').addEventListener('click', closeDialog)

dialog.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') {
    closeDialog()
    return
  }
  if (event.key !== 'Tab') return
  var items = focusables()
  var first = items[0]
  var last = items[items.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
})
```

## Exercise: Part 2: Add keyboard support

The markup below is correct: the dialog has `role="dialog"`, `aria-modal="true"` and a name from its heading. The focus code is missing, so the dialog opens nowhere near the keyboard.

Implement the APG behaviour. Opening the dialog shows it and moves focus inside. Tab and Shift+Tab stay inside the dialog and wrap at both ends. Escape closes it. Closing, by Escape or by the buttons, returns focus to the "Open settings" button.

If your code freezes the tab (for example an infinite loop), open the app with `?safe` to edit it without running it.

```html starter
<button type="button" id="open">Open settings</button>
<div id="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" hidden>
  <h2 id="dialog-title">Settings</h2>
  <label>Name <input type="text"></label>
  <button type="button" id="save">Save</button>
  <button type="button" id="close">Close</button>
</div>
```

```js starter
var opener = document.getElementById('open')
var dialog = document.getElementById('dialog')

opener.addEventListener('click', openDialog)
document.getElementById('save').addEventListener('click', closeDialog)
document.getElementById('close').addEventListener('click', closeDialog)

function openDialog() {
  // TODO: show the dialog (dialog.hidden = false) and move focus to its first focusable element.
}

function closeDialog() {
  // TODO: hide the dialog and return focus to the opener button.
}

// TODO: listen for keydown on the dialog.
//   Escape: close the dialog.
//   Tab on the last focusable element: preventDefault() and focus the first one.
//   Shift+Tab (event.shiftKey) on the first: preventDefault() and focus the last one.
```

```html solution
<button type="button" id="open">Open settings</button>
<div id="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" hidden>
  <h2 id="dialog-title">Settings</h2>
  <label>Name <input type="text"></label>
  <button type="button" id="save">Save</button>
  <button type="button" id="close">Close</button>
</div>
```

```js solution
var opener = document.getElementById('open')
var dialog = document.getElementById('dialog')

opener.addEventListener('click', openDialog)
document.getElementById('save').addEventListener('click', closeDialog)
document.getElementById('close').addEventListener('click', closeDialog)

function focusables() {
  return Array.from(dialog.querySelectorAll('input, button'))
}

function openDialog() {
  dialog.hidden = false
  focusables()[0].focus()
}

function closeDialog() {
  dialog.hidden = true
  opener.focus()
}

dialog.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') {
    closeDialog()
    return
  }
  if (event.key !== 'Tab') return
  var items = focusables()
  var first = items[0]
  var last = items[items.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
})
```
