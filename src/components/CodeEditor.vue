<script setup lang="ts">
import { indentWithTab } from '@codemirror/commands'
import { html } from '@codemirror/lang-html'
import { javascript } from '@codemirror/lang-javascript'
import { Annotation, EditorState } from '@codemirror/state'
import type { Extension } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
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

// The editor is a light surface in both colour schemes: CodeMirror's default
// syntax colours are made for a light background.
const theme = EditorView.theme(
  {
    '&': { backgroundColor: '#ffffff', color: '#1b1f24', minHeight: '12rem' },
    '.cm-content': { fontFamily: 'var(--font-mono)', fontSize: '0.9rem' },
    // The default active-line tint lowers the contrast of some syntax colours below AA.
    '.cm-activeLine': { backgroundColor: 'transparent' },
    '.cm-gutters': { backgroundColor: '#f3f4f6', color: '#4b5563', border: 'none' },
  },
  { dark: false },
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
    <p :id="HINT_ID" class="hint">Press Escape, then Tab, to leave the editor.</p>
    <div ref="host" class="editor-host" />
  </div>
</template>
