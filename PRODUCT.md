# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: one front-end engineer (the owner) who wants to learn ARIA properly, beyond `aria-label`, and found existing tutorials too passive. Works through lessons at a desk on a large monitor, keyboard-first, in sessions of 20–60 minutes, coming back over days.

Possible later: colleagues on the owner's team, and an audience if the material is turned into a talk. Not built for anonymous public learners yet.

## Product Purpose

An interactive ARIA course. Each lesson is short theory followed by broken code the learner fixes, while the app shows what a screen reader would announce, the accessibility tree, and live checks. Success: the learner can predict what assistive technology will announce for a piece of markup and can build the common ARIA widgets (tabs, dialog, combobox, menu button) with correct keyboard behaviour.

## Positioning

You hear your markup. A simulated screen reader, the computed accessibility tree and behaviour-based checks react to every edit, so ARIA is learned by doing and seeing consequences, not by reading attribute lists.

## Operating Context

- Runs locally (`pnpm dev`), static build, no backend or accounts.
- A lesson session: read 2–4 theory slides, then edit code in the editor and watch the preview, screen-reader transcript, accessibility tree and checklist update; ask for hints, reveal the solution as a diff, or reset.
- Progress, edits and position are remembered in the browser between sessions.
- Lessons are authored as Markdown plus a `checks.ts` per lesson; new courses and lessons are added without app code changes.

## Capabilities and Constraints

- First course "ARIA basics": 14 lessons, 18 exercises; widget lessons in two parts (fix the markup, then write keyboard/focus JS).
- Screen-reader output is simulated (virtual screen reader), not NVDA/VoiceOver/JAWS; lessons say where real readers differ.
- Learner code runs in a same-origin iframe; safe mode (`?safe`) recovers from frozen code.
- English only. No deployment yet.

## Brand Commitments

- Name in use: "ARIA training" (working title, not binding).
- Confirmed feel: a friendly course: warm, spacious, encouraging, with small celebratory touches when an exercise passes. (Owner's choice, 2026-12-16.)

## Evidence on Hand

- Real lesson content in `content/aria-basics/` (14 lessons, sources linked to WAI-ARIA APG and MDN).
- No users, testimonials or metrics exist; do not invent any.

## Product Principles

1. Consequences over explanations: every edit shows what changes for a screen-reader user.
2. The course practises what it teaches: the interface itself must be an exemplary accessible app.
3. Encourage, don't grade: failing checks are next steps with hints, never red walls.
4. Keyboard-first and focus-respecting: nothing steals focus from the learner's editor.

## Accessibility & Inclusion

WCAG 2.2 AA for the app interface in light and dark schemes, fully keyboard operable, landmarks and labelled panels, polite single summary announcements. Enforced by an axe test and the vuejs-accessibility linter. Motion must respect `prefers-reduced-motion`.
