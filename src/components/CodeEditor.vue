<script setup lang="ts">
import { indentWithTab } from '@codemirror/commands'
import { html } from '@codemirror/lang-html'
import { javascript } from '@codemirror/lang-javascript'
import {
  Annotation,
  EditorState,
  RangeSetBuilder,
  StateField,
  countColumn,
} from '@codemirror/state'
import type { Extension } from '@codemirror/state'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { Decoration, EditorView, ViewPlugin, WidgetType, keymap } from '@codemirror/view'
import type { DecorationSet, ViewUpdate } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { basicSetup } from 'codemirror'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { ExerciseCode } from '@/content/types'

type Tab = 'html' | 'js'

const props = defineProps<{
  modelValue: ExerciseCode
  /** Show the JavaScript tab. */
  hasJs: boolean
  /** The exercise task, one string per paragraph; shown as a read-only header, not as code. */
  task?: string[]
}>()
const emit = defineEmits<{ 'update:modelValue': [value: ExerciseCode] }>()

const EDITOR_ID = 'code-editor'
const HINT_ID = 'code-editor-hint'
const TASK_ID = 'code-editor-task'
const LABELS: Record<Tab, string> = { html: 'HTML code', js: 'JavaScript code' }

/** Marks edits that come from the parent, so they are not emitted back. */
const external = Annotation.define<boolean>()

const host = ref<HTMLElement | null>(null)
const active = ref<Tab>('html')
/** True while the editor has focus: the pane draws the ring, the hint shows. */
const focused = ref(false)
const states: Partial<Record<Tab, EditorState>> = {}
let view: EditorView | undefined

// Every editor rule lives here, reading CSS variables, so the editor follows the colour scheme
// without being re-created. The surrounding pane (focus ring, hint) is styled in the template.
const theme = EditorView.theme(
  {
    '&': {
      flex: '1',
      minWidth: '0',
      // Clip: when no line is plain enough to measure, CodeMirror briefly adds a 99999px-wide test
      // line. Unclipped, it widens the page and a phone browser resets the scroll position.
      overflow: 'clip',
      fontSize: 'var(--text-code)',
      backgroundColor: 'var(--code-bg)',
      color: 'var(--code-text)',
    },
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': {
      fontFamily: 'var(--font-mono)',
      fontVariantLigatures: 'none',
      lineHeight: '1.7',
      overflow: 'visible',
    },
    '.cm-content': { caretColor: 'var(--code-caret)', padding: '8px 0' },
    '.cm-line': { padding: '0 12px 0 8px' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--code-caret)' },
    '.cm-activeLine': { backgroundColor: 'var(--code-line)' },
    '.cm-activeLineGutter': { backgroundColor: 'var(--code-line)', color: 'var(--code-text)' },
    '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection':
      { backgroundColor: 'var(--code-selection)' },
    '.cm-gutters': {
      backgroundColor: 'var(--code-gutter-bg)',
      color: 'var(--code-gutter)',
      border: 'none',
      borderRight: '1px solid var(--code-rule)',
      fontVariantNumeric: 'tabular-nums',
    },
    '.cm-lineNumbers .cm-gutterElement': { padding: '0 8px 0 12px' },
    // Code room: folding stays available from the keyboard, its gutter column goes.
    '.cm-foldGutter': { display: 'none !important' },
    '.cm-matchingBracket': {
      backgroundColor: 'var(--code-selection)',
      outline: '1px solid var(--code-gutter)',
    },
    // The exercise task, shown as a comment above line 1. No margin: CodeMirror measures block
    // widgets without it, and the gutter numbers would sit that far above their lines. The gap
    // below is a border in the code background, the rule above it an inset shadow.
    '.cm-task': {
      margin: '0',
      padding: '12px 16px',
      boxShadow: 'inset 0 -1px var(--code-rule)',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-code)',
      fontStyle: 'italic',
      fontVariantLigatures: 'none',
      lineHeight: '1.6',
      color: 'var(--syn-punct)',
      backgroundColor: 'var(--code-head)',
      borderBottom: '8px solid var(--code-bg)',
    },
    '.cm-task p': { margin: '0' },
    '.cm-task p + p': { marginTop: '8px' },
  },
  { dark: false },
)

const highlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.tagName, tags.keyword, tags.standard(tags.tagName)], color: 'var(--syn-tag)' },
    { tag: [tags.attributeName, tags.propertyName, tags.variableName], color: 'var(--syn-attr)' },
    {
      tag: [tags.attributeValue, tags.string, tags.number, tags.bool],
      color: 'var(--syn-string)',
    },
    {
      tag: [tags.angleBracket, tags.punctuation, tags.bracket, tags.operator, tags.separator],
      color: 'var(--syn-punct)',
    },
    { tag: [tags.comment, tags.meta], color: 'var(--syn-punct)', fontStyle: 'italic' },
    {
      tag: [tags.function(tags.variableName), tags.definition(tags.variableName)],
      color: 'var(--syn-tag)',
    },
    { tag: tags.invalid, color: 'var(--syn-invalid)' },
  ]),
)

/** The task as a comment block before line 1: it scrolls with the code and is not part of the document. */
class TaskWidget extends WidgetType {
  constructor(
    private readonly paragraphs: string[],
    private readonly marks: [string, string],
  ) {
    super()
  }

  eq(other: TaskWidget): boolean {
    return (
      this.marks[0] === other.marks[0] && this.paragraphs.join('\n') === other.paragraphs.join('\n')
    )
  }

  toDOM(): HTMLElement {
    const dom = document.createElement('div')
    dom.className = 'cm-task'
    dom.id = TASK_ID
    // The text reaches screen readers as the editor's description, not as part of its value.
    dom.setAttribute('aria-hidden', 'true')
    dom.contentEditable = 'false'
    const mark = (text: string): HTMLElement => {
      const span = document.createElement('span')
      span.className = 'cm-task-mark'
      span.textContent = text
      return span
    }
    this.paragraphs.forEach((text, index) => {
      const line = document.createElement('p')
      if (index === 0) line.append(mark(`${this.marks[0]} `))
      line.append(text)
      if (index === this.paragraphs.length - 1) line.append(mark(` ${this.marks[1]}`))
      dom.append(line)
    })
    return dom
  }

  ignoreEvent(): boolean {
    return true
  }
}

function taskBlock(tab: Tab): Extension {
  const paragraphs = props.task ?? []
  if (paragraphs.length === 0) return []
  const marks: [string, string] = tab === 'html' ? ['<!--', '-->'] : ['/*', '*/']
  const decorations = Decoration.set([
    Decoration.widget({ widget: new TaskWidget(paragraphs, marks), block: true, side: -1 }).range(
      0,
    ),
  ])
  return StateField.define<DecorationSet>({
    create: () => decorations,
    update: (value) => value,
    provide: (field) => EditorView.decorations.from(field),
  })
}

/** Hanging indent: a wrapped line continues under its own indentation, not at column 0. */
function indentDecorations(view: EditorView): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>()
  let last = -1
  for (const { from, to } of view.visibleRanges) {
    for (let pos = from; pos <= to;) {
      const line = view.state.doc.lineAt(pos)
      pos = line.to + 1
      if (line.from <= last) continue
      last = line.from
      const columns = countColumn(/^[ \t]*/.exec(line.text)![0], view.state.tabSize)
      if (columns > 0) {
        builder.add(
          line.from,
          line.from,
          Decoration.line({
            attributes: {
              style: `padding-left: calc(8px + ${columns}ch); text-indent: -${columns}ch`,
            },
          }),
        )
      }
    }
  }
  return builder.finish()
}

const hangingIndent = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet
    constructor(view: EditorView) {
      this.decorations = indentDecorations(view)
    }
    update(update: ViewUpdate): void {
      if (update.docChanged || update.viewportChanged)
        this.decorations = indentDecorations(update.view)
    }
  },
  { decorations: (plugin) => plugin.decorations },
)

