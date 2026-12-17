<script setup lang="ts">
import { indentWithTab } from '@codemirror/commands'
import { html } from '@codemirror/lang-html'
import { javascript } from '@codemirror/lang-javascript'
import { Annotation, EditorState } from '@codemirror/state'
import type { Extension } from '@codemirror/state'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorView, keymap } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { basicSetup } from 'codemirror'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { ExerciseCode } from '@/content/types'

type Tab = 'html' | 'js'

const props = defineProps<{
  modelValue: ExerciseCode
  /** Show the JavaScript tab. */
  hasJs: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [value: ExerciseCode] }>()

const EDITOR_ID = 'code-editor'
const HINT_ID = 'code-editor-hint'
const LABELS: Record<Tab, string> = { html: 'HTML code', js: 'JavaScript code' }

/** Marks edits that come from the parent, so they are not emitted back. */
const external = Annotation.define<boolean>()

const host = ref<HTMLElement | null>(null)
const active = ref<Tab>('html')
const states: Partial<Record<Tab, EditorState>> = {}
let view: EditorView | undefined

// Colours come from CSS variables, so the editor follows the colour scheme.
const theme = EditorView.theme(
  {
    '&': { backgroundColor: 'var(--code-bg)', color: 'var(--code-text)' },
    '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.65', overflow: 'visible' },
    '.cm-content': { caretColor: 'var(--code-caret)' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--code-caret)' },
    // The default active-line tint would lower the contrast of some syntax colours.
    '.cm-activeLine': { backgroundColor: 'transparent' },
    '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--code-text)' },
    '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection':
      { backgroundColor: 'var(--code-selection)' },
    '.cm-gutters': {
      backgroundColor: 'var(--code-bg)',
      color: 'var(--code-gutter)',
      border: 'none',
    },
    '.cm-matchingBracket': {
      backgroundColor: 'var(--code-selection)',
      outline: '1px solid var(--code-gutter)',
    },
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
      'aria-describedby': HINT_ID,
    }),
    theme,
    highlight,
    EditorView.updateListener.of((update) => {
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
  <div class="editor">
    <div v-if="hasJs" class="editor-tabs" role="group" aria-label="Code language">
      <button type="button" :aria-pressed="active === 'html'" @click="select('html')">HTML</button>
      <button type="button" :aria-pressed="active === 'js'" @click="select('js')">
        JavaScript
      </button>
    </div>
    <div ref="host" class="editor-host" />
    <div class="editor-foot">
      <p :id="HINT_ID" class="hint">Press Escape, then Tab, to leave the editor.</p>
      <slot />
    </div>
  </div>
</template>
