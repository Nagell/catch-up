---
id: tabs
title: Tabs
order: 11
section: Widgets
sources:
  - {
      title: 'WAI-ARIA APG: Tabs pattern',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/',
    }
  - {
      title: 'WAI-ARIA APG: Developing a keyboard interface',
      url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/',
    }
  - {
      title: 'MDN: tab role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/tab_role',
    }
  - {
      title: 'MDN: tablist role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/tablist_role',
    }
  - {
      title: 'MDN: tabpanel role',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/tabpanel_role',
    }
---

# Tabs: roles and relationships

Tabs show one panel of content at a time. HTML has no native tabs element, so the pattern is built from three roles:

- `tablist`: the container of the tabs. Give it an accessible name (`aria-label` or `aria-labelledby`).
- `tab`: one per panel, usually a `<button>`. The selected tab has `aria-selected="true"`, all others `aria-selected="false"`.
- `tabpanel`: the content. It is named by its tab with `aria-labelledby`, and the tab points to it with `aria-controls`.

A screen reader can then announce each tab's role, name and selected state, and the tab list it belongs to. Without the roles, the same markup is just a row of buttons and some text.

```html
<div role="tablist" aria-label="Sections">
  <button role="tab" id="t1" aria-selected="true" aria-controls="p1">One</button>
  <button role="tab" id="t2" aria-selected="false" aria-controls="p2" tabindex="-1">Two</button>
</div>
<div role="tabpanel" id="p1" aria-labelledby="t1" tabindex="0">First</div>
<div role="tabpanel" id="p2" aria-labelledby="t2" tabindex="0" hidden>Second</div>
```

---

# Tabs: keyboard interaction

Only the selected tab is in the Tab order (roving `tabindex`: `0` on the selected tab, `-1` on the others). Inside the tab list, arrow keys do the work, so one Tab press moves from the tab list straight into the panel.

| Key | Behaviour |
| --- | --- |
| Tab | Moves focus into the tab list (to the selected tab), then to the panel |
| ArrowRight | Focus moves to the next tab; after the last tab it wraps to the first |
| ArrowLeft | Focus moves to the previous tab; before the first tab it wraps to the last |
| Home / End | Focus moves to the first / last tab (optional in the APG) |

With automatic activation (this lesson), moving focus to a tab also selects it and shows its panel. This is recommended when panels appear instantly. With manual activation, arrows only move focus and Enter or Space selects; use it when showing a panel is slow.

Give the panel `tabindex="0"` when its content has no focusable element, so keyboard users can reach and scroll it.

---

# Tabs: when not to use them

- If the "tabs" are links to different pages, they are navigation: use a list of links with `aria-current="page"`, not `role="tab"`.
- If several sections can be open at once, use disclosure buttons with `aria-expanded` (lesson 7) or an accordion.
- `role="tab"` removes the button's native role. That is intended here, but it is also why the keyboard behaviour is your job: the browser gives you none of it.

Real screen readers differ from the simulated output used here: the exact wording and the reading or focus mode they use vary. The roles, states and relationships are what they all rely on.

## Exercise: Part 1: Fix the markup

The keyboard JavaScript below already works: arrow keys, Home and End move focus and select tabs, and it updates `tabindex`, `aria-selected` and `hidden` when the selection changes. The markup is missing its ARIA.

Make it a proper tab widget: a tab list named "Sections", three tabs, three panels, each tab controlling its panel and each panel named by its tab. Set the initial selection (the first tab is selected) in the markup. Do not touch the JavaScript.

```html starter
<style>
  .tab { padding: 0.4rem 0.8rem; border: 1px solid #888; background: none; }
  .tab[aria-selected='true'] { font-weight: bold; border-bottom: 3px solid #06c; }
  .panel { padding: 0.5rem; border: 1px solid #888; }
</style>
<div class="tabs">
  <div class="tab-row">
    <button class="tab" id="tab-one">One</button>
    <button class="tab" id="tab-two" tabindex="-1">Two</button>
    <button class="tab" id="tab-three" tabindex="-1">Three</button>
  </div>
  <div class="panel" id="panel-one" tabindex="0">First panel</div>
  <div class="panel" id="panel-two" tabindex="0" hidden>Second panel</div>
  <div class="panel" id="panel-three" tabindex="0" hidden>Third panel</div>
</div>
```

