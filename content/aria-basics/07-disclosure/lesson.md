---
id: disclosure
title: 'States: aria-expanded'
order: 7
section: States
sources:
  - {
      title: 'APG: Disclosure (Show/Hide) pattern',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/',
    }
  - {
      title: 'MDN: aria-expanded',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded',
    }
  - {
      title: 'MDN: aria-controls',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-controls',
    }
  - {
      title: 'MDN: details element',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details',
    }
---

# States tell users what changed

A name and a role describe a control once. A state describes something that changes while the user works with it. If a click shows or hides content and the markup does not say so, a screen reader user hears the same "button, Details" before and after, and cannot tell whether anything happened.

State is part of the accessibility tree. When your script changes it, a screen reader usually announces the new state right away if the control has focus.

---

# The disclosure pattern

A disclosure is a button that shows or hides a block of content. The pattern is:

- a real `<button>` as the trigger
- `aria-expanded="false"` on the button while the content is hidden, `"true"` while it is shown
- the content hidden with `hidden` (or `display: none`) when collapsed, so it is also out of the reading and Tab order
- optionally `aria-controls` with the id of the content

The button label stays the same in both states. If you also change the text from "Show" to "Hide", users hear the state twice. Screen reader support for `aria-controls` varies, so it is a hint and not a replacement for `aria-expanded`.

If you only need to show and hide text, `<details>` and `<summary>` give you the same behaviour natively. Use ARIA when you need custom markup or behaviour.

## Exercise: Announce the expanded state

The button shows and hides the answer, but a screen reader user is never told whether it is open. Add `aria-expanded` to the button and keep it in sync in the script. Linking the panel with `aria-controls` is a good extra.

```html starter
<button type="button" id="faq-button">What is a screen reader?</button>
<div id="faq-panel" hidden>
  <p>It reads the page aloud or shows it in braille, driven by the keyboard.</p>
</div>
```

```js starter
const button = document.getElementById('faq-button')
const panel = document.getElementById('faq-panel')

button.addEventListener('click', () => {
  panel.hidden = !panel.hidden
})
```

```html solution
<button
  type="button"
  id="faq-button"
  aria-expanded="false"
  aria-controls="faq-panel"
>
  What is a screen reader?
</button>
<div id="faq-panel" hidden>
  <p>It reads the page aloud or shows it in braille, driven by the keyboard.</p>
</div>
```

```js solution
const button = document.getElementById('faq-button')
const panel = document.getElementById('faq-panel')

button.addEventListener('click', () => {
  const expanded = button.getAttribute('aria-expanded') === 'true'
  button.setAttribute('aria-expanded', String(!expanded))
  panel.hidden = expanded
})
```
