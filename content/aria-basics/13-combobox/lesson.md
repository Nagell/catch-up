---
id: combobox
title: Combobox with listbox
order: 13
section: Widgets
sources:
  - {
      title: 'WAI-ARIA APG: Combobox pattern',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/',
    }
  - {
      title: 'MDN: combobox role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/combobox_role',
    }
  - {
      title: 'MDN: listbox role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/listbox_role',
    }
  - {
      title: 'MDN: option role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/option_role',
    }
  - {
      title: 'MDN: aria-activedescendant',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant',
    }
  - {
      title: 'MDN: the datalist element',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/datalist',
    }
---

# Combobox: try the native element first

A combobox is a text input paired with a popup of suggested values. Before building one with ARIA, check the native options:

- `<select>` when the user only picks from a fixed list. It gives you roles, keyboard handling and mobile pickers for free.
- `<input list="id">` with a `<datalist>` when the user may type anything and you only want to suggest values. It is accessible by default, but you cannot style the popup, and screen reader support for the suggestions varies.

Use the ARIA combobox only when you need custom behaviour: custom option markup, grouping, async results or filtering you control. It is one of the hardest APG patterns to get right. Browsers, screen readers and platforms differ in how they announce the popup and the active option, so test with real assistive technology. Many production combobox bugs come from rolling your own where `<select>` would have done.

---

# Combobox: roles and properties

The APG (ARIA 1.2) combobox with a list popup has these parts:

- The input has `role="combobox"` and an accessible name (a `<label>`).
- `aria-expanded` is `"false"` while the popup is closed and `"true"` while it is open. Always set it, also when closed.
- `aria-controls` points at the popup's id. `aria-autocomplete="list"` says suggestions are offered in a list (use `"none"` or omit it if the popup is not filtered).
- The popup is `role="listbox"` and contains `role="option"` elements. Each option needs an id.
- `aria-activedescendant` on the input holds the id of the currently highlighted option. The active option also gets `aria-selected="true"`.

```html
<label for="fruit">Fruit</label>
<input id="fruit" type="text" role="combobox" aria-autocomplete="list"
       aria-expanded="false" aria-controls="fruit-list" autocomplete="off">
<ul id="fruit-list" role="listbox" aria-label="Fruits" hidden>
  <li role="option" id="opt-apple">Apple</li>
</ul>
```

A screen reader says something like "combobox, Fruit, collapsed", and may add that it has a list popup or autocompletes; wording varies.

---

# Combobox: focus and keyboard

DOM focus never leaves the input: the user keeps typing while arrow keys move a virtual cursor through the options. That is what `aria-activedescendant` is for, and why you must also style the active option visibly yourself.

| Key | Behaviour |
| --- | --- |
| ArrowDown | Opens the listbox if closed and highlights the first option; if open, highlights the next one (the APG examples wrap from the last to the first) |
| ArrowUp | Opens the listbox and highlights the last option; if open, highlights the previous one (the APG examples wrap from the first to the last) |
| Alt+ArrowDown | Opens the listbox without moving the highlight (not covered in these exercises) |
| Enter | Accepts the highlighted option: its text goes into the input, the listbox closes |
| Escape | Closes the listbox; focus stays in the input |
| Printable characters | Type in the input, which filters the options (not covered in these exercises) |

When the listbox closes, remove `aria-activedescendant` so it does not point at a hidden element.

Real screen readers differ from the simulated output used here. Some announce the active option when `aria-activedescendant` changes, others rely on the `aria-selected` state or need a live region to announce "5 results available". Always test with the screen readers your users have.

## Exercise: Part 1: Fix the markup

The JavaScript below works. ArrowDown and ArrowUp open the list and highlight options (it sets `aria-activedescendant` on the input and `aria-selected` on the options), Enter picks the highlighted option and Escape closes the list. It also keeps `aria-expanded` up to date once you use the widget. The markup has no ARIA yet.

Make the input a combobox named "Fruit" that starts collapsed, controls the list, and announces that it offers a list of suggestions. Make the list a listbox and its items options. Do not change the JavaScript.

```html starter
<label for="fruit">Fruit</label>
<input id="fruit" type="text" autocomplete="off">
<ul id="fruit-list" aria-label="Fruits" hidden>
  <li id="opt-apple">Apple</li>
  <li id="opt-banana">Banana</li>
  <li id="opt-cherry">Cherry</li>
</ul>
```

```js starter
var input = document.getElementById('fruit')
var list = document.getElementById('fruit-list')
var options = Array.from(list.querySelectorAll('li'))
var active = -1

function open() {
  list.hidden = false
  input.setAttribute('aria-expanded', 'true')
}

function close() {
  list.hidden = true
  input.setAttribute('aria-expanded', 'false')
  input.removeAttribute('aria-activedescendant')
  active = -1
}

function setActive(index) {
  active = index
  options.forEach(function (option, i) {
    option.setAttribute('aria-selected', String(i === index))
  })
  input.setAttribute('aria-activedescendant', options[index].id)
}

function choose(index) {
  input.value = options[index].textContent
  close()
}

input.addEventListener('keydown', function (event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (list.hidden) open()
    setActive(active < options.length - 1 ? active + 1 : 0)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (list.hidden) open()
    setActive(active > 0 ? active - 1 : options.length - 1)
  } else if (event.key === 'Enter' && !list.hidden && active >= 0) {
    event.preventDefault()
    choose(active)
  } else if (event.key === 'Escape' && !list.hidden) {
    event.preventDefault()
    close()
  }
})

options.forEach(function (option, i) {
  option.addEventListener('mousedown', function (event) {
    event.preventDefault()
    choose(i)
  })
})
```

