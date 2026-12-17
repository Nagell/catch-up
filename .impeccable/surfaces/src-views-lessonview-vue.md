---
version: 1
slug: "src-views-lessonview-vue"
primary_target: "src/views/LessonView.vue"
related_targets: ["src/App.vue","src/components/ExerciseWorkspace.vue"]
---

# Lesson screen

Scope: the lesson screen (lesson rail, theory, exercise workspace, checks); mode: Operate. Audience: the owner, an engineer learning ARIA at a desk monitor (1280–1920 px), keyboard-first. Task: read a theory slide, fix code, watch preview, screen-reader output, tree and checks update. Constraints: WCAG 2.2 AA light and dark, existing behaviour and tests stay, no new product features. Chosen from the decision round: the Audio Guide sketch (`.impeccable/mocks/decision/model-pick.html`), amended by the owner: grouped lesson rail (Basics / States / Widgets) as in the Caption Track and Line Map sketches; the workspace as ONE clean panel with inner panes; code gets the most room, also on 1280–1440 px.

## Direction contract

THESIS: Each lesson is a numbered stop on an audio guide: you build the exhibit, the guide says it out loud. Refuses the category default of three equal grey panes and a log console.

OWN-WORLD: Bright gallery white ground, deep museum teal for the rail, headings and primary controls, warm orange stop discs and the "speaking" state, green for passes; dark scheme inverts to deep teal-ink ground with the same roles. Figtree for UI and prose, JetBrains Mono for code and spoken phrases. Numbered stop discs, a wall-label card for the element under the guide's cursor, a guide bar with ordinary buttons.

STORY: The learner sees where they are in the course, reads one short slide, edits the code in the biggest pane, and hears the result immediately; failing checks read as "not yet" next steps with hints; passing everything is a small celebration on the stop disc.

FIRST VIEWPORT: Left: lesson rail with course title, progress, grouped sections of numbered stop discs (collapsible to discs only, below 1600 px collapsed by default). Then a theory column (slide, pager, "Your exhibit" task card). Then one workspace panel: header with "Stop 11 · Tabs", part tabs and progress; inside, editor pane on top (widest, HTML/JS tabs, Show solution, Reset), below it preview pane with wall label, and the guide (screen-reader) pane. Right column: checks then accessibility tree, unboxed. All visible at 1440×900 with ≥ 80 code columns.

FORM: Audio Guide, rank 1 on my grounded list (IMPECCABLE’S PICK card); seed:c954f35a9cad3b60. Signature interaction: the guide's current phrase is marked "Speaking" and the wall label shows that element's role, name and states; stepping moves both together.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
