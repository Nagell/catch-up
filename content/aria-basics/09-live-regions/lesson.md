---
id: live-regions
title: Live regions
order: 9
section: States
sources:
  - {
      title: 'MDN: ARIA live regions',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions',
    }
  - {
      title: 'MDN: status role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role',
    }
  - {
      title: 'MDN: alert role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role',
    }
  - {
      title: 'WAI-ARIA 1.2: Live region roles',
      url: 'https://www.w3.org/TR/wai-aria-1.2/#live_region_roles',
    }
---

# Announcing changes the user did not focus

When a script updates text away from the focused element ("Added to cart", "3 results", "Could not save"), a screen reader user hears nothing, because their focus did not move. A live region tells the screen reader to announce changes inside it.

- `aria-live="polite"`: announce when the user is idle. The default choice.
- `aria-live="assertive"`: interrupt the user. Reserve it for urgent messages.
- `role="status"`: a polite live region for status messages, with `aria-atomic="true"`.
- `role="alert"`: an assertive live region for errors that need immediate attention.

---

# The region must exist first

Screen readers watch the page for changes inside live regions they already know. They often cannot announce a region that appears in the same moment as its text. Put the empty live region in the page when it loads, then change its text later.

Do this: `<div role="status"></div>` in the HTML, then `status.textContent = 'Added to cart'` in the script.

Not this: `container.innerHTML = '<div role="status">Added to cart</div>'`. The region and the message arrive together, and many screen readers say nothing. Many browser and screen reader combinations do announce `role="alert"` when it is injected with its text, but the specification does not require it, so do not rely on it.

---

# Use them sparingly

Keep messages short and make the region only as big as the message. Do not wrap a whole page section in `aria-live`, do not announce every keystroke, and do not use `assertive` for routine updates. A region that is revealed from `display: none` together with its text is, like an inserted region, not a region the screen reader already knows, so it may not be announced. Keep it rendered and change only its text.

Real screen readers differ from the simulated output here. The virtual reader does not announce changes at all: it only reads the final text in order, as plain content. So this lesson checks the region's markup and its text after the update, not what is spoken. Test live regions with NVDA, JAWS or VoiceOver before you ship.

## Exercise: Make the messages announce

Add to cart shows a message, and Remove shows an error. Neither is announced: the first message goes into a plain `div`, and the second is created together with its region. Add the two live regions to the page markup and have the script only change their text.

```html starter
<button type="button" id="add">Add to cart</button>
<button type="button" id="remove">Remove item</button>

<div id="message"></div>
<div id="errors"></div>
```

```js starter
const message = document.getElementById('message')
const errors = document.getElementById('errors')

document.getElementById('add').addEventListener('click', () => {
  message.textContent = 'Added to cart'
})

document.getElementById('remove').addEventListener('click', () => {
  errors.innerHTML = '<div role="alert">Could not remove the item</div>'
})
```

```html solution
<button type="button" id="add">Add to cart</button>
<button type="button" id="remove">Remove item</button>

<div id="message" role="status"></div>
<div id="errors" role="alert"></div>
```

```js solution
const message = document.getElementById('message')
const errors = document.getElementById('errors')

document.getElementById('add').addEventListener('click', () => {
  message.textContent = 'Added to cart'
})

document.getElementById('remove').addEventListener('click', () => {
  errors.textContent = 'Could not remove the item'
})
```
