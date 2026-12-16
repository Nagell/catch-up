---
id: parts
title: Two parts
order: 2
---

# Parts

Theory.

## Exercise: Menu disclosure

Open the menu with Enter.

```html starter
<button aria-expanded="false">Menu</button>
<div id="panel" hidden>Secret</div>
```

```js starter
const button = document.querySelector('button')
button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') === 'true'
  button.setAttribute('aria-expanded', String(!open))
  document.getElementById('panel').hidden = open
})
```

```html solution
<button aria-expanded="false">Menu</button>
<div id="panel" hidden>Secret</div>
```

```js solution
const button = document.querySelector('button')
button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') === 'true'
  button.setAttribute('aria-expanded', String(!open))
  document.getElementById('panel').hidden = open
})
```

## Exercise: Throwing script

The script throws.

```html starter
<p>Hello</p>
```

```js starter
throw new Error('boom')
```

```html solution
<p>Hello</p>
```

```js solution
console.log('fixed')
```
