---
id: focus
title: 'Focus: tabindex, focus order, skip link'
order: 10
section: States
sources:
  - {
      title: 'MDN: tabindex',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/tabindex',
    }
  - {
      title: 'APG: Developing a keyboard interface',
      url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/',
    }
  - {
      title: 'WCAG 2.2: Bypass Blocks',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html',
    }
  - {
      title: 'WebAIM: Skip navigation links',
      url: 'https://webaim.org/techniques/skipnav/',
    }
---

# Focus follows the DOM

Keyboard users move between interactive elements with Tab. Links, buttons and form fields are focusable by default, in the order they appear in the HTML. That order should match the reading order, so use the DOM order and not CSS to rearrange things.

`tabindex` changes this, but there are only three useful values:

- `tabindex="0"`: puts an element in the normal Tab order. Use it on custom widgets, never on plain text.
- `tabindex="-1"`: the element can be focused by script (`element.focus()`) or a click, but Tab skips it. Use it for focus targets such as headings and dialogs.
- positive values (`tabindex="3"`): avoid. They jump ahead of everything with `0`, and every new control forces you to renumber. Fix the DOM order instead.

---

# Moving focus on purpose

When your script reveals or replaces content, such as an error summary or a dialog, move focus to it so keyboard and screen reader users arrive at the new content. `element.focus()` only works on focusable elements, so a heading or a `div` needs `tabindex="-1"` first.

Never remove the focus outline without replacing it. A user must always be able to see where focus is.

---

# Skip links

Pages repeat the same navigation on every page. Without a way around it, keyboard users tab through every menu link before reaching the content. A skip link is the first focusable element: a link to the main content, for example `<a href="#main">Skip to content</a>`.

It may be visually hidden until it gets focus, but not with `display: none`, which would make it unfocusable. Give the target an id, and add `tabindex="-1"` to it when it is not focusable itself, so focus reliably moves there.

## Exercise: Fix the focus order

This page has positive tabindex values that jump the Search box and the Save button to the front, no skip link, and a "Show tips" button that does nothing visible for a keyboard user. Tab should reach a skip link first, then the navigation. "Show tips" should move focus to the Tips heading.

```html starter
<style>
  .skip {
    position: absolute;
    left: -999px;
  }
  .skip:focus {
    left: 0;
  }
</style>

<nav aria-label="Main">
  <a href="#home">Home</a>
  <a href="#docs">Docs</a>
</nav>

<main id="main">
  <h1>Settings</h1>
  <input type="search" aria-label="Search" tabindex="2" />
  <button type="button" tabindex="1">Save</button>
  <button type="button" id="show-tips">Show tips</button>
  <h2 id="tips" hidden>Tips</h2>
</main>
```

```js starter
const button = document.getElementById('show-tips')
const tips = document.getElementById('tips')

button.addEventListener('click', () => {
  tips.hidden = false
})
```

```html solution
<style>
  .skip {
    position: absolute;
    left: -999px;
  }
  .skip:focus {
    left: 0;
  }
</style>

<a class="skip" href="#main">Skip to content</a>

<nav aria-label="Main">
  <a href="#home">Home</a>
  <a href="#docs">Docs</a>
</nav>

<main id="main" tabindex="-1">
  <h1>Settings</h1>
  <input type="search" aria-label="Search" />
  <button type="button">Save</button>
  <button type="button" id="show-tips">Show tips</button>
  <h2 id="tips" tabindex="-1" hidden>Tips</h2>
</main>
```

```js solution
const button = document.getElementById('show-tips')
const tips = document.getElementById('tips')

button.addEventListener('click', () => {
  tips.hidden = false
  tips.focus()
})
```
