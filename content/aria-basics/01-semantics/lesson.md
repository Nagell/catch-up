---
id: semantics
title: Semantics first
order: 1
section: Basics
sources:
  - {
      title: 'Using ARIA: the first rule of ARIA use',
      url: 'https://www.w3.org/TR/using-aria/#rule1',
    }
  - {
      title: 'MDN: button element',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button',
    }
  - {
      title: 'MDN: a element',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a',
    }
  - {
      title: 'MDN: ARIA',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA',
    }
---

# Native elements come with a contract

A `<button>` is more than a styled box. The browser gives it a role (`button`), an accessible name (its text), keyboard focus, and activation with both Enter and Space. A `<a href>` does the same for links, and `<input type="checkbox">` for checkboxes, including the checked state.

A `<div onclick>` has none of this. A screen reader reads it as plain text, Tab skips it, and the keyboard cannot activate it. Mouse users see no difference, which is why the bug survives.

---

# The first rule of ARIA

If a native HTML element or attribute already has the semantics and behaviour you need, use it instead of adding ARIA to another element.

ARIA only changes what the accessibility tree says. `role="button"` on a `<div>` makes a screen reader announce "button", but it adds no focus, no Enter or Space handling and no focus styles. You must rebuild all of that yourself, and every missing piece is a bug for someone.

---

# When ARIA is the right tool

Reach for ARIA when HTML has no element for the job: tabs, a combobox, a menu, a live status message, or a name and state that HTML cannot express (`aria-expanded`, `aria-label`).

Prefer a native element first, then ARIA to fill the gap. Wrong ARIA is worse than none: a role that promises behaviour the element does not have misleads users who rely on it.

## Exercise: Fix the fake controls

The two controls below look fine but are only styled text. Make them real controls that a screen reader announces as a button and a link, and that you can reach with the keyboard.

```html starter
<style>
  .btn {
    display: inline-block;
    padding: 0.4em 0.9em;
    border: 1px solid #555;
    border-radius: 4px;
    cursor: pointer;
  }
  .link {
    color: #0a5bd3;
    text-decoration: underline;
    cursor: pointer;
  }
</style>

<div class="btn" onclick="alert('Draft saved')">Save draft</div>
<p>
  See the
  <span class="link" onclick="location.hash = '#pricing'">pricing page</span>.
</p>
```

```html solution
<style>
  .btn {
    display: inline-block;
    padding: 0.4em 0.9em;
    border: 1px solid #555;
    border-radius: 4px;
    cursor: pointer;
  }
  .link {
    color: #0a5bd3;
    text-decoration: underline;
    cursor: pointer;
  }
</style>

<button type="button" class="btn" onclick="alert('Draft saved')">
  Save draft
</button>
<p>
  See the
  <a class="link" href="#pricing">pricing page</a>.
</p>
```
