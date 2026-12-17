---
id: hiding-content
title: Hiding content
order: 6
section: Basics
sources:
  - {
      title: 'MDN: aria-hidden',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-hidden',
    }
  - {
      title: 'MDN: hidden attribute',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/hidden',
    }
  - {
      title: 'WebAIM: Invisible content',
      url: 'https://webaim.org/techniques/css/invisiblecontent/',
    }
  - {
      title: 'WAI-ARIA 1.2: aria-hidden',
      url: 'https://www.w3.org/TR/wai-aria-1.2/#aria-hidden',
    }
---

# Three ways to hide, three different audiences

Hiding something can mean "hide it from everyone", "hide it only from assistive technology", or "hide it only visually".

- **`hidden`, `display: none`, `visibility: hidden`**: removed from the screen and from the accessibility tree. Nobody sees or hears it, and it cannot be focused. Use it for content that is really off, such as a closed panel.
- **`aria-hidden="true"`**: still visible and still clickable, but removed from the accessibility tree. Use it for decoration that would only add noise, such as an icon next to a text label.
- **visually-hidden CSS**: stays in the accessibility tree but is moved off screen (`position: absolute`, `1px` size, `overflow: hidden`, `clip`). Use it for text that only screen reader users need, such as the full name of an icon button.

---

# Never aria-hidden on something focusable

`aria-hidden="true"` hides an element from the screen reader but not from the keyboard. If it contains a button, link or input, Tab still lands on it and the screen reader announces nothing or an empty stop. Either remove `aria-hidden`, or make the content truly unreachable with `hidden` or `inert`.

Another trap: `display: none` hides text from screen readers too. A hint hidden that way is never read, so use visually-hidden CSS when a screen reader user should still hear it.

An element that is hidden can still name or describe another element through `aria-labelledby` or `aria-describedby`.

## Exercise: Hide the right things

The star is read out loud, the Close button disappears for screen reader users while staying focusable, and the "(PDF, 2 MB)" detail of the link never reaches them. The `.visually-hidden` class is already defined for you.

```html starter
<style>
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }
</style>

<p><span>&#9733;</span> Featured</p>

<button type="button" aria-hidden="true" aria-label="Close">&times;</button>

<p>
  <a href="#report">
    Annual report
    <span style="display: none">(PDF, 2 MB)</span>
  </a>
</p>
```

```html solution
<style>
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }
</style>

<p><span aria-hidden="true">&#9733;</span> Featured</p>

<button type="button" aria-label="Close">&times;</button>

<p>
  <a href="#report">
    Annual report
    <span class="visually-hidden">(PDF, 2 MB)</span>
  </a>
</p>
```
