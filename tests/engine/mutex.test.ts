import { afterEach, expect, test } from 'vitest'
import { Mutex } from '@/engine/mutex'
import { renderFrame } from '@/engine/render'
import type { RenderedFrame } from '@/engine/render'
import { isAbortError, runExercise } from '@/engine/run'
import { readThrough } from '@/engine/speech'

const frames: RenderedFrame[] = []
afterEach(() => frames.splice(0).forEach((f) => f.dispose()))

test('mutex runs critical sections one after another', async () => {
  const mutex = new Mutex()
  const log: string[] = []
  const section = (name: string, ms: number) =>
    mutex.runExclusive(async () => {
      log.push(`${name}:start`)
      await new Promise((r) => setTimeout(r, ms))
      log.push(`${name}:end`)
    })
  await Promise.all([section('a', 30), section('b', 5), section('c', 1)])
  expect(log).toEqual(['a:start', 'a:end', 'b:start', 'b:end', 'c:start', 'c:end'])
})

test('mutex releases after an error', async () => {
  const mutex = new Mutex()
  await expect(mutex.runExclusive(async () => Promise.reject(new Error('x')))).rejects.toThrow('x')
  expect(await mutex.runExclusive(async () => 'ok')).toBe('ok')
})

test('two overlapping read-throughs never interleave', async () => {
  const a = await renderFrame({ html: '<button>Alpha</button><button>Alpha two</button>', js: '' })
  const b = await renderFrame({ html: '<button>Beta</button><button>Beta two</button>', js: '' })
  frames.push(a, b)
  const [ta, tb] = await Promise.all([readThrough(a.doc, a.win), readThrough(b.doc, b.win)])
  expect(ta.join(' ')).toContain('Alpha two')
  expect(ta.join(' ')).not.toContain('Beta')
  expect(tb.join(' ')).toContain('Beta two')
  expect(tb.join(' ')).not.toContain('Alpha')
  expect(ta.at(-1)).toBe('end of document')
})

test('a superseded run rejects with an AbortError and a newer run still succeeds', async () => {
  const old = new AbortController()
  const code = { html: '<button>Save</button>', js: '' }
  const stale = runExercise(code, [], { signal: old.signal })
  const staleOutcome = stale.then(
    () => 'finished',
    (e: unknown) => (isAbortError(e) ? 'aborted' : 'other'),
  )
  const latest = runExercise({ html: '<button>New</button>', js: '' }, [])
  old.abort()
  expect(await staleOutcome).toBe('aborted')
  const result = await latest
  expect(result.transcript.join(' ')).toContain('New')
})

test('read-through ends inside an open modal dialog instead of looping', async () => {
  const f = await renderFrame({
    html: '<div role="dialog" aria-modal="true" aria-label="Settings"><button>Close</button></div>',
    js: '',
  })
  frames.push(f)
  const transcript = await readThrough(f.doc, f.win)
  expect(transcript.length).toBeLessThan(10)
  expect(transcript.at(-1)).toBe('end of dialog, Settings, modal')
})

test('native inputs keep their roles inside the runner frame (cross-realm)', async () => {
  const f = await renderFrame({
    html: '<input type="checkbox" aria-label="News"><input type="radio" aria-label="R">',
    js: '',
  })
  frames.push(f)
  const text = (await readThrough(f.doc, f.win)).join(' | ')
  expect(text).toContain('checkbox, News, not checked')
  expect(text).toContain('radio, R, not checked')
})
