import { afterEach, expect, test } from 'vitest'
import { runAudit } from '@/engine/audit'
import { renderFrame } from '@/engine/render'
import type { RenderedFrame } from '@/engine/render'

const frames: RenderedFrame[] = []
async function audit(html: string, options?: Parameters<typeof runAudit>[2]) {
  const f = await renderFrame({ html, js: '' })
  frames.push(f)
  return runAudit(f.win, f.doc.body, options)
}
afterEach(() => frames.splice(0).forEach((f) => f.dispose()))

test('duplicate ids referenced by aria-labelledby fail and name the rule', async () => {
  const violations = await audit(`<span id="x">One</span><span id="x">Two</span>
    <button aria-labelledby="x">Go</button>`)
  expect(violations.map((v) => v.id)).toContain('duplicate-id-aria')
})

test('clean markup has no violations and page-level rules are off by default', async () => {
  expect(await audit('<button>Save</button>')).toEqual([])
})

test('pageRules turns page-level rules on', async () => {
  const ids = (await audit('<p>no landmark</p>', { pageRules: true })).map((v) => v.id)
  expect(ids).toContain('region')
})

test('rules limits the audit', async () => {
  const html =
    '<img src="x.png"><span id="a">1</span><span id="a">2</span><button aria-labelledby="a">x</button>'
  expect((await audit(html, { rules: ['image-alt'] })).map((v) => v.id)).toEqual(['image-alt'])
})
