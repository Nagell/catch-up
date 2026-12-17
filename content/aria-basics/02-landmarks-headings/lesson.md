---
id: landmarks-headings
title: Landmarks and headings
order: 2
section: Basics
sources:
  - {
      title: 'APG: Landmark regions',
      url: 'https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/',
    }
  - {
      title: 'MDN: header element',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/header',
    }
  - {
      title: 'MDN: nav element',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav',
    }
  - {
      title: 'MDN: main element',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/main',
    }
  - {
      title: 'MDN: Heading elements',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/Heading_Elements',
    }
---

# Landmarks map the page

Landmarks are labelled regions that screen reader users can list and jump between. HTML gives you most of them: `<header>` (banner), `<nav>` (navigation), `<main>`, `<aside>` (complementary), `<footer>` (contentinfo), and `<form>` or `<section>` (form and region, but only when they have an accessible name).

`<header>` and `<footer>` are only `banner` and `contentinfo` when they belong to the page. Inside sectioning content such as `<article>`, `<aside>`, `<main>`, `<nav>` or `<section>` they are not landmarks.

Use one `<main>` per page. If a page has several landmarks of the same kind, give each a distinct name with `aria-label` or `aria-labelledby`, for example "Main" and "Footer" for two `<nav>` elements. Content that sits outside every landmark is easy to miss when navigating by landmark.

---

# Headings are the outline

Headings are the other main way to move through a page. Use the element that matches the structure: one `<h1>` for the page topic, `<h2>` for its sections, `<h3>` for their parts. Do not skip levels to get a smaller font, because CSS controls size and the heading level carries meaning.

A `<div class="title">` that only looks like a heading is plain text to a screen reader: it does not appear in the heading list.

Real screen readers show landmarks and headings in a list or jump to them with a key. The virtual reader here reads straight through the page, so use the accessibility tree panel to see them.

## Exercise: Give the page structure

This page has the right content but no structure. Replace the `div` soup with landmarks and headings. Name the two navigation regions "Main" and "Footer".

```html starter
<div class="top">
  <div class="logo">Acme Docs</div>
  <div class="menu">
    <a href="#home">Home</a>
    <a href="#guides">Guides</a>
  </div>
</div>

<div class="content">
  <div class="title">Installation</div>
  <p>Install the package with your package manager.</p>
  <div class="subtitle">Requirements</div>
  <p>You need a current version of Node.js.</p>
</div>

<div class="bottom">
  <div class="menu">
    <a href="#privacy">Privacy</a>
    <a href="#imprint">Imprint</a>
  </div>
</div>
```

```html solution
<header>
  <div class="logo">Acme Docs</div>
  <nav aria-label="Main">
    <a href="#home">Home</a>
    <a href="#guides">Guides</a>
  </nav>
</header>

<main>
  <h1>Installation</h1>
  <p>Install the package with your package manager.</p>
  <h2>Requirements</h2>
  <p>You need a current version of Node.js.</p>
</main>

<footer>
  <nav aria-label="Footer">
    <a href="#privacy">Privacy</a>
    <a href="#imprint">Imprint</a>
  </nav>
</footer>
```
