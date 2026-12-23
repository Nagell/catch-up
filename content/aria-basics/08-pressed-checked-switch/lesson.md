---
id: pressed-checked-switch
title: 'States: aria-pressed, aria-checked, switch'
order: 8
section: States
sources:
  - {
      title: 'APG: Button pattern (toggle button)',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    }
  - {
      title: 'APG: Switch pattern',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/',
    }
  - {
      title: 'APG: Checkbox pattern',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/',
    }
  - {
      title: 'MDN: aria-pressed',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed',
    }
  - {
      title: 'MDN: switch role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role',
    }
---

# Three on/off controls

All three hold a value that the user switches on and off, but they mean different things.

- **Checkbox**: a choice that usually takes effect on submit ("Subscribe to the newsletter"). Use `<input type="checkbox">`. Only build `role="checkbox"` with `aria-checked` if you cannot use the native element; `aria-checked="mixed"` is for a partly checked group.
- **Toggle button**: a button that stays pressed, such as Bold or Mute. Use a `<button>` with `aria-pressed="true"` or `"false"`.
- **Switch**: a setting that takes effect immediately, such as Dark mode or Wi-Fi. Use `role="switch"` with `aria-checked`, or `<input type="checkbox" role="switch">`.

---

# Keep the label fixed

The state carries the on/off information, so the name must not change with it. A button named "Mute" with `aria-pressed="true"` is announced as a pressed toggle button named "Mute". If you also rename it "Unmute", users hear a contradiction.

A switch needs `aria-checked`, and the script must update it on click. Space toggles a switch and a toggle button (a `<button>` handles Enter and Space natively). Do not mix them: `aria-pressed` on a switch and `aria-checked` on a button are not valid.

Real screen readers differ here: the wording for a toggle button or a switch ("pressed", "on", "checked") varies by screen reader and platform. The simulated reader says "pressed" and "checked". Check the role and the state, not exact wording.

## Exercise: Add the missing states

Bold and Dark mode both change appearance when clicked, but a screen reader user cannot tell which one is on. Make Bold a toggle button and Dark mode a switch, and keep their states in sync in the script.

```html starter
<style>
  .on {
    font-weight: bold;
  }
  body.dark {
    background: #222;
    color: #eee;
  }
</style>

<button type="button" id="bold">Bold</button>
<button type="button" id="dark">Dark mode</button>
```

```js starter
const bold = document.getElementById('bold')
const dark = document.getElementById('dark')

bold.addEventListener('click', () => {
  bold.classList.toggle('on')
})

dark.addEventListener('click', () => {
  document.body.classList.toggle('dark')
})
```

```html solution
<style>
  .on {
    font-weight: bold;
  }
  body.dark {
    background: #222;
    color: #eee;
  }
</style>

<button type="button" id="bold" aria-pressed="false">Bold</button>
<button type="button" id="dark" role="switch" aria-checked="false">
  Dark mode
</button>
```

```js solution
const bold = document.getElementById('bold')
const dark = document.getElementById('dark')

bold.addEventListener('click', () => {
  const pressed = bold.getAttribute('aria-pressed') !== 'true'
  bold.setAttribute('aria-pressed', String(pressed))
  bold.classList.toggle('on', pressed)
})

dark.addEventListener('click', () => {
  const checked = dark.getAttribute('aria-checked') !== 'true'
  dark.setAttribute('aria-checked', String(checked))
  document.body.classList.toggle('dark', checked)
})
```
