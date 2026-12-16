---
id: new-lesson
title: New lesson
order: 0
sources:
  - {
      title: 'MDN: button element',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button',
    }
---

# Placeholder theory

Explain the idea in a few sentences. A slide starts with `#`; a line of exactly `---` starts the next slide.

---

# A second slide

Say what a screen reader announces and why. Mention where real screen readers differ.

## Exercise: Fix the fake button

Make the control below a real button that is announced as "Save".

```html starter
<div class="button" onclick="alert('Saved')">Save</div>
```

```html solution
<button type="button" onclick="alert('Saved')">Save</button>
```