```js starter
var tabs = Array.from(document.querySelectorAll('.tab'))
var panels = Array.from(document.querySelectorAll('.panel'))

function select(index, moveFocus) {
  tabs.forEach(function (tab, i) {
    var selected = i === index
    tab.setAttribute('aria-selected', String(selected))
    tab.tabIndex = selected ? 0 : -1
    panels[i].hidden = !selected
  })
  if (moveFocus) tabs[index].focus()
}

tabs.forEach(function (tab, i) {
  tab.addEventListener('click', function () {
    select(i, false)
  })
  tab.addEventListener('keydown', function (event) {
    var last = tabs.length - 1
    var next = null
    if (event.key === 'ArrowRight') next = i === last ? 0 : i + 1
    else if (event.key === 'ArrowLeft') next = i === 0 ? last : i - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    if (next === null) return
    event.preventDefault()
    select(next, true)
  })
})
```

```html solution
<style>
  .tab { padding: 0.4rem 0.8rem; border: 1px solid #888; background: none; }
  .tab[aria-selected='true'] { font-weight: bold; border-bottom: 3px solid #06c; }
  .panel { padding: 0.5rem; border: 1px solid #888; }
</style>
<div class="tabs">
  <div class="tab-row" role="tablist" aria-label="Sections">
    <button class="tab" role="tab" id="tab-one" aria-selected="true" aria-controls="panel-one">One</button>
    <button class="tab" role="tab" id="tab-two" aria-selected="false" aria-controls="panel-two" tabindex="-1">Two</button>
    <button class="tab" role="tab" id="tab-three" aria-selected="false" aria-controls="panel-three" tabindex="-1">Three</button>
  </div>
  <div class="panel" role="tabpanel" id="panel-one" aria-labelledby="tab-one" tabindex="0">First panel</div>
  <div class="panel" role="tabpanel" id="panel-two" aria-labelledby="tab-two" tabindex="0" hidden>Second panel</div>
  <div class="panel" role="tabpanel" id="panel-three" aria-labelledby="tab-three" tabindex="0" hidden>Third panel</div>
</div>
```

```js solution
var tabs = Array.from(document.querySelectorAll('.tab'))
var panels = Array.from(document.querySelectorAll('.panel'))

function select(index, moveFocus) {
  tabs.forEach(function (tab, i) {
    var selected = i === index
    tab.setAttribute('aria-selected', String(selected))
    tab.tabIndex = selected ? 0 : -1
    panels[i].hidden = !selected
  })
  if (moveFocus) tabs[index].focus()
}

tabs.forEach(function (tab, i) {
  tab.addEventListener('click', function () {
    select(i, false)
  })
  tab.addEventListener('keydown', function (event) {
    var last = tabs.length - 1
    var next = null
    if (event.key === 'ArrowRight') next = i === last ? 0 : i + 1
    else if (event.key === 'ArrowLeft') next = i === 0 ? last : i - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    if (next === null) return
    event.preventDefault()
    select(next, true)
  })
})
```

## Exercise: Part 2: Add keyboard support

The markup below is correct: roles, `aria-selected`, `aria-controls`, `aria-labelledby` and the roving `tabindex` are all in place. The JavaScript is missing, so arrow keys do nothing.

Implement the keyboard interaction with automatic activation: ArrowRight and ArrowLeft move to the next or previous tab and wrap around, Home and End jump to the first and last tab, and the focused tab is the selected one. Keep `tabindex`, `aria-selected` and the panels' `hidden` in sync. Clicking a tab should select it too.

