import axe from 'axe-core'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { cdp, page } from 'vitest/browser'
import { editorView, LONG, mountApp, typeCode } from './harness'
import type { MountedApp } from './harness'

let mounted: MountedApp | undefined
beforeEach(() => {
  vi.restoreAllMocks()
})
afterEach(async () => {
  mounted?.unmount()
  await setScheme('light')
})

async function setScheme(scheme: 'light' | 'dark'): Promise<void> {
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-color-scheme', value: scheme }],
  })
}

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
  await page.getByRole('button', { name: 'JavaScript' }).click()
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
      scheme === 'dark' ? 'rgb(10, 42, 48)' : 'rgb(250, 250, 247)',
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
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await page.getByRole('button', { name: 'Show solution' }).click()
    await expect.element(page.getByRole('dialog')).toBeVisible()
    expect(await violationsIn(mounted.host)).toEqual([])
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

  test('at 1440 px every panel is on screen and the editor shows at least 80 columns', async () => {
    await page.viewport(1440, 900)
    await expect.poll(() => window.innerWidth).toBe(1440)
    mounted = await mountApp({ path: '/demo/buttons' })
    await document.fonts.ready
    const names = [
      
      'Your exhibit',
      'Live preview',
      'Wall label',
      'Screen reader guide',
      'Checks',
      'Accessibility tree',
    ]
    for (const name of names) {
      const heading = [...mounted.host.querySelectorAll('h2')].find((h) => h.textContent === name)
      if (!heading) throw new Error(`No panel named ${name}`)
      const box = heading.getBoundingClientRect()
      expect(box.width, name).toBeGreaterThan(50)
      expect(box.left, name).toBeGreaterThanOrEqual(0)
      expect(box.right, name).toBeLessThanOrEqual(1440)
    }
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
