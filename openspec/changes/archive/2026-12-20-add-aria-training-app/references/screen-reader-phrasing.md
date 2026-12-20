# Agent B progress (engine, tasks 2.1-2.6): all done

Test command: `pnpm exec vitest run tests/engine --reporter=default` -> 6 files, 39 tests passed (~8 s; one test waits out the 5 s check timeout on purpose). Plain `pnpm vitest run` hides console output in this shell; add `--reporter=default`.
Also clean: `pnpm exec vue-tsc --noEmit`, `pnpm exec eslint src/engine tests/engine`, `pnpm exec oxlint src/engine tests/engine`. `tsx` import of check-builders.ts works (Node-safe).

## Files
src/engine: render.ts, tree.ts, mutex.ts, speech.ts, audit.ts, check-builders.ts, tips.ts, run.ts, cross-realm.ts (new, see below)
tests/engine: render, tree, mutex, audit, checks, run (.test.ts)

## Design notes / deviations
- `runExercise` rejects with an AbortError (`isAbortError(e)`) when its signal aborts, instead of returning a value.
- `check-builders.ts` also re-exports `defineChecks` from contract.ts (task 3.2 mentions it there).
- `fresh()` computes tree and transcript up front; `press()` waits one animation frame; `afterKeys` fails if the learner code threw while keys were pressed (browsers do not throw out of dispatchEvent, so the error arrives via `ctx.errors`).
- `audit.ts` counts axe's "needs review" result for `duplicate-id-aria` as a violation (axe 4.14 files it under `incomplete`, so the spec scenario would otherwise pass).
- `tree.ts` maps `<input type=password>` to `textbox` (dom-accessibility-api returns no role for it).
- `cross-realm.ts` (side-effect module imported by speech.ts and run.ts): html-aria inside the virtual reader tests `element instanceof Element` against the app's global; elements of an iframe fail it, so EVERY `<input>` was read as "textbox" (checkbox, radio, range, submit, search...). The module makes the app's DOM constructors' `instanceof` also accept same-origin iframe elements. Tests cover it.
- Modal dialogs trap the reader: it wraps inside the dialog and never says "end of document". `readThrough` also stops at the first "end of ..., modal" phrase (cap 500 steps).
- Stepper (`createStepper(frame)`) holds the mutex from `start()` to `stop()`.
- Timeout caveat: a check that exceeds 5 s reports "Timed out" but its work keeps running until runExercise disposes its frames.
- Not done / open: none against tasks 2.1-2.6. Hidden-check frames count: one static frame plus one per `fresh()` call.

## Real virtual-reader phrasing (Chromium, iframe, 0.33.0) for lesson authors
Phrases are comma-joined: role, name, then states/properties. Each container also gets "end of X, ..." when left. Check `spoken()` patterns against these, not against NVDA/VoiceOver.
- Tabs: "tablist, Sections, orientated horizontally" / "tab, One, selected, 1 control, position 1, set size 2" / "tab, Two, not selected, position 2, set size 2" / "tabpanel, One"
- Modal dialog: "dialog, Settings, modal" (spoken twice at the start), "heading, Settings, level 2", "button, Close", "end of dialog, Settings, modal". Non-modal `<dialog open aria-label=Native>`: "dialog, Native" (also twice).
- Live regions are just read in order: "status" / "Saved" / "end of status", "alert" / "Error!" / "end of alert". `aria-live="polite"` div: just "Polite text" (no role phrase). The reader does not announce live changes during read-through.
- Checkbox: native `<input type=checkbox checked>` -> "checkbox, Newsletter, checked" (unchecked: "not checked"); `role=checkbox aria-checked=mixed` -> "checkbox, Mixed, partially checked". Radio: "radio, R, not checked". A native input with a `<label for>` also speaks the label text again as a separate phrase ("Newsletter").
- Switch: "switch, Dark mode, checked" / "switch, Wifi, not checked"
- Combobox (ARIA): "combobox, Fruit, has popup listbox, not expanded, autocomplete in list, 1 control"; options: "option, Apple, selected, position 1, set size 2", "option, Pear, not selected, ...", listbox: "listbox, Open, orientated vertically". Native select: "combobox, Size, S, has popup listbox, not expanded" then each "option, S, not selected, position 1, set size 2".
- Landmarks: "banner", "navigation, Main", "main", "contentinfo", with "end of ..." closers; unnamed banner/main have no name part.
- Headings/images: "heading, Title, level 1", "image, A cat"; `alt=""` image is not spoken.
- Lists/tables: "list" / "listitem, level 1, position 1, set size 2" / "table" / "rowgroup" / "row, Name" / "columnheader, Name" / "cell, Al".
- States: "textbox, Email, Enter an email, invalid, required" (description comes right after the name), "button, Send, disabled", "button, Bold, pressed", "button, Menu, expanded, has popup menu", "link, Here, current page", collapsed disclosure "button, Menu, not expanded".
- Description: "button, Info, More details" (aria-describedby), the tooltip element is also read as "tooltip, More details".
- Menu: "menu, orientated vertically", "menuitem, Cut, position 1, set size 1", "menuitemcheckbox, Wrap, checked, ...".
- Placeholder-only input: "textbox, placeholder Email" (name falls back to the placeholder in the reader, but the accessibility tree name is empty, so hasRole name checks fail as the spec requires). `<div role=button tabindex=0>` reads "button, Fake"; a plain clickable `<div>` reads just its text ("Click div", no role).
- Radiogroup/fieldset: "radiogroup, Size", "group, Legend".
