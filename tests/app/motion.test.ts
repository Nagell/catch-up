import { afterEach, describe, expect, test } from 'vitest'
import { cdp, page } from 'vitest/browser'
import { mountApp } from './harness'
import type { MountedApp } from './harness'

let mounted: MountedApp | undefined
afterEach(async () => {
  mounted?.unmount()
  mounted = undefined
  await emulateMotion('no-preference')
})

async function emulateMotion(value: 'reduce' | 'no-preference'): Promise<void> {
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value }],
  })
}

async function open(): Promise<MountedApp> {
  mounted = await mountApp({ path: '/demo/buttons' })
  await expect.element(page.getByRole('heading', { level: 1, name: 'Buttons' })).toBeVisible()
  return mounted
}

const treeButton = () => page.getByRole('button', { name: 'Accessibility tree' })
const running = () => document.getAnimations().length

describe('reduced motion', () => {
  test('opening the accessibility tree shows it at once, with nothing running', async () => {
    await emulateMotion('reduce')
    await open()
    await treeButton().click() // closes: the tree starts open
    await expect
      .element(page.getByRole('list', { name: 'Accessible elements' }))
      .not.toBeInTheDocument()
    expect(running()).toBe(0)
    await treeButton().click()
    // The moment the tree is there, no animation or transition is running on it (a running one would last 180 ms).
    await expect
      .element(page.getByText('Role, name, description and states', { exact: false }))
      .toBeVisible()
    expect(running()).toBe(0)
    const content = page
      .getByText('Role, name, description and states', { exact: false })
      .element().parentElement!
    expect(getComputedStyle(content).animationName).toBe('none')
    expect(getComputedStyle(treeButton().element()).transitionDuration).toBe('0s')
    expect(getComputedStyle(document.getElementById('pane-tree')!).transitionDuration).toBe('0s')
  })

  test('hovering and pressing a button shows both states and runs no transition', async () => {
    await emulateMotion('reduce')
    await open()
    const reset = page.getByRole('button', { name: 'Reset', exact: true })
    const button = reset.element()
    // The phone-sized test viewport cuts the button at the fold; a mouse event at an off-screen point reaches nothing.
    button.scrollIntoView({ block: 'center' })
    const rest = getComputedStyle(button).backgroundColor
    await reset.hover()
    expect(getComputedStyle(button).backgroundColor).not.toBe(rest)
    const hovered = getComputedStyle(button).backgroundColor
    const box = button.getBoundingClientRect()
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    expect(document.elementFromPoint(point.x, point.y)).toBe(button)
    await cdp().send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      ...point,
      button: 'left',
      clickCount: 1,
    })
    try {
      expect(getComputedStyle(button).backgroundColor).not.toBe(hovered)
      expect(getComputedStyle(button).translate).toBe('0px 1px')
      expect(running()).toBe(0)
      expect(getComputedStyle(button).transitionDuration).toBe('0s')
    } finally {
      await cdp().send('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        ...point,
        button: 'left',
        clickCount: 1,
      })
    }
  })

  test('a dialog opens with nothing running', async () => {
    await emulateMotion('reduce')
    await open()
    await page.getByRole('button', { name: 'Show solution' }).click()
    await expect.element(page.getByRole('alertdialog')).toBeVisible()
    expect(running()).toBe(0)
  })
})

describe('with motion allowed (the control for the tests above)', () => {
  test('the same actions do run the shared transitions', async () => {
    await emulateMotion('no-preference')
    await open()
    const reset = page.getByRole('button', { name: 'Reset', exact: true })
    expect(getComputedStyle(reset.element()).transitionDuration).toBe('0.12s')
    await reset.hover()
    expect(running()).toBeGreaterThan(0)
    await treeButton().click()
    expect(running()).toBeGreaterThan(0)
    expect(getComputedStyle(document.getElementById('pane-tree')!).transitionDuration).toBe('0.18s')
  })

  test('dialogs and menus enter with the shared durations and easing', async () => {
    await emulateMotion('no-preference')
    await open()
    await page.getByRole('button', { name: 'Show solution' }).click()
    const dialog = page.getByRole('alertdialog').element()
    const style = getComputedStyle(dialog)
    expect(style.animationName).not.toBe('none')
    expect(style.animationDuration).toBe('0.18s')
    expect(style.animationTimingFunction).toBe('cubic-bezier(0.2, 0, 0, 1)')
  })
})
