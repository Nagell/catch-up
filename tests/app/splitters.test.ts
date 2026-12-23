import { afterEach, beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { LONG, mountApp, MemoryStorage } from './harness'
import type { MountedApp } from './harness'

let mounted: MountedApp | undefined
beforeEach(async () => {
  vi.restoreAllMocks()
  await page.viewport(1440, 900)
  await expect.poll(() => window.innerWidth).toBe(1440)
  onTestFinished(() => page.viewport(414, 896))
})
afterEach(() => mounted?.unmount())

async function open(storage?: Storage): Promise<MountedApp> {
  mounted = await mountApp({ path: '/demo/buttons', storage })
  await expect.element(page.getByRole('heading', { level: 1, name: 'Buttons' })).toBeVisible()
  await expect
    .poll(() => page.getByTestId('columns').element()!.getBoundingClientRect().width, LONG)
    .toBeGreaterThan(900)
  return mounted
}

function handle(host: HTMLElement, label: string): HTMLElement {
  const el = [...host.querySelectorAll<HTMLElement>('[role="separator"]')].find(
    (h) => h.getAttribute('aria-label') === label,
  )
  if (!el) throw new Error(`No splitter named ${label}`)
  return el
}

function widthOf(host: HTMLElement, selector: string): number {
  return host.querySelector(selector)!.getBoundingClientRect().width
}

/** The editor column is as wide as its labelled editor region. */
function editorWidth(): number {
  return page.getByRole('region', { name: 'Code editor' }).element().getBoundingClientRect().width
}

function pointer(el: Element, type: string, x: number, y = 100): void {
  el.dispatchEvent(
    new PointerEvent(type, {
      clientX: x,
      clientY: y,
      pointerId: 7,
      button: 0,
      bubbles: true,
      cancelable: true,
    }),
  )
}

describe('splitters', () => {
  test('every boundary is a labelled separator with its position exposed', async () => {
    const app = await open()
    const labels = [...app.host.querySelectorAll('[role="separator"]')].map((h) =>
      h.getAttribute('aria-label'),
    )
    expect(labels).toEqual([
      'Resize slide and checks',
      'Resize slide column and editor',
      'Resize editor and preview',
      'Resize preview and guide',
      'Resize guide and accessibility tree',
    ])
    for (const separator of app.host.querySelectorAll('[role="separator"]')) {
      expect(separator.getAttribute('tabindex')).toBe('0')
      const now = Number(separator.getAttribute('aria-valuenow'))
      expect(now).toBeGreaterThanOrEqual(Number(separator.getAttribute('aria-valuemin')))
      expect(now).toBeLessThanOrEqual(Number(separator.getAttribute('aria-valuemax')))
      expect(document.getElementById(separator.getAttribute('aria-controls')!)).not.toBeNull()
    }
  })

  test('dragging the editor/preview splitter left widens the preview and highlights the handle until release', async () => {
    const app = await open()
    const separator = handle(app.host, 'Resize editor and preview')
    const before = widthOf(app.host, '#pane-preview')
    const editorBefore = editorWidth()
    const box = separator.getBoundingClientRect()
    const x = box.left + box.width / 2
    pointer(separator, 'pointerdown', x)
    await expect.poll(() => separator.getAttribute('data-dragging') === 'true').toBe(true)
    expect(document.documentElement.classList.contains('is-resizing')).toBe(true)
    pointer(window.document.body, 'pointermove', x - 100)
    await expect.poll(() => widthOf(app.host, '#pane-preview')).toBeGreaterThan(before + 60)
    expect(editorWidth()).toBeLessThan(editorBefore - 60)
    expect(separator.getAttribute('data-dragging') === 'true').toBe(true)
    await expect
      .poll(() => getComputedStyle(separator, '::before').backgroundColor)
      .toBe('rgb(242, 140, 40)')
    pointer(window.document.body, 'pointerup', x - 100)
    await expect.poll(() => separator.getAttribute('data-dragging') === 'true').toBe(false)
    expect(document.documentElement.classList.contains('is-resizing')).toBe(false)
  })

  test('the editor never goes below its minimum', async () => {
    const app = await open()
    const separator = handle(app.host, 'Resize editor and preview')
    const x = separator.getBoundingClientRect().left + 12
    pointer(separator, 'pointerdown', x)
    pointer(document.body, 'pointermove', x - 1200)
    await expect.poll(() => editorWidth()).toBeGreaterThanOrEqual(339)
    pointer(document.body, 'pointerup', x - 1200)
    expect(editorWidth()).toBeLessThan(400)
  })

  test('ArrowLeft five times widens the preview in steps and changes the announced value', async () => {
    const app = await open()
    const separator = handle(app.host, 'Resize editor and preview')
    const now = () => Number(separator.getAttribute('aria-valuenow'))
    const start = now()
    const width = widthOf(app.host, '#pane-preview')
    separator.focus()
    const { userEvent } = await import('vitest/browser')
    for (let i = 0; i < 5; i++) await userEvent.keyboard('{ArrowLeft}')
    await expect.poll(now).toBeGreaterThan(start)
    expect(now()).toBe(Math.min(start + 10, Number(separator.getAttribute('aria-valuemax'))))
    await expect.poll(() => widthOf(app.host, '#pane-preview')).toBeGreaterThan(width + 100)
    await userEvent.keyboard('{Home}')
    await expect.poll(now).toBe(Number(separator.getAttribute('aria-valuemin')))
    await userEvent.keyboard('{End}')
    await expect.poll(now).toBe(Number(separator.getAttribute('aria-valuemax')))
  })

  test('horizontal splitters answer ArrowUp and ArrowDown', async () => {
    const app = await open()
    const separator = handle(app.host, 'Resize preview and guide')
    const start = Number(separator.getAttribute('aria-valuenow'))
    separator.focus()
    const { userEvent } = await import('vitest/browser')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await expect.poll(() => Number(separator.getAttribute('aria-valuenow'))).toBe(start + 4)
    await userEvent.keyboard('{ArrowUp}')
    await expect.poll(() => Number(separator.getAttribute('aria-valuenow'))).toBe(start + 2)
  })

  test('sizes are saved and restored after a remount', async () => {
    const storage = new MemoryStorage()
    const first = await open(storage)
    const separator = handle(first.host, 'Resize editor and preview')
    separator.focus()
    const { userEvent } = await import('vitest/browser')
    for (let i = 0; i < 3; i++) await userEvent.keyboard('{ArrowLeft}')
    const width = await vi.waitFor(() => {
      const value = widthOf(first.host, '#pane-preview')
      expect(value).toBeGreaterThan(0)
      return value
    })
    await expect.poll(() => Number(separator.getAttribute('aria-valuenow'))).toBe(35)
    first.progress.flush()
    expect(JSON.parse(storage.getItem('a11y-training:v1')!).layout.preview).toBe(35)
    first.unmount()
    mounted = undefined
    const second = await open(storage)
    await expect
      .poll(() =>
        Number(handle(second.host, 'Resize editor and preview').getAttribute('aria-valuenow')),
      )
      .toBe(35)
    expect(Math.abs(widthOf(second.host, '#pane-preview') - width)).toBeLessThan(4)
  })

  test('invalid saved sizes fall back to the defaults', async () => {
    const storage = new MemoryStorage()
    storage.setItem(
      'a11y-training:v1',
      JSON.stringify({
        last: null,
        lessons: {},
        exercises: {},
        layout: { preview: 'wide', theory: -5, stage: 1000, treeOpen: 'yes' },
      }),
    )
    const app = await open(storage)
    expect(
      Number(handle(app.host, 'Resize editor and preview').getAttribute('aria-valuenow')),
    ).toBe(29)
  })

  test('sizes saved for an older default layout are dropped once', async () => {
    const storage = new MemoryStorage()
    storage.setItem(
      'a11y-training:v1',
      JSON.stringify({
        last: null,
        lessons: {},
        exercises: {},
        layout: { preview: 60, theory: 30 },
      }),
    )
    const app = await open(storage)
    const separator = handle(app.host, 'Resize editor and preview')
    expect(Number(separator.getAttribute('aria-valuenow'))).toBe(29)
    separator.focus()
    const { userEvent } = await import('vitest/browser')
    await userEvent.keyboard('{ArrowLeft}')
    app.progress.flush()
    expect(JSON.parse(storage.getItem('a11y-training:v1')!).layout.version).toBe(3)
  })

  test('the accessibility tree can be collapsed, and the choice is remembered', async () => {
    const storage = new MemoryStorage()
    const app = await open(storage)
    const toggle = page.getByRole('button', { name: 'Accessibility tree' })
    await expect.element(toggle).toHaveAttribute('aria-expanded', 'true')
    await toggle.click()
    await expect.element(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(
      [...app.host.querySelectorAll('[role="separator"]')].map((h) => h.getAttribute('aria-label')),
    ).not.toContain('Resize guide and accessibility tree')
    app.progress.flush()
    expect(JSON.parse(storage.getItem('a11y-training:v1')!).layout.treeOpen).toBe(false)
  })
})
