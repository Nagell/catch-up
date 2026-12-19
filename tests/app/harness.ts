import { EditorView } from '@codemirror/view'
import { cdp, page } from 'vitest/browser'
import { nextTick } from 'vue'
import { createMemoryHistory } from 'vue-router'
import { createTrainingApp } from '@/app'
import { buildCatalog } from '@/content/catalog'
import type { Course, ParsedCourse, ParsedLesson } from '@/content/types'
import type { LessonChecks } from '@/engine/contract'
import type { TrainingApp } from '@/app'

const courseModules = import.meta.glob<ParsedCourse>('./content/*/course.md', {
  eager: true,
  import: 'default',
})
const lessonModules = import.meta.glob<ParsedLesson>('./content/*/*/lesson.md', {
  eager: true,
  import: 'default',
})
const checkModules = import.meta.glob<LessonChecks>('./content/*/*/checks.ts', {
  eager: true,
  import: 'default',
})

/** The demo course the app tests run against (never the real `content/`). */
export function demoCourses(): Course[] {
  return buildCatalog({ courses: courseModules, lessons: lessonModules, checks: checkModules })
}

/** An in-memory `Storage`, so tests never touch the real localStorage. */
export class MemoryStorage implements Storage {
  private items = new Map<string, string>()
  get length(): number {
    return this.items.size
  }
  clear(): void {
    this.items.clear()
  }
  getItem(key: string): string | null {
    return this.items.get(key) ?? null
  }
  key(index: number): string | null {
    return [...this.items.keys()][index] ?? null
  }
  removeItem(key: string): void {
    this.items.delete(key)
  }
  setItem(key: string, value: string): void {
    this.items.set(key, value)
  }
}

export interface MountedApp extends TrainingApp {
  host: HTMLElement
  storage: Storage
  unmount(): void
}

export interface MountOptions {
  path?: string
  storage?: Storage
  safe?: boolean
}

/** Mount the app on the demo courses with memory history and in-memory storage. */
export async function mountApp(options: MountOptions = {}): Promise<MountedApp> {
  const storage = options.storage ?? new MemoryStorage()
  const history = createMemoryHistory()
  const created = createTrainingApp({
    courses: demoCourses(),
    safe: options.safe,
    storage,
    history,
  })
  const host = document.createElement('div')
  document.body.append(host)
  await created.router.push(options.path ?? '/')
  await created.router.isReady()
  created.app.mount(host)
  return {
    ...created,
    host,
    storage,
    unmount() {
      created.progress.dispose()
      created.app.unmount()
      host.remove()
      resetScheme()
    },
  }
}

/** Take the colour scheme off `<html>`: the app sets it there, and it would leak into the next test. */
export function resetScheme(): void {
  document.documentElement.classList.remove('light', 'dark')
  document.documentElement.style.removeProperty('color-scheme')
}

/** Emulate the operating system's colour scheme. */
export async function emulateScheme(scheme: 'light' | 'dark'): Promise<void> {
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-color-scheme', value: scheme }],
  })
}

export { page }

/** The CodeMirror view of the editor that is currently shown. */
export function editorView(host: HTMLElement): EditorView {
  const content = host.querySelector<HTMLElement>('[role="textbox"]')
  const view = content && EditorView.findFromDOM(content)
  if (!view) throw new Error('No editor in the app')
  return view
}

/** The editor's lines (without the task block), found through the view instead of CodeMirror's class names. */
export function editorLines(host: HTMLElement): HTMLElement[] {
  return [...editorView(host).contentDOM.children].filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.id !== 'code-editor-task',
  )
}

/** Replace the editor's text the way typing would (an edit from the user, not from the app). */
export async function typeCode(host: HTMLElement, text: string): Promise<void> {
  const view = editorView(host)
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } })
  await nextTick()
}

/** The text of the live region that announces the check summary. */
export function announcement(host: HTMLElement): string {
  return host.querySelector('[data-testid="check-announcement"]')?.textContent?.trim() ?? ''
}

/** Wait until every CSS transition and animation on the page has finished (e.g. a dialog fading in). */
export async function settled(): Promise<void> {
  await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)))
}

export const LONG = { timeout: 10_000 }
