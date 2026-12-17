import { reactive } from 'vue'
import type { ExerciseCode } from '@/content/types'

/** localStorage key; the version prefix allows a later migration. */
export const STORAGE_KEY = 'a11y-training:v1'
/** Where an unreadable stored value is kept. */
export const CORRUPT_KEY = `${STORAGE_KEY}:corrupt`

export interface SavedExercise {
  code: ExerciseCode
  /** Hash of the starter the code was saved against; a mismatch means the lesson changed. */
  starterHash: string
  /** Set once all checks passed; stays set when later edits break them. */
  done: boolean
}

export interface SavedLesson {
  slide: number
  /** Exercise id, '' when none was chosen yet. */
  exercise: string
}

export interface ProgressData {
  last: { course: string; lesson: string } | null
  /** Keyed `course/lesson`. */
  lessons: Record<string, SavedLesson>
  /** Keyed `course/lesson/exercise`. */
  exercises: Record<string, SavedExercise>
  /** The learner's choice for the lesson list; absent until they choose. */
  railCollapsed?: boolean
}

export interface Progress {
  /** Reactive, so lists and marks update when progress changes. Do not mutate directly. */
  readonly data: ProgressData
  setLast(course: string, lesson: string): void
  getLesson(course: string, lesson: string): SavedLesson | undefined
  setLesson(course: string, lesson: string, patch: Partial<SavedLesson>): void
  getExercise(key: string): SavedExercise | undefined
  /** Save edited code; keeps the `starterHash` of the first save so stale edits stay detectable. */
  saveCode(key: string, code: ExerciseCode, starterHash: string): void
  /** Replace the code with a fresh starter and adopt its hash. Keeps the done mark. */
  resetCode(key: string, code: ExerciseCode, starterHash: string): void
  markDone(key: string, code: ExerciseCode, starterHash: string): void
  isDone(key: string): boolean
  /** Whether the learner collapsed the lesson list; undefined until they choose. */
  getRailCollapsed(): boolean | undefined
  setRailCollapsed(collapsed: boolean): void
  /** Write pending changes now. */
  flush(): void
  /** Flush and stop listening for `pagehide`. */
  dispose(): void
}

export interface ProgressOptions {
  storage?: Storage
  /** Delay before changes are written; default 300 ms. */
  debounceMs?: number
}

export function lessonKey(course: string, lesson: string): string {
  return `${course}/${lesson}`
}

export function exerciseKey(course: string, lesson: string, exercise: string): string {
  return `${course}/${lesson}/${exercise}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isCode(value: unknown): value is ExerciseCode {
  return isRecord(value) && typeof value.html === 'string' && typeof value.js === 'string'
}

function isSavedExercise(value: unknown): value is SavedExercise {
  return (
    isRecord(value) &&
    isCode(value.code) &&
    typeof value.starterHash === 'string' &&
    typeof value.done === 'boolean'
  )
}

function isSavedLesson(value: unknown): value is SavedLesson {
  return isRecord(value) && Number.isInteger(value.slide) && typeof value.exercise === 'string'
}

function isProgressData(value: unknown): value is ProgressData {
  if (!isRecord(value)) return false
  const { last, lessons, exercises, railCollapsed } = value
  const lastOk =
    last === null ||
    (isRecord(last) && typeof last.course === 'string' && typeof last.lesson === 'string')
  return (
    lastOk &&
    (railCollapsed === undefined || typeof railCollapsed === 'boolean') &&
    isRecord(lessons) &&
    Object.values(lessons).every(isSavedLesson) &&
    isRecord(exercises) &&
    Object.values(exercises).every(isSavedExercise)
  )
}

function emptyData(): ProgressData {
  return { last: null, lessons: {}, exercises: {} }
}

/**
 * Read saved progress. An unreadable value is kept once under `CORRUPT_KEY`
 * (an existing backup is not overwritten) and progress starts empty.
 */
export function loadProgress(storage: Storage): ProgressData {
  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return emptyData()
  }
  if (raw === null) return emptyData()
  try {
    const parsed: unknown = JSON.parse(raw)
    if (isProgressData(parsed)) return parsed
  } catch {
    // falls through to the backup below
  }
  try {
    if (storage.getItem(CORRUPT_KEY) === null) storage.setItem(CORRUPT_KEY, raw)
  } catch {
    // storage unavailable: nothing to back up to
  }
  return emptyData()
}

/**
 * Create the progress store: loads saved data, writes changes after a short
 * pause and flushes them when the page is hidden or closed.
 */
export function createProgress(options: ProgressOptions = {}): Progress {
  const storage = options.storage ?? window.localStorage
  const debounceMs = options.debounceMs ?? 300
  const data = reactive(loadProgress(storage))
  let timer: ReturnType<typeof setTimeout> | undefined

  function flush(): void {
    if (timer === undefined) return
    clearTimeout(timer)
    timer = undefined
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // quota or private mode: progress just is not saved
    }
  }

  function changed(): void {
    if (timer !== undefined) clearTimeout(timer)
    timer = setTimeout(flush, debounceMs)
  }

  window.addEventListener('pagehide', flush)

  return {
    data,
    setLast(course, lesson) {
      if (data.last?.course === course && data.last.lesson === lesson) return
      data.last = { course, lesson }
      changed()
    },
    getLesson: (course, lesson) => data.lessons[lessonKey(course, lesson)],
    setLesson(course, lesson, patch) {
      const key = lessonKey(course, lesson)
      const current = data.lessons[key] ?? { slide: 0, exercise: '' }
      data.lessons[key] = { ...current, ...patch }
      changed()
    },
    getExercise: (key) => data.exercises[key],
    saveCode(key, code, starterHash) {
      const current = data.exercises[key]
      data.exercises[key] = {
        code: { ...code },
        starterHash: current?.starterHash ?? starterHash,
        done: current?.done ?? false,
      }
      changed()
    },
    resetCode(key, code, starterHash) {
      data.exercises[key] = {
        code: { ...code },
        starterHash,
        done: data.exercises[key]?.done ?? false,
      }
      changed()
    },
    markDone(key, code, starterHash) {
      const current = data.exercises[key]
      if (current?.done) return
      data.exercises[key] = current
        ? { ...current, done: true }
        : { code: { ...code }, starterHash, done: true }
      changed()
    },
    isDone: (key) => data.exercises[key]?.done === true,
    getRailCollapsed: () => data.railCollapsed,
    setRailCollapsed(collapsed) {
      if (data.railCollapsed === collapsed) return
      data.railCollapsed = collapsed
      changed()
    },
    flush,
    dispose() {
      flush()
      window.removeEventListener('pagehide', flush)
    },
  }
}
