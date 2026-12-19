import axe from 'axe-core'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { editorView, emulateScheme, LONG, mountApp, settled, typeCode } from './harness'
import type { MountedApp } from './harness'

let mounted: MountedApp | undefined
beforeEach(() => {
  vi.restoreAllMocks()
})
afterEach(async () => {
  mounted?.unmount()
  await setScheme('light')
})

const setScheme = emulateScheme

/** Audit the app (not the learner's preview, nor the hidden runner frames) and describe each violation. */
async function violationsIn(host: HTMLElement): Promise<string[]> {
  const results = await axe.run({ include: [host], exclude: [['iframe']] })
  return results.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(' | ')})`,
  )
}

/** Open a lesson with failing checks, an open hint and step mode, so most of the interface is on screen. */
async function openBusyLesson(): Promise<MountedApp> {
  const app = await mountApp({ path: '/demo/parts/menu-disclosure' })
  await expect
    .element(page.getByText('All checks pass — exercise complete').first(), LONG)
    .toBeVisible()
  await typeCode(app.host, '<button>Menu</button><button aria-expanded="maybe">Other</button>')
  await expect.element(page.getByText('0 of 1 checks pass').first(), LONG).toBeVisible()
  await page.getByRole('button', { name: /^Hint for/ }).click()
  await page.getByRole('button', { name: 'Step mode' }).click()
  await page.getByRole('tab', { name: 'JavaScript' }).click()
  return app
}

describe.each(['light', 'dark'] as const)('app accessibility, %s scheme', (scheme) => {
  test('emulates the colour scheme', async () => {
    await setScheme(scheme)
    expect(matchMedia('(prefers-color-scheme: dark)').matches).toBe(scheme === 'dark')
  })

  test('a lesson with every panel open has no axe violations', async () => {
    await setScheme(scheme)
    mounted = await openBusyLesson()
    // Proves the stylesheet is applied and follows the emulated scheme.
    expect(getComputedStyle(document.body).backgroundColor).toBe(
      scheme === 'dark' ? 'rgb(14, 15, 17)' : 'rgb(242, 242, 240)',
    )
    expect(await violationsIn(mounted.host)).toEqual([])
  })

  test('the first lesson with theory and a finished exercise has no axe violations', async () => {
    await setScheme(scheme)
    mounted = await mountApp({ path: '/demo/buttons' })
    await expect.element(page.getByText('0 of 2 checks pass').first(), LONG).toBeVisible()
    await typeCode(mounted.host, '<button type="button">Save</button>')
    await expect
      .element(page.getByText('Exercise complete. Every check passes.'), LONG)
      .toBeVisible()
    expect(await violationsIn(mounted.host)).toEqual([])
  })

  test('the solution dialog has no axe violations', async () => {
    await setScheme(scheme)
    mounted = await mountApp({ path: '/demo/buttons' })
    await page.getByRole('button', { name: 'Show solution' }).click()
    await expect.element(page.getByRole('alertdialog')).toBeVisible()
    await settled()
    expect(await violationsIn(document.body)).toEqual([])
    await page.getByRole('alertdialog').getByRole('button', { name: 'Show solution' }).click()
    await expect.element(page.getByRole('dialog')).toBeVisible()
    await settled()
    expect(await violationsIn(document.body)).toEqual([])
  })

  test('the open theme menu has no axe violations', async () => {
    await setScheme(scheme)
    mounted = await mountApp({ path: '/demo/buttons' })
    await page.getByRole('button', { name: /^Theme:/ }).click()
    await expect.element(page.getByRole('menuitemradio', { name: 'Dark' })).toBeVisible()
    await settled()
    // Only the menu: the page behind an open menu is aria-hidden by design, and the menu itself
    // sits outside the page landmarks, which the `region` rule would flag.
    const results = await axe.run(
      { include: [page.getByRole('menu').element()] },
      { rules: { region: { enabled: false } } },
    )
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
  })

  test('safe mode and the stale notice have no axe violations', async () => {
    await setScheme(scheme)
    mounted = await mountApp({ path: '/demo/buttons', safe: true })
    expect(await violationsIn(mounted.host)).toEqual([])
  })
})

describe('regression guard', () => {
  test('fails and names the rule when the Reset button loses its accessible name', async () => {
    mounted = await mountApp({ path: '/demo/buttons' })
    await expect.element(page.getByRole('button', { name: 'Reset', exact: true })).toBeVisible()
    const reset = [...mounted.host.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Reset',
    )!
    reset.textContent = ''
    const problems = await violationsIn(mounted.host)
    expect(problems.join('\n')).toContain('button-name')
  })
})

describe('layout', () => {
  afterEach(() => page.viewport(414, 896))

  test('at 1440 px every panel is on screen, the preview is generous and the editor shows at least 60 columns', async () => {
    await page.viewport(1440, 900)
    await expect.poll(() => window.innerWidth).toBe(1440)
    mounted = await mountApp({ path: '/demo/buttons' })
    await document.fonts.ready
    // Regions in reading order: the slide, its checks, the editor, the preview, the guide, the tree.
    const names = [
      'Theory',
      'Checks',
      'Code editor',
      'Live preview',
      'Screen reader guide',
      'Accessibility tree',
    ]
    const headings = [...mounted.host.querySelectorAll('h2')]
    const order = names.map((name) => headings.findIndex((h) => h.textContent?.trim() === name))
    expect(order.every((index) => index >= 0)).toBe(true)
    expect(order).toEqual([...order].sort((a, b) => a - b))
    for (const name of names.filter((n) => n !== 'Code editor')) {
      const heading = headings.find((h) => h.textContent?.trim() === name)!
      const box = heading.getBoundingClientRect()
      expect(box.width, name).toBeGreaterThan(50)
      expect(box.left, name).toBeGreaterThanOrEqual(0)
      expect(box.right, name).toBeLessThanOrEqual(1440)
      expect(box.bottom, name).toBeLessThanOrEqual(900)
    }
    // The checks sit under the slide, and the guide under the preview.
    const at = (name: string) =>
      headings.find((h) => h.textContent?.trim() === name)!.getBoundingClientRect()
    expect(at('Checks').top).toBeGreaterThan(
      page.getByRole('button', { name: 'Next' }).element().getBoundingClientRect().top,
    )
    expect(at('Screen reader guide').top).toBeGreaterThan(at('Live preview').top)
    // The preview gets about two fifths of the work area.
    const preview = mounted.host.querySelector('#pane-preview')!.getBoundingClientRect()
    const work = page.getByTestId('columns').element().getBoundingClientRect()
    expect(preview.width / work.width).toBeGreaterThan(0.27)
    const editor = editorView(mounted.host)
    await expect
      .poll(() => Math.floor(editor.contentDOM.clientWidth / editor.defaultCharacterWidth), LONG)
      .toBeGreaterThanOrEqual(80)
    // Lesson list starts as discs only below 1600 px.
    await expect
      .element(page.getByRole('button', { name: 'Lesson titles' }))
      .toHaveAttribute('aria-expanded', 'false')
  })

  test('the lesson list choice is remembered and replaces the width default', async () => {
    await page.viewport(1440, 900)
    mounted = await mountApp({ path: '/demo/buttons' })
    const toggle = page.getByRole('button', { name: 'Lesson titles' })
    await toggle.click()
    await expect.element(toggle).toHaveAttribute('aria-expanded', 'true')
    mounted.progress.flush()
    expect(mounted.progress.getRailCollapsed()).toBe(false)
    expect(JSON.parse(mounted.storage.getItem('a11y-training:v1') ?? '{}').railCollapsed).toBe(
      false,
    )
  })
})
