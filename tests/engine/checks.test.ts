import { expect, test } from 'vitest'
import {
  afterKeys,
  check,
  focusIs,
  hasRole,
  noAxeViolations,
  noErrors,
  noRole,
  notSpoken,
  spoken,
} from '@/engine/check-builders'
import { runExercise } from '@/engine/run'
import type { Assertion } from '@/engine/contract'

const meta = (id: string) => ({ id, label: id, hint: 'hint' })

async function outcome(html: string, assertion: Assertion, js = '') {
  const result = await runExercise({ html, js }, [check(meta('c'), assertion)])
  return result.checks[0]!
}

test('alternative solutions both pass "button named Save"', async () => {
  expect((await outcome('<button>Save</button>', hasRole('button', { name: 'Save' }))).passed).toBe(
    true,
  )
  const svgButton =
    '<button aria-label="Save"><svg aria-hidden="true"><circle r="4"/></svg></button>'
  expect((await outcome(svgButton, hasRole('button', { name: 'Save' }))).passed).toBe(true)
})

test('placeholder-only input fails "textbox named Email" and says what exists', async () => {
  const r = await outcome('<input placeholder="Email">', hasRole('textbox', { name: 'Email' }))
  expect(r.passed).toBe(false)
  expect(r.message).toContain('No textbox named "Email"')
  expect(r.message).toContain('Found: textbox')
})

test('failure message lists near misses', async () => {
  const r = await outcome(
    '<button>Sav</button><input aria-label="Email">',
    hasRole('button', { name: 'Save' }),
  )
  expect(r.message).toBe('No button named "Save". Found: button "Sav", textbox "Email"')
})

test('hasRole checks description and states', async () => {
  const html =
    '<button aria-expanded="false" aria-describedby="d">Menu</button><p id="d">Opens the menu</p>'
  expect(
    (
      await outcome(
        html,
        hasRole('button', {
          name: 'Menu',
          description: 'Opens the menu',
          states: { expanded: false },
        }),
      )
    ).passed,
  ).toBe(true)
  const bad = await outcome(html, hasRole('button', { name: /^Menu/, states: { expanded: true } }))
  expect(bad.passed).toBe(false)
  expect(bad.message).toContain('expanded is "false", expected "true"')
})

test('noRole fails when the role exists', async () => {
  expect((await outcome('<p>x</p>', noRole('button'))).passed).toBe(true)
  const r = await outcome('<button>Go</button>', noRole('button', { name: 'Go' }))
  expect(r.passed).toBe(false)
  expect(r.message).toContain('button "Go"')
})

test('aria-hidden star icon is not spoken; a visible one is', async () => {
  const hidden = '<button>Favourite <span aria-hidden="true">star icon</span></button>'
  expect((await outcome(hidden, notSpoken('star icon'))).passed).toBe(true)
  const visible = '<button>Favourite <span>star icon</span></button>'
  expect((await outcome(visible, notSpoken('star icon'))).passed).toBe(false)
  expect((await outcome(visible, spoken(/star icon/))).passed).toBe(true)
  const r = await outcome(visible, spoken('missing phrase'))
  expect(r.passed).toBe(false)
  expect(r.message).toContain('missing phrase')
})

test('noAxeViolations fails on duplicate ids and names the rule', async () => {
  const html =
    '<span id="x">One</span><span id="x">Two</span><button aria-labelledby="x">Go</button>'
  const r = await outcome(html, noAxeViolations())
  expect(r.passed).toBe(false)
  expect(r.message).toContain('duplicate-id-aria')
  expect((await outcome('<button>Go</button>', noAxeViolations())).passed).toBe(true)
})

test('noErrors fails with the learner error', async () => {
  const r = await outcome('<p>x</p>', noErrors(), 'throw new Error("kaput")')
  expect(r.passed).toBe(false)
  expect(r.message).toContain('kaput')
})

const TABS_HTML = `
<div role="tablist" aria-label="Sections">
  <button role="tab" id="t1" aria-selected="true" aria-controls="p1" tabindex="0">One</button>
  <button role="tab" id="t2" aria-selected="false" aria-controls="p2" tabindex="-1">Two</button>
</div>
<div role="tabpanel" id="p1" aria-labelledby="t1">First</div>
<div role="tabpanel" id="p2" aria-labelledby="t2" hidden>Second</div>`
const TABS_JS = `
const tabs = [...document.querySelectorAll('[role=tab]')]
document.querySelector('[role=tablist]').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
  const i = tabs.indexOf(document.activeElement)
  const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]
  tabs.forEach((t) => {
    t.setAttribute('aria-selected', String(t === next))
    t.tabIndex = t === next ? 0 : -1
    document.getElementById(t.getAttribute('aria-controls')).hidden = t !== next
  })
  next.focus()
})`

