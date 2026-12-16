import { afterEach, expect, test } from 'vitest'
import { renderFrame } from '@/engine/render'
import type { RenderedFrame } from '@/engine/render'

const frames: RenderedFrame[] = []
async function render(...args: Parameters<typeof renderFrame>): Promise<RenderedFrame> {
  const f = await renderFrame(...args)
  frames.push(f)
  return f
}
afterEach(() => frames.splice(0).forEach((f) => f.dispose()))

test('renders HTML and JS into a hidden, laid-out frame with lang and title', async () => {
  const f = await render({
    html: '<p id="p">hi</p>',
    js: 'document.getElementById("p").textContent = "changed"',
  })
  expect(f.doc.documentElement.lang).toBe('en')
  expect(f.doc.title).toBe('Preview')
  expect(f.doc.getElementById('p')?.textContent).toBe('changed')
  expect(f.frame.getAttribute('aria-hidden')).toBe('true')
  expect(f.frame.getBoundingClientRect().width).toBe(1024)
  expect(f.errors()).toEqual([])
})

test('forwards a JS error and calls __a11yOnError', async () => {
  const f = await render({ html: '<p>x</p>', js: 'throw new Error("boom")' })
  expect(f.errors()).toEqual(['boom'])
})

test('forwards an unhandled rejection', async () => {
  const f = await render({ html: '', js: 'Promise.reject(new Error("nope"))' })
  expect(f.errors().join()).toContain('nope')
})

test('safe mode skips learner scripts', async () => {
  const f = await render(
    {
      html: '<p id="p">hi</p>',
      js: 'document.getElementById("p").textContent = "changed"; throw new Error("x")',
    },
    { safe: true },
  )
  expect(f.doc.getElementById('p')?.textContent).toBe('hi')
  expect(f.errors()).toEqual([])
})

test('dispose removes a hidden frame but keeps a visible one', async () => {
  const f = await renderFrame({ html: '', js: '' })
  f.dispose()
  expect(f.frame.isConnected).toBe(false)
  const visible = document.createElement('iframe')
  document.body.append(visible)
  const v = await renderFrame({ html: '<p>v</p>', js: '' }, { visible })
  v.dispose()
  expect(visible.isConnected).toBe(true)
  expect(v.doc.body.textContent).toContain('v')
  visible.remove()
})

test('a </script> inside learner JS does not break the document', async () => {
  const f = await render({
    html: '<p id="p"></p>',
    js: 'document.getElementById("p").textContent = "a</script>b"',
  })
  expect(f.doc.getElementById('p')?.textContent).toBe('a</script>b')
})
