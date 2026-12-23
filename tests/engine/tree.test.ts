import { afterEach, expect, test } from 'vitest'
import { renderFrame } from '@/engine/render'
import type { RenderedFrame } from '@/engine/render'
import { extractTree } from '@/engine/tree'

const frames: RenderedFrame[] = []
async function tree(html: string) {
  const f = await renderFrame({ html, js: '' })
  frames.push(f)
  return extractTree(f.doc.body)
}
afterEach(() => frames.splice(0).forEach((f) => f.dispose()))

test('input labelled Password with a description', async () => {
  const nodes = await tree(`<label for="pw">Password</label>
    <input id="pw" type="password" aria-describedby="hint" required>
    <p id="hint">At least 12 characters</p>`)
  const input = nodes.find((n) => n.name === 'Password')
  expect(input).toMatchObject({
    role: 'textbox',
    name: 'Password',
    description: 'At least 12 characters',
    explicitRole: false,
  })
  expect(input?.states['required']).toBe('true')
})

test('skips generic and hidden nodes, keeps descending, tracks depth', async () => {
  const nodes = await tree(`<div><div>
    <ul><li><button aria-expanded="false" aria-haspopup="menu">Menu</button></li></ul>
    <h2>Title</h2>
    <div aria-hidden="true"><button>Hidden</button></div>
    <div hidden><button>Hidden 2</button></div>
    <div style="display:none"><button>Hidden 3</button></div></div></div>`)
  expect(nodes.map((n) => `${n.depth}:${n.role}:${n.name}`)).toEqual([
    '0:list:',
    '1:listitem:',
    '2:button:Menu',
    '0:heading:Title',
  ])
  expect(nodes[2]?.states).toEqual({ expanded: 'false', haspopup: 'menu' })
  expect(nodes[3]?.states['level']).toBe('2')
})

test('reads native and ARIA states and the explicit role flag', async () => {
  const nodes = await tree(`<input type="checkbox" checked aria-label="A">
    <button disabled>B</button>
    <div role="switch" aria-checked="true" tabindex="0">C</div>
    <div role="tab" aria-selected="true">D</div>`)
  expect(nodes[0]?.states['checked']).toBe('true')
  expect(nodes[1]?.states['disabled']).toBe('true')
  expect(nodes[2]).toMatchObject({ role: 'switch', explicitRole: true })
  expect(nodes[2]?.states['checked']).toBe('true')
  expect(nodes[3]?.states['selected']).toBe('true')
})
