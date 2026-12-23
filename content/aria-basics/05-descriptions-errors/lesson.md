---
id: descriptions-errors
title: Descriptions and form errors
order: 5
section: Basics
sources:
  - {
      title: 'APG: Names and descriptions',
      url: 'https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/',
    }
  - {
      title: 'MDN: aria-describedby',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-describedby',
    }
  - {
      title: 'MDN: aria-invalid',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid',
    }
  - {
      title: 'WCAG 2.2: Error Identification',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html',
    }
---

# Name says what, description says more

The accessible name identifies a control ("Email"). The accessible description adds supporting detail: a format hint, a constraint, an error. `aria-describedby` points at one or more elements by id, and their text is joined into the description.

Screen readers usually announce the description after the name and role: "Email, edit text, Use your work address". Descriptions are not always announced (some screen readers can be set to skip them), so never put information in a description that is essential to understand the control.

---

# Not the title attribute

`title` is used as the description only when `aria-describedby` is absent and `title` is not already the name. Browsers show it as a tooltip on mouse hover, but it does not appear on keyboard focus or on touch, and screen readers handle it inconsistently. Use visible text and `aria-describedby` instead.

---

# Marking and describing errors

When validation fails, do three things:

- put the error message in text next to the field, not in colour alone
- link it with `aria-describedby`, keeping any existing hint in the same list
- set `aria-invalid="true"` on the field so its state is announced ("invalid")

`aria-errormessage` is the dedicated attribute for the message. It applies only while `aria-invalid="true"`, and it may not be announced in every browser and screen reader combination, so `aria-describedby` is the safer choice. Remove `aria-invalid` (or set it to `false`) when the value becomes valid.

## Exercise: Connect the hint and the error

The email field shows a hint and an error message, but a screen reader user hears neither, and the field is not marked as invalid.

```html starter
<style>
  .hint {
    color: #555;
    margin: 0.2em 0;
  }
  .error {
    color: #b00020;
    margin: 0.2em 0;
  }
</style>

<label for="email">Email</label>
<input id="email" type="email" value="dawid@" required />
<p class="hint">Use your work address.</p>
<p class="error">Enter a complete email address, for example name@example.com.</p>
```

```html solution
<style>
  .hint {
    color: #555;
    margin: 0.2em 0;
  }
  .error {
    color: #b00020;
    margin: 0.2em 0;
  }
</style>

<label for="email">Email</label>
<input
  id="email"
  type="email"
  value="dawid@"
  required
  aria-invalid="true"
  aria-describedby="email-hint email-error"
/>
<p id="email-hint" class="hint">Use your work address.</p>
<p id="email-error" class="error">Enter a complete email address, for example name@example.com.</p>
```
