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

OWN-WORLD: Neutral grey gallery ground: warm off-white page with white panes, graphite rail and guide bar, a quiet grey code surface; dark scheme inverts to a graphite ground with the same roles. Warm orange is the only accent (current stop disc, the "speaking" state, active splitter), green appears only for passes. Figtree for UI and prose, JetBrains Mono for code and spoken phrases. Numbered stop discs and a guide bar with ordinary buttons; the guide line carries the focused element's role, name and states.

STORY: The learner sees where they are in the course, reads one short slide, edits the code in the biggest pane, and hears the result immediately; failing checks read as "not yet" next steps with hints; passing everything is a small celebration on the stop disc.

FIRST VIEWPORT: Left: lesson rail with course title, progress, grouped sections of numbered stop discs (collapsed to discs only below 1600 px by default). Then ONE workspace panel: a header with the stop disc, title, part tabs and check count, and under it three columns divided by 1px hairlines that are also the splitters (a quiet grip at rest, orange on hover, focus and drag). Theory column: slide with pager, the checks under it. Editor column: the widest, code surface with the task as a comment block at the start of the code, HTML/JS tabs, Show solution, Reset. Preview column: live preview, the screen-reader guide with its graphite bar, the collapsible accessibility tree. Every pane shares one header pattern. Target at 1440×900 with the default split: about 80 code columns (at least 65 at 1280 px) and at least five of the checks visible.

FORM: Audio Guide, rank 1 on my grounded list (IMPECCABLE’S PICK card); seed:c954f35a9cad3b60. Signature interaction: the guide's reading list marks the phrase being spoken ("Speaking") on its own row, and in step mode the guide line follows the learner's real focus in the preview, carrying that element's role, name and states.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
