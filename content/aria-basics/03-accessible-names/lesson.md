---
id: accessible-names
title: Accessible names
order: 3
section: Basics
sources:
  - {
      title: 'APG: Names and descriptions',
      url: 'https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/',
    }
  - {
      title: 'Accessible Name and Description Computation 1.2',
      url: 'https://www.w3.org/TR/accname-1.2/',
    }
  - {
      title: 'MDN: label element',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label',
    }
  - {
      title: 'MDN: img alt attribute',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img#alt',
    }
---

# What an accessible name is

The accessible name is the short text a screen reader announces for a control: "button, Save", "textbox, Email". Users hear it to know what a control does, and speech-input users say it to activate the control. A control without a name is announced only by its role.

The browser computes the name from several sources. Native HTML supplies most of them, with no ARIA needed.

---

# Where names come from

For a native control, the main sources are:

- `<label>` for form fields, connected with `for` and `id` or by wrapping the input
- `alt` for images (`alt=""` marks an image as decorative)
- the element's own content for buttons, links and headings
- `<legend>` for a `<fieldset>`, `<caption>` for a table

`placeholder` is not a label. It disappears while typing, has low contrast by default, and browsers use it only as a last-resort fallback name. Always add a real `<label>`.

---

# Icon-only controls

A button that contains only an icon has no name. Give it one with visually hidden text, or with `aria-label="Send"`, and hide the icon itself from assistive technology with `aria-hidden="true"` so it is not announced as an empty graphic.

Prefer text content when you can: it can be translated and read by every tool. Lesson 4 covers `aria-label` and `aria-labelledby` in detail.

## Exercise: Name every control

Each control below has no accessible name. Give the email field the name "Email", the icon button the name "Send", and the logo the name "Acme logo".

```html starter
<style>
  .row {
    display: flex;
    gap: 0.5em;
    align-items: center;
  }
</style>

<div class="row">
  <img
    src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
    width="32"
    height="32"
  />
  <input type="email" placeholder="Email" />
  <button type="submit">
    <svg viewBox="0 0 16 16" width="16" height="16">
      <path d="M2 8h12M9 3l5 5-5 5" stroke="currentColor" fill="none" />
    </svg>
  </button>
</div>
```

```html solution
<style>
  .row {
    display: flex;
    gap: 0.5em;
    align-items: center;
  }
</style>

<div class="row">
  <img
    src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
    width="32"
    height="32"
    alt="Acme logo"
  />
  <label for="email">Email</label>
  <input id="email" type="email" placeholder="name@example.com" />
  <button type="submit" aria-label="Send">
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path d="M2 8h12M9 3l5 5-5 5" stroke="currentColor" fill="none" />
    </svg>
  </button>
</div>
```
