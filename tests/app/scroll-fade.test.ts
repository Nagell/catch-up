import { afterEach, describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { LONG, mountApp } from './harness'
import type { MountedApp } from './harness'

let mounted: MountedApp | undefined
afterEach(() => mounted?.unmount())

async function open(): Promise<MountedApp> {
  mounted = await mountApp({ path: '/demo/buttons' })
  await expect.element(page.getByRole('heading', { level: 1, name: 'Buttons' })).toBeVisible()
  await expect.element(page.getByRole('list', { name: 'Transcript' }), LONG).toBeVisible()
  return mounted
}

/** The fade that follows a scroller: it is shown while more content is below. */
function fadeAfter(scroller: HTMLElement): HTMLElement {
  const fade = scroller.nextElementSibling
  if (!(fade instanceof HTMLElement) || !fade.classList.contains('scroll-fade')) {
    throw new Error('no scroll-fade after the scroller')
  }
  return fade
}

const shown = (fade: HTMLElement) => fade.hasAttribute('data-visible')

describe('scroll fade', () => {
  // The same mechanism serves the slide text, the checks and the transcript.
  for (const [role, name] of [
    ['group', 'Lesson text'],
    ['group', 'Check results'],
    ['list', 'Transcript'],
  ] as const) {
    test(`${name}: the fade shows while more is below and goes at the end`, async () => {
      await open()
      const scroller = page.getByRole(role, { name }).element() as HTMLElement
      const fade = fadeAfter(scroller)
      // Pin the region to a short box so it has to scroll, whatever the window size.
      scroller.style.setProperty('flex', 'none')
      scroller.style.setProperty('height', '40px')
      scroller.style.setProperty('overflow', 'auto')
      await expect.poll(() => shown(fade), LONG).toBe(true)

      scroller.scrollTop = scroller.scrollHeight
      await expect.poll(() => shown(fade), LONG).toBe(false)

      scroller.scrollTop = 0
      await expect.poll(() => shown(fade), LONG).toBe(true)
    })

    test(`${name}: the fade never takes pointer events`, async () => {
      await open()
      const fade = fadeAfter(page.getByRole(role, { name }).element() as HTMLElement)
      expect(getComputedStyle(fade).pointerEvents).toBe('none')
      expect(fade.getAttribute('aria-hidden')).toBe('true')
    })
  }

  test('a region that fits shows no fade', async () => {
    await open()
    const scroller = page.getByRole('group', { name: 'Check results' }).element() as HTMLElement
    scroller.style.setProperty('height', '600px')
    scroller.style.setProperty('flex', 'none')
    await expect.poll(() => shown(fadeAfter(scroller)), LONG).toBe(false)
  })
})

describe('guide bar buttons', () => {
  test('a disabled step button reads as off: no fill, muted icon, not-allowed', async () => {
    await open()
    await page.getByRole('button', { name: 'Step mode' }).click()
    const previous = page.getByRole('button', { name: 'Previous item' })
    await expect.element(previous).toBeVisible()
    const button = previous.element() as HTMLButtonElement
    const enabledColor = getComputedStyle(button).color
    expect(getComputedStyle(button).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    button.disabled = true
    // The colours transition for 120 ms: wait until they settle.
    await expect.poll(() => getComputedStyle(button).backgroundColor, LONG).toBe('rgba(0, 0, 0, 0)')
    const off = getComputedStyle(button)
    expect(off.cursor).toBe('not-allowed')
    await expect.poll(() => getComputedStyle(button).color, LONG).not.toBe(enabledColor)
  })
})
