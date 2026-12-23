import { expect, test } from 'vitest'
import { virtual } from '@guidepup/virtual-screen-reader'

test('virtual screen reader works inside a same-origin srcdoc iframe', async () => {
  const iframe = document.createElement('iframe')
  iframe.srcdoc = `<!doctype html><html lang="en"><head><title>t</title></head><body>
    <label for="e">Email</label><input id="e">
    <button aria-expanded="false">Menu</button></body></html>`
  const loaded = new Promise((r) => iframe.addEventListener('load', r, { once: true }))
  document.body.append(iframe)
  await loaded
  const doc = iframe.contentDocument!
  await virtual.start({ container: doc.body })
  for (let i = 0; i < 10; i++) await virtual.next()
  const log = await virtual.spokenPhraseLog()
  console.log(JSON.stringify(log))
  await virtual.press('Tab')
  expect(doc.activeElement?.id).toBe('e')
  await virtual.stop()
  expect(log.join(' ')).toMatch(/textbox, Email/)
  expect(log.join(' ')).toMatch(/button, Menu, not expanded/)
})
