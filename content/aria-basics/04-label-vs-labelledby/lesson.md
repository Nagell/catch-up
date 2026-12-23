---
id: label-vs-labelledby
title: aria-label vs aria-labelledby
order: 4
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
      title: 'MDN: aria-label',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label',
    }
  - {
      title: 'MDN: aria-labelledby',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-labelledby',
    }
---

# Two attributes, one name

`aria-label` sets the name from a string you write. `aria-labelledby` sets it from the text of other elements, given as a space-separated list of ids. The referenced elements can be hidden, can be listed in any order, and can include the element itself.

Use `aria-labelledby` when the text is already visible: a heading that names its region, or "Delete" plus the row title. The name stays in sync with the page and gets translated with it. Use `aria-label` when there is no visible text to point at, such as an icon button.

---

# Which source wins

The name computation checks sources in order and stops at the first one that gives a non-empty name:

1. `aria-labelledby`
2. `aria-label`
3. native sources: `<label>`, `alt`, `<legend>`, and so on
4. the element's content, for roles that take their name from it (button, link, heading)
5. `title`, as a last resort

So `aria-label` replaces the visible text of a button, and `aria-labelledby` replaces both. If the spoken name differs from the visible text, voice-control users who say what they see ("click Search") may fail to activate it. Keep the visible text inside the name.

---

# When aria-label is ignored

Naming is only allowed on elements with a role that supports it. `aria-label` on a plain `<div>` or `<span>` (role `generic`), or on a `<p>`, is prohibited in ARIA 1.2 and is not reliably announced.

To name a region, use a landmark element or `role="region"` and then `aria-labelledby` pointing at its visible heading. A `<section>` becomes a `region` landmark only when it has a name.

## Exercise: Fix the names

Three names are wrong. The shipping card has a label that is never used, the two Delete buttons sound identical, and the Search button announces something other than what it shows.

```html starter
<div class="card" aria-label="Shipping address">
  <h2>Shipping address</h2>
  <p>Musterstrasse 1, 45127 Essen</p>
</div>

<ul>
  <li>
    <span id="inv12">Invoice 12</span>
    <button type="button">Delete</button>
  </li>
  <li>
    <span id="inv13">Invoice 13</span>
    <button type="button">Delete</button>
  </li>
</ul>

<button type="submit" aria-label="Go">Search</button>
```

```html solution
<section class="card" aria-labelledby="ship-heading">
  <h2 id="ship-heading">Shipping address</h2>
  <p>Musterstrasse 1, 45127 Essen</p>
</section>

<ul>
  <li>
    <span id="inv12">Invoice 12</span>
    <button type="button" id="del12" aria-labelledby="del12 inv12">Delete</button>
  </li>
  <li>
    <span id="inv13">Invoice 13</span>
    <button type="button" id="del13" aria-labelledby="del13 inv13">Delete</button>
  </li>
</ul>

<button type="submit">Search</button>
```