function extensionsFor(tab: Tab): Extension[] {
  return [
    basicSetup,
    tab === 'html' ? html() : javascript(),
    EditorView.lineWrapping,
    // Tab indents. CodeMirror's tab-focus mode lets Escape, then Tab (within
    // two seconds) move focus out instead.
    keymap.of([indentWithTab]),
    EditorView.contentAttributes.of({
      id: EDITOR_ID,
      'aria-label': LABELS[tab],
      'aria-describedby': props.task?.length ? `${TASK_ID} ${HINT_ID}` : HINT_ID,
      'aria-keyshortcuts': 'Escape Tab',
    }),
    taskBlock(tab),
    hangingIndent,
    theme,
    highlight,
    EditorView.updateListener.of((update) => {
      if (update.focusChanged) focused.value = update.view.hasFocus
      if (!update.docChanged || update.transactions.some((t) => t.annotation(external))) return
      emit('update:modelValue', { ...props.modelValue, [tab]: update.state.doc.toString() })
    }),
  ]
}

function createState(tab: Tab, doc: string): EditorState {
  return EditorState.create({ doc, extensions: extensionsFor(tab) })
}

function select(tab: Tab): void {
  if (!view || tab === active.value) return
  states[active.value] = view.state
  active.value = tab
  view.setState(states[tab] ?? createState(tab, props.modelValue[tab]))
}

/** Bring the editor in line with code changed from outside (Reset). */
function sync(value: ExerciseCode): void {
  if (!view) return
  for (const tab of ['html', 'js'] as const) {
    if (tab === active.value) {
      if (view.state.doc.toString() !== value[tab]) {
        view.dispatch({
          changes: { from: 0, to: view.state.doc.length, insert: value[tab] },
          annotations: external.of(true),
        })
      }
    } else if (states[tab] && states[tab].doc.toString() !== value[tab]) {
      states[tab] = createState(tab, value[tab])
    }
  }
}

onMounted(() => {
  if (!host.value) return
  view = new EditorView({ state: createState('html', props.modelValue.html), parent: host.value })
})
onBeforeUnmount(() => view?.destroy())

watch(() => props.modelValue, sync, { deep: true })
watch(
  () => props.hasJs,
  (has) => {
    if (!has) select('html')
  },
)
</script>

<template>
  <section
    class="flex min-h-0 flex-1 basis-0 flex-col overflow-auto bg-code-bg data-[focused=true]:-outline-offset-3 data-[focused=true]:outline-3 data-[focused=true]:outline-ring max-[1099px]:min-h-96 max-[1099px]:flex-none max-[1099px]:overflow-visible"
    aria-labelledby="editor-heading"
    :data-focused="focused"
  >
    <Tabs
      class="flex flex-[1_0_auto] flex-col gap-0 max-[1099px]:flex-none"
      :model-value="active"
      @update:model-value="select($event as Tab)"
    >
      <div
        class="pane-head sticky top-0 z-[3] border-b-code-rule bg-code-head max-[1099px]:static"
      >
        <h2 id="editor-heading">Code editor</h2>
        <TabsList v-if="hasJs" aria-label="Code language">
          <TabsTrigger value="html">HTML</TabsTrigger>
          <TabsTrigger value="js">JavaScript</TabsTrigger>
        </TabsList>
      </div>
      <!-- One editor view serves both languages, so one panel follows the selected tab. -->
      <TabsContent v-if="hasJs" :value="active" force-mount class="flex flex-[1_0_auto]">
        <div ref="host" class="flex flex-[1_0_auto]" />
      </TabsContent>
      <div v-else ref="host" class="flex flex-[1_0_auto]" />
      <div
        class="sticky bottom-0 z-[3] flex flex-none flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-code-rule bg-code-head px-4 py-2 max-[1099px]:static"
      >
        <p
          :id="HINT_ID"
          class="m-0 text-sm text-muted-foreground"
          :class="{ invisible: !focused }"
        >
          Press Escape, then Tab, to leave the editor.
        </p>
        <slot />
      </div>
    </Tabs>
  </section>
</template>
