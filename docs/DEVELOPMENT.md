# Development

An interactive ARIA training app. You get broken markup in a code editor, fix it, and the app tells you what a screen reader would say about it and which checks pass. Everything runs in the browser, there is no backend.

A lesson is a few theory slides followed by one or more exercises. Each exercise has starter HTML (and optionally JavaScript) that is broken on purpose, a live preview, the accessibility tree, a simulated screen reader read-through and a checklist. "Show solution" opens the reference solution next to your own code. Code and progress are kept in `localStorage`.

Stack: Vite 8, Vue 3.5, TypeScript 6, Tailwind CSS 4, shadcn-vue (on Reka UI), CodeMirror 6, Vitest 5 in browser mode, pnpm. Fonts: Inter and JetBrains Mono, self-hosted.

## Quick start

```sh
pnpm install
pnpm exec playwright install chromium   # only needed for the browser tests
pnpm dev
```

Open the URL Vite prints. Add `?safe` (for example `http://localhost:5173/?safe`) to never run the learner's JavaScript, see [Known limits](#known-limits).

Other scripts: `pnpm build`, `pnpm preview` (serves the built app), `pnpm format`.

## How it works

```
CodeMirror editor
      |  html + js
      v
runner iframe (same origin, srcdoc)
      |
      +--> virtual screen reader (@guidepup/virtual-screen-reader)  -> transcript
      +--> dom-accessibility-api                                   -> role, name, description, states
      +--> axe-core                                                -> audit violations
                      |
                      v
              checks (content/<course>/<lesson>/checks.ts) -> checklist
```

The learner's code is written into the `srcdoc` of an iframe: the HTML first, then the JavaScript as a classic script. A hidden runner frame (offscreen, not `display: none`, so focus and name computation keep working) is what the checks inspect, the visible preview is a second frame with the same code. Keyboard checks render the code again in a fresh frame and drive it with `@testing-library/user-event`.

The frame is same-origin on purpose. The engine reads the DOM, moves focus and dispatches key events directly, which a sandboxed cross-origin frame would not allow. The price is that learner code runs with the app's privileges (same `localStorage`, same page). That is fine for a training tool where you type the code yourself, and it is also why lesson content counts as trusted code.

## Writing lessons

### Layout

```
content/
  aria-basics/            one folder per course
    course.md             id, title, order + a short description
    01-semantics/
      lesson.md           theory + exercises
      checks.ts           checks for every exercise
```

`course.md`:

```md
---
id: aria-basics
title: ARIA basics
order: 1
---

From native HTML semantics to accessible names, states and widgets.
```

Create a lesson from the template:

```sh
pnpm new-lesson <course> <slug>   # pnpm new-lesson aria-basics 15-tree-view
```

It creates `content/<course>/<slug>/{lesson.md,checks.ts}`. The lesson id is the slug without its leading number, the title is derived from it and `order` is the highest sibling order plus 1. It refuses a bad slug, an unknown course (no `course.md`) and an existing folder. Edit the generated files, they are a working example.

### lesson.md

A complete minimal lesson:

````md
---
id: fake-button
title: Real buttons
order: 15
sources:
  - {
      title: 'MDN: button',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button',
    }
---

# Use the element that exists

A `<div>` with a click handler has no role and no keyboard support.

---

# What a screen reader says

A real `<button>` is announced as "Save, button" and works with Enter and Space.

## Exercise: Fix the fake button

Make the control below a real button that is announced as "Save".

```html starter
<div class="button" onclick="alert('Saved')">Save</div>
```

```html solution
<button type="button" onclick="alert('Saved')">Save</button>
```
````

Rules:

