import '@/engine/cross-realm'
import userEvent from '@testing-library/user-event'
import { virtual } from '@guidepup/virtual-screen-reader'
import { afterEach, expect, test } from 'vitest'
import { renderFrame } from '@/engine/render'

let iframe: HTMLIFrameElement | undefined
afterEach(() => iframe?.remove())

const CODE = {
  html: '<h1>Title</h1><button aria-expanded="false" onclick="this.setAttribute(\'aria-expanded\',\'true\')">Menu</button><button>Other</button>',
  js: '',
}

test('spike: the reader cursor and last phrase follow real focus in a visible frame', async () => {
  iframe = document.createElement('iframe')
  iframe.style.cssText = 'width:400px;height:200px'
  document.body.append(iframe)
  const frame = await renderFrame(CODE, { visible: iframe })
  await virtual.start({ container: frame.doc.body, window: frame.win, displayCursor: true })
  try {
    const buttons = frame.doc.querySelectorAll('button')
    buttons[0]!.focus()
    await new Promise((r) => setTimeout(r, 50))
    expect(await virtual.lastSpokenPhrase()).toBe('button, Menu, not expanded')
    expect(virtual.activeNode).toBe(buttons[0])
    const user = userEvent.setup({ document: frame.doc })
    await user.tab()
    await new Promise((r) => setTimeout(r, 50))
    expect(await virtual.lastSpokenPhrase()).toBe('button, Other')
    // A state change is not announced by the reader on its own.
    await user.tab({ shift: true })
    await user.keyboard('{Enter}')
    await new Promise((r) => setTimeout(r, 50))
    expect(await virtual.lastSpokenPhrase()).toBe('button, Menu, not expanded')
    // A synthetic focusin on the focused element makes the reader re-announce it.
    buttons[0]!.dispatchEvent(
      new (frame.win as Window & typeof globalThis).FocusEvent('focusin', { bubbles: true }),
    )
    await new Promise((r) => setTimeout(r, 50))
    expect(await virtual.lastSpokenPhrase()).toBe('button, Menu, expanded')
  } finally {
    await virtual.stop()
  }
})