test('ArrowRight moves focus and selection to the second tab', async () => {
  const c = check(
    meta('tabs'),
    afterKeys(
      { focus: { role: 'tab', name: 'One' }, keys: ['ArrowRight'] },
      focusIs('tab', { name: 'Two' }),
      hasRole('tab', { name: 'Two', states: { selected: true } }),
      hasRole('tabpanel', { name: 'Two' }),
    ),
  )
  const result = await runExercise({ html: TABS_HTML, js: TABS_JS }, [c])
  expect(result.checks[0]).toMatchObject({ passed: true })
  const broken = await runExercise({ html: TABS_HTML, js: '' }, [c])
  expect(broken.checks[0]?.passed).toBe(false)
  expect(broken.checks[0]?.message).toContain('Focus should be on tab named "Two"')
})

const DIALOG_HTML = `
<button id="open">Open settings</button>
<div role="dialog" aria-modal="true" aria-label="Settings" id="dlg" hidden><button id="close">Close</button></div>`
const DIALOG_JS = `
const dlg = document.getElementById('dlg'), opener = document.getElementById('open')
opener.addEventListener('click', () => { dlg.hidden = false; document.getElementById('close').focus() })
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg.hidden) { dlg.hidden = true; opener.focus() } })`

test('Escape closes the dialog and returns focus to the opener', async () => {
  const c = check(
    meta('dialog'),
    afterKeys(
      { focus: { role: 'button', name: 'Open settings' }, keys: ['Enter'] },
      hasRole('dialog', { name: 'Settings' }),
      focusIs('button', { name: 'Close' }),
    ),
    afterKeys(
      { focus: { role: 'button', name: 'Open settings' }, keys: ['Enter', 'Escape'] },
      noRole('dialog'),
      focusIs('button', { name: 'Open settings' }),
    ),
  )
  expect((await runExercise({ html: DIALOG_HTML, js: DIALOG_JS }, [c])).checks[0]).toMatchObject({
    passed: true,
  })
  const noEscape = DIALOG_JS.replace("e.key === 'Escape'", "e.key === 'F13'")
  const r = (await runExercise({ html: DIALOG_HTML, js: noEscape }, [c])).checks[0]
  expect(r?.passed).toBe(false)
})

test('a throwing keydown handler fails that check only', async () => {
  const html = '<button id="b">Save</button>'
  const js =
    'document.getElementById("b").addEventListener("keydown", () => { throw new Error("boom in handler") })'
  const result = await runExercise({ html, js }, [
    check(meta('static'), hasRole('button', { name: 'Save' })),
    check(
      meta('keys'),
      afterKeys({ focus: { role: 'button', name: 'Save' }, keys: ['Enter'] }, hasRole('button')),
    ),
    check(meta('after'), spoken('Save')),
  ])
  expect(result.checks.map((c) => c.passed)).toEqual([true, false, true])
  expect(result.checks[1]?.message).toContain('boom in handler')
})

test('afterKeys fails clearly when the focus target is missing; focusIs needs afterKeys', async () => {
  const r = await outcome(
    '<p>x</p>',
    afterKeys({ focus: { role: 'button', name: 'Go' }, keys: ['Tab'] }),
  )
  expect(r.message).toContain('Cannot focus button named "Go"')
  const f = await outcome('<button>Go</button>', focusIs('button'))
  expect(f.message).toContain('inside afterKeys')
})

test('Tab and Shift+Tab move focus', async () => {
  const html = '<button>A</button><button>B</button>'
  const c = check(
    meta('tab'),
    afterKeys(
      { focus: { role: 'button', name: 'A' }, keys: ['Tab'] },
      focusIs('button', { name: 'B' }),
    ),
  )
  const c2 = check(
    meta('stab'),
    afterKeys(
      { focus: { role: 'button', name: 'B' }, keys: ['Shift+Tab'] },
      focusIs('button', { name: 'A' }),
    ),
  )
  const result = await runExercise({ html, js: '' }, [c, c2])
  expect(result.checks.map((x) => x.passed)).toEqual([true, true])
})

test('an assertion that throws, and a check that hangs, fail without stopping others', async () => {
  const boom: Assertion = () => {
    throw new Error('assertion exploded')
  }
  const hang: Assertion = () => new Promise(() => {})
  const result = await runExercise({ html: '<button>Go</button>', js: '' }, [
    check(meta('boom'), boom),
    check(meta('hang'), hang),
    check(meta('ok'), hasRole('button')),
  ])
  expect(result.checks.map((c) => [c.passed, c.message])).toEqual([
    [false, 'assertion exploded'],
    [false, 'Timed out'],
    [true, undefined],
  ])
}, 15000)