- Frontmatter: `id`, `title` and `order` are required. `sources` is an optional list of `{ title, url }` with `http(s)` URLs. `section` is an optional heading (for example `Basics`); the lesson list groups consecutive lessons that share a section under it, and lessons without one sit ungrouped at the top.
- Slides: a line of exactly `---` before the first exercise starts a new slide. A `#` heading is the slide title. Headings may not skip levels, and the first one may be at most `##`. Headings are shifted down one level in the page, so `#` renders as an `h2`.
- A lesson needs at least one slide before the first exercise.
- An exercise starts at `## Exercise: <title>` and runs to the next exercise or the end of the file. After the first exercise `---` is a plain horizontal rule, not a slide break. Text before the code blocks is the exercise intro (Markdown).
- Code blocks are tagged ` ```html starter `, ` ```html solution `, and optionally ` ```js starter ` and ` ```js solution `. HTML is required in both roles. JS must be present in both or in neither. Other tags (` ```css starter `) are an error: put CSS in a `<style>` element inside the html block.
- Ids: course, lesson and exercise ids match `^[a-z0-9][a-z0-9-]*$`. The exercise id is its title slugified (`Fix the fake button` becomes `fix-the-fake-button`) and is the key in `checks.ts`.
- Renaming an exercise title changes its id: rename the key in `checks.ts` too. Lesson ids and lesson `order` values must be unique within a course, course ids and orders across courses. A `checks.ts` key that matches no exercise, or an exercise without checks, fails the catalog.
- All of this is validated when the content loads and the error names the file.
- Content is trusted code. Markdown allows raw HTML, and `checks.ts` and exercise JavaScript are executed as is. Do not accept lessons from people you would not give commit access.
- Learner edits are saved per exercise together with a hash of the starter. If you change a starter, the app keeps showing the code saved earlier and adds a "Lesson updated" notice. Press Reset to load the new starter, and do the same while writing a lesson.

### checks.ts

Keys are exercise ids, values are lists of checks:

```ts
import { defineChecks } from '@/engine/contract'
import { afterKeys, check, hasRole, noAxeViolations, spoken } from '@/engine/check-builders'

export default defineChecks({
  'fix-the-fake-button': [
    check(
      {
        id: 'save-is-button',
        label: 'Save is a button',
        hint: 'Use a <button> element instead of a <div>.',
      },
      hasRole('button', { name: 'Save' }),
    ),
  ],
})
```

`check(meta, ...assertions)` runs the assertions in order and reports the first failure. It has a 5 second timeout (`CHECK_TIMEOUT_MS`) and a throwing assertion fails the check with the error message. `meta` is `{ id, label, hint }`: `id` is unique within the exercise, `label` is what the learner must achieve and `hint` is shown when the check fails.

Builders in `src/engine/check-builders.ts`:

| Builder                                           | Purpose                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check(meta, ...assertions)`                      | One checklist item made of assertions that must all pass.                                                                                                                                                                                                                                                                   |
| `hasRole(role, { name?, description?, states? })` | An element with this role exists. `name` and `description` are an exact trimmed string or a `RegExp`, `states` is e.g. `{ expanded: false, level: 2 }`.                                                                                                                                                                     |
| `noRole(role, { name? })`                         | No element with this role (and name) exists.                                                                                                                                                                                                                                                                                |
| `spoken(pattern)`                                 | Some phrase of the read-through contains the text (case-insensitive) or matches the `RegExp`.                                                                                                                                                                                                                               |
| `notSpoken(pattern)`                              | No phrase contains or matches it.                                                                                                                                                                                                                                                                                           |
| `noAxeViolations({ rules?, pageRules? }?)`        | axe-core finds no violations. `rules` limits to rule ids, `pageRules: true` turns page-level rules on (off by default, exercises are fragments).                                                                                                                                                                            |
| `noErrors()`                                      | The learner's JavaScript has not thrown.                                                                                                                                                                                                                                                                                    |
| `focusIs(role, { name? })`                        | Focus is on this element. Only valid inside `afterKeys`.                                                                                                                                                                                                                                                                    |
| `afterKeys({ focus?, keys }, ...assertions)`      | Render again in a fresh frame, focus `focus: { role, name? }`, press `keys` (`KeyboardEvent.key` names: `"Tab"`, `"Shift+Tab"`, `"Enter"`, `" "`, `"ArrowRight"`...), then run the assertions on the result. Fails if the code throws while handling the keys. Without `focus`, keys go to whatever has focus after render. |

A local assertion is a function from the context to `{ passed, message? }` (sync or async). Use it when no builder fits:

```ts
import type { Assertion } from '@/engine/contract'

const labelIsShort: Assertion = (ctx) => {
  const button = ctx.tree.find((n) => n.role === 'button')
  return button && button.name.length <= 20
    ? { passed: true }
    : { passed: false, message: 'The button name should be 20 characters or less.' }
}
```

`ctx` has `tree` (role, name, description, states, depth, element), `transcript`, `errors`, `audit()` and `fresh()`. The full contract is in `src/engine/contract.ts`.

Hints should point at the concept, not give the answer: "The panel is hidden at first. Which state tells that to a screen reader?" Write failure messages for someone who does not know the fix yet. A good check set fails on the starter (at least one check) and passes on the solution, `lessons.test.ts` enforces both.

## Styling

Styling is Tailwind CSS v4, configured CSS-first in `src/styles/main.css`: there is no `tailwind.config` file. That file holds the colour tokens (light in `:root`, dark in `.dark`), the `@theme` blocks that turn them into utilities, the motion tokens, the base element rules, the `.slide` block for Markdown slides and a few custom utilities (`focus-ring`, `pane-head`, `scroll-fade`). Components use utility classes in their templates. The visual rules (colours and their roles, sizes, states) are in [DESIGN.md](../DESIGN.md).

The UI components in `src/components/ui` come from shadcn-vue (`components.json` holds its settings). To add one:

```sh
pnpm dlx shadcn-vue@latest add <name>
```

Then fix up the generated files: icons come from `@lucide/vue` and `cn` from `@/lib/utils`. Check `package.json` after adding: the CLI once added a bogus `cn` dependency and imported `cn` from `'cn'`. Restyle the new component to the shared scale in DESIGN.md (32 px or 24 px controls, 8 px corners, 1 px border, the `focus-ring` utility).

### Theme

The theme menu in the lesson rail offers System, Light and Dark. The choice is stored in `localStorage` under `a11y-training:theme`, and the app puts a `dark` or `light` class on `<html>`. A small inline script in `index.html` applies the stored choice before the first paint, so the page never flashes the other scheme. Its key must match `THEME_STORAGE_KEY` in `src/theme.ts` (a test checks this). The live preview always stays light.

## Testing and linting

```sh
pnpm test        # vitest run: a node project and a browser (Chromium) project
pnpm lint        # oxlint . && eslint .
pnpm typecheck   # vue-tsc --noEmit
pnpm build       # vue-tsc --noEmit && vite build
```

`tests/lessons.test.ts` discovers every lesson (and the scaffold template) and verifies every exercise: the starter fails at least one check, the reference solution passes all of them. Run one lesson with e.g. `pnpm test -t "aria-basics/07"`. Content rules (parser, catalog, scaffold) have node tests in `tests/node/`, the app and engine run in the browser project. `pnpm test:watch`, `pnpm lint:oxlint` and `pnpm lint:eslint` exist too.

## Known limits

- The screen reader is simulated (`@guidepup/virtual-screen-reader`). NVDA, VoiceOver and JAWS differ in what they announce and in how, so treat the transcript as a teaching aid and test real widgets with real assistive technology.
- The keyboard is emulated by `user-event`: Tab, Enter and Space are simulated and some browser default actions (native `<dialog>` Escape handling, for example) do not happen. That is why the dialog lesson uses `role="dialog"`.
- A synchronous infinite loop in learner JavaScript freezes the tab, because the frame shares the page's thread. Reload with `?safe` to skip the learner's JavaScript and fix the code.
- Live regions are not announced in the read-through. The transcript is a top-to-bottom reading of the final DOM, not a recording of changes.
