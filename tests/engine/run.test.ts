import { expect, test } from 'vitest'
import { check, hasRole, afterKeys } from '@/engine/check-builders'
import { createStepper, runExercise } from '@/engine/run'
import { renderFrame } from '@/engine/render'
import { nativeFirstTips } from '@/engine/tips'
import { extractTree } from '@/engine/tree'

const meta = (id: string) => ({ id, label: id, hint: 'hint' })

test('div role=button passes a button check and yields a native-first tip', async () => {
  const html = '<div role="button" tabindex="0">Save</div>'
  const result = await runExercise({ html, js: '' }, [
    check(meta('btn'), hasRole('button', { name: 'Save' })),
  ])
  expect(result.checks[0]?.passed).toBe(true)
  expect(result.tips).toEqual([
    { message: expect.stringContaining('role="button" on <div>: a native <button> is simpler') },
  ])
})

test('native elements and svg role=img give no tip', async () => {
  const f = await renderFrame({
    html: '<button>Go</button><button role="button">Dup</button><svg role="img" aria-label="x"></svg><nav>n</nav>',
    js: '',
  })
  expect(nativeFirstTips(extractTree(f.doc.body))).toEqual([])
  f.dispose()
})

test('page focus is restored after a run with keyboard checks', async () => {
  const textarea = document.createElement('textarea')
  document.body.append(textarea)
  textarea.focus()
  expect(document.activeElement).toBe(textarea)
  const html = '<button>A</button><button>B</button>'
  await runExercise({ html, js: '' }, [
    check(meta('k'), afterKeys({ focus: { role: 'button', name: 'A' }, keys: ['Tab'] })),
  ])
  expect(document.activeElement).toBe(textarea)
  textarea.remove()
})

test('result carries tree, transcript, errors and audit violations', async () => {
  const result = await runExercise({ html: '<img src="x.png">', js: 'throw new Error("e1")' }, [])
  expect(result.errors).toEqual(['e1'])
  expect(result.auditViolations.map((v) => v.id)).toContain('image-alt')
  expect(result.transcript.at(-1)).toBe('end of document')
})

test('safe mode runs checks without learner JS', async () => {
  const js = 'document.body.innerHTML = ""'
  const code = { html: '<button>Go</button>', js }
  const c = [check(meta('b'), hasRole('button', { name: 'Go' }))]
  expect((await runExercise(code, c)).checks[0]?.passed).toBe(false)
  expect((await runExercise(code, c, { safe: true })).checks[0]?.passed).toBe(true)
})

test('stepper reads step by step and releases the lock on stop', async () => {
  const visible = document.createElement('iframe')
  document.body.append(visible)
  const f = await renderFrame(
    { html: '<button>Save</button><button>Cancel</button>', js: '' },
    { visible },
  )
  const stepper = createStepper(f)
  const phrases = [await stepper.start()]
  phrases.push(await stepper.next(), await stepper.next())
  phrases.push(await stepper.previous())
  console.log('STEPPER', JSON.stringify(phrases))
  await stepper.stop()
  // lock is free again: a run completes
  const result = await runExercise({ html: '<p>x</p>', js: '' }, [])
  expect(result.transcript.length).toBeGreaterThan(0)
  expect(phrases.join(' ')).toContain('Save')
  visible.remove()
})
