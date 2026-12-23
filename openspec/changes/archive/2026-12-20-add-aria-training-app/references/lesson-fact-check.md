# Fact-check: aria-basics theory text

Sources: ACC = https://www.w3.org/TR/accname-1.2/ ; ARIA = https://www.w3.org/TR/wai-aria-1.2/ ; APG = https://www.w3.org/WAI/ARIA/apg/ ; MDN = developer.mozilla.org ; HTML-AAM = https://www.w3.org/TR/html-aam-1.0/ ; HTML = https://html.spec.whatwg.org/multipage/interactive-elements.html

| Lesson | Claim | Verdict | Source |
| --- | --- | --- | --- |
| 2 | header/footer not landmarks inside article/section | softened (list of sectioning content completed) | HTML-AAM |
| 3 | some browsers expose placeholder only as fallback | fixed (all browsers, last resort) | APG names-and-descriptions |
| 4 | name precedence labelledby > label > native > content > title/placeholder | correct | ACC, APG names-and-descriptions |
| 4 | aria-label on generic prohibited in ARIA 1.2 (generic, paragraph) | correct | ARIA 5.2.8.6 |
| 4 | "not announced by most screen readers" | softened ("not reliably announced") | unsourced |
| 5 | title as description only when nothing else | fixed (no aria-describedby, not already the name) | ACC description table |
| 5 | aria-errormessage support "uneven" | softened (needs aria-invalid=true; may not be announced everywhere); no primary support data fetched | ARIA aria-errormessage, MDN |
| 5 | users can switch descriptions off | softened | unsourced |
| 7 | state announced right away / aria-controls support "limited" | softened (usually / varies) | unsourced |
| 8 | "Mute, toggle button, pressed" | softened to generic wording | unsourced |
| 9 | role=alert "more forgiving, but not reliably" | fixed: MDN says most browser/AT combos announce injected role=alert, spec does not require it | MDN live regions, alert role |
| 9 | display:none region often not announced | softened ("may not"), no source; follows from "region must exist first" | unsourced |
| 9 | role=status / alert implicit atomic | correct | ARIA live region roles |
| 10 | skip target tabindex=-1 "in every browser" | softened | unsourced |
| 11 | "tab, One, selected, 1 control, position 1, set size 3" | removed (generic wording) | unsourced |
| 11 | NVDA/JAWS focus mode; VoiceOver "tab, 1 of 3" | removed, generic "real screen readers differ" | unsourced |
| 11 | arrow wrap, Tab into panel, tabindex=0 panel, auto activation | correct; Home/End marked optional | APG tabs |
| 12 | showModal: returns focus on close, inert page, Escape closes, focus first focusable/autofocus | correct | HTML spec (close steps, previously focused element), MDN dialog |
| 12 | aria-modal not needed on native modal dialog | correct (mapped to aria-modal=true) | HTML-AAM `open` |
| 12 | focus table, Tab wrap, Escape | correct | APG dialog-modal |
| 12 | "dialog, Settings, modal" announcement; "older combinations" | softened | APG dialog note, unsourced wording |
| 13 | ArrowDown/Up open + first/last, wrap, Enter, Escape | correct for list-autocomplete example (APG: opens when textbox empty) | APG combobox-autocomplete-list |
| 13 | Alt+ArrowDown | added row (opens without moving focus) | same |
| 13 | SR announcement sample "has popup listbox, ..." | softened | unsourced |
| 14 | Enter/Space open + first, Escape returns focus, Tab closes menu | correct | APG menu-button, menu |
| 14 | ArrowDown/ArrowUp on button | marked optional in APG | APG menu-button |
| 14 | menu not for site navigation | correct; reworded: APG says AT expect complex menu functionality | APG disclosure-navigation, MDN menu role |
| 14 | SRs "switch to focus or forms mode" for menu | removed | unsourced |
| 14 | SR announcement sample | softened | unsourced |

Lessons 1 and 6 reviewed, no changes. Heading levels: slide titles `#`, exercise `##`, no skips.