If your code freezes the tab (for example an infinite loop), open the app with `?safe` to edit it without running it.

```html starter
<style>
  .tab { padding: 0.4rem 0.8rem; border: 1px solid #888; background: none; }
  .tab[aria-selected='true'] { font-weight: bold; border-bottom: 3px solid #06c; }
  .panel { padding: 0.5rem; border: 1px solid #888; }
</style>
<div class="tabs">
  <div role="tablist" aria-label="Sections">
    <button class="tab" role="tab" id="tab-one" aria-selected="true" aria-controls="panel-one">One</button>
    <button class="tab" role="tab" id="tab-two" aria-selected="false" aria-controls="panel-two" tabindex="-1">Two</button>
    <button class="tab" role="tab" id="tab-three" aria-selected="false" aria-controls="panel-three" tabindex="-1">Three</button>
  </div>
  <div class="panel" role="tabpanel" id="panel-one" aria-labelledby="tab-one" tabindex="0">First panel</div>
  <div class="panel" role="tabpanel" id="panel-two" aria-labelledby="tab-two" tabindex="0" hidden>Second panel</div>
  <div class="panel" role="tabpanel" id="panel-three" aria-labelledby="tab-three" tabindex="0" hidden>Third panel</div>
</div>
```

```js starter
var tabs = Array.from(document.querySelectorAll('[role="tab"]'))
var panels = Array.from(document.querySelectorAll('[role="tabpanel"]'))

// TODO 1: write select(index): for every tab set aria-selected ("true" or "false"),
//         tabIndex (0 for the selected tab, -1 for the others) and show only its panel
//         (panels[i].hidden). Then move focus to the selected tab.

// TODO 2: when a tab is clicked, select it.

// TODO 3: on keydown in a tab handle ArrowRight / ArrowLeft (wrap around),
//         Home and End (event.key). Call event.preventDefault() for keys you handle.
```

```html solution
<style>
  .tab { padding: 0.4rem 0.8rem; border: 1px solid #888; background: none; }
  .tab[aria-selected='true'] { font-weight: bold; border-bottom: 3px solid #06c; }
  .panel { padding: 0.5rem; border: 1px solid #888; }
</style>
<div class="tabs">
  <div role="tablist" aria-label="Sections">
    <button class="tab" role="tab" id="tab-one" aria-selected="true" aria-controls="panel-one">One</button>
    <button class="tab" role="tab" id="tab-two" aria-selected="false" aria-controls="panel-two" tabindex="-1">Two</button>
    <button class="tab" role="tab" id="tab-three" aria-selected="false" aria-controls="panel-three" tabindex="-1">Three</button>
  </div>
  <div class="panel" role="tabpanel" id="panel-one" aria-labelledby="tab-one" tabindex="0">First panel</div>
  <div class="panel" role="tabpanel" id="panel-two" aria-labelledby="tab-two" tabindex="0" hidden>Second panel</div>
  <div class="panel" role="tabpanel" id="panel-three" aria-labelledby="tab-three" tabindex="0" hidden>Third panel</div>
</div>
```

```js solution
var tabs = Array.from(document.querySelectorAll('[role="tab"]'))
var panels = Array.from(document.querySelectorAll('[role="tabpanel"]'))

function select(index) {
  tabs.forEach(function (tab, i) {
    var selected = i === index
    tab.setAttribute('aria-selected', String(selected))
    tab.tabIndex = selected ? 0 : -1
    panels[i].hidden = !selected
  })
  tabs[index].focus()
}

tabs.forEach(function (tab, i) {
  tab.addEventListener('click', function () {
    select(i)
  })
  tab.addEventListener('keydown', function (event) {
    var last = tabs.length - 1
    var next = null
    if (event.key === 'ArrowRight') next = i === last ? 0 : i + 1
    else if (event.key === 'ArrowLeft') next = i === 0 ? last : i - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    if (next === null) return
    event.preventDefault()
    select(next)
  })
})
```