```html solution
<label for="fruit">Fruit</label>
<input id="fruit" type="text" role="combobox" aria-autocomplete="list"
       aria-expanded="false" aria-controls="fruit-list" autocomplete="off">
<ul id="fruit-list" role="listbox" aria-label="Fruits" hidden>
  <li role="option" id="opt-apple">Apple</li>
  <li role="option" id="opt-banana">Banana</li>
  <li role="option" id="opt-cherry">Cherry</li>
</ul>
```

```js solution
var input = document.getElementById('fruit')
var list = document.getElementById('fruit-list')
var options = Array.from(list.querySelectorAll('li'))
var active = -1

function open() {
  list.hidden = false
  input.setAttribute('aria-expanded', 'true')
}

function close() {
  list.hidden = true
  input.setAttribute('aria-expanded', 'false')
  input.removeAttribute('aria-activedescendant')
  active = -1
}

function setActive(index) {
  active = index
  options.forEach(function (option, i) {
    option.setAttribute('aria-selected', String(i === index))
  })
  input.setAttribute('aria-activedescendant', options[index].id)
}

function choose(index) {
  input.value = options[index].textContent
  close()
}

input.addEventListener('keydown', function (event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (list.hidden) open()
    setActive(active < options.length - 1 ? active + 1 : 0)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (list.hidden) open()
    setActive(active > 0 ? active - 1 : options.length - 1)
  } else if (event.key === 'Enter' && !list.hidden && active >= 0) {
    event.preventDefault()
    choose(active)
  } else if (event.key === 'Escape' && !list.hidden) {
    event.preventDefault()
    close()
  }
})

options.forEach(function (option, i) {
  option.addEventListener('mousedown', function (event) {
    event.preventDefault()
    choose(i)
  })
})
```

## Exercise: Part 2: Add keyboard support

The markup below is correct: combobox, listbox, options, `aria-expanded`, `aria-controls` and `aria-autocomplete` are all in place. The keyboard JavaScript is missing.

Implement the APG interaction. ArrowDown opens the list and highlights the first option, and moves to the next option when already open. ArrowUp moves to the previous one. Highlighting an option means setting `aria-activedescendant` on the input and `aria-selected="true"` on that option only. Enter puts the highlighted option's text into the input and closes the list. Escape closes the list. Focus must stay in the input throughout, and `aria-expanded` must always match whether the list is shown.

If your code freezes the tab (for example an infinite loop), open the app with `?safe` to edit it without running it.

```html starter
<label for="fruit">Fruit</label>
<input id="fruit" type="text" role="combobox" aria-autocomplete="list"
       aria-expanded="false" aria-controls="fruit-list" autocomplete="off">
<ul id="fruit-list" role="listbox" aria-label="Fruits" hidden>
  <li role="option" id="opt-apple">Apple</li>
  <li role="option" id="opt-banana">Banana</li>
  <li role="option" id="opt-cherry">Cherry</li>
</ul>
```

```js starter
var input = document.getElementById('fruit')
var list = document.getElementById('fruit-list')
var options = Array.from(list.querySelectorAll('[role="option"]'))
var active = -1

// TODO 1: open() shows the list and sets aria-expanded="true".
//         close() hides it, sets aria-expanded="false" and removes aria-activedescendant.

// TODO 2: setActive(index) remembers the index, sets aria-selected on that option
//         ("true") and on the others ("false"), and sets aria-activedescendant on the input
//         to the id of the active option.

// TODO 3: on keydown in the input handle ArrowDown, ArrowUp, Enter and Escape (event.key).
//         Call event.preventDefault() for the keys you handle.
//         Enter copies the active option's text into input.value, then closes the list.
```

```html solution
<label for="fruit">Fruit</label>
<input id="fruit" type="text" role="combobox" aria-autocomplete="list"
       aria-expanded="false" aria-controls="fruit-list" autocomplete="off">
<ul id="fruit-list" role="listbox" aria-label="Fruits" hidden>
  <li role="option" id="opt-apple">Apple</li>
  <li role="option" id="opt-banana">Banana</li>
  <li role="option" id="opt-cherry">Cherry</li>
</ul>
```

```js solution
var input = document.getElementById('fruit')
var list = document.getElementById('fruit-list')
var options = Array.from(list.querySelectorAll('[role="option"]'))
var active = -1

function open() {
  list.hidden = false
  input.setAttribute('aria-expanded', 'true')
}

function close() {
  list.hidden = true
  input.setAttribute('aria-expanded', 'false')
  input.removeAttribute('aria-activedescendant')
  options.forEach(function (option) {
    option.setAttribute('aria-selected', 'false')
  })
  active = -1
}

function setActive(index) {
  active = index
  options.forEach(function (option, i) {
    option.setAttribute('aria-selected', String(i === index))
  })
  input.setAttribute('aria-activedescendant', options[index].id)
}

function choose(index) {
  input.value = options[index].textContent
  close()
}

input.addEventListener('keydown', function (event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (list.hidden) open()
    setActive(active < options.length - 1 ? active + 1 : 0)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (list.hidden) open()
    setActive(active > 0 ? active - 1 : options.length - 1)
  } else if (event.key === 'Enter' && !list.hidden && active >= 0) {
    event.preventDefault()
    choose(active)
  } else if (event.key === 'Escape' && !list.hidden) {
    event.preventDefault()
    close()
  }
})

options.forEach(function (option, i) {
  option.addEventListener('mousedown', function (event) {
    event.preventDefault()
    choose(i)
  })
})
```
