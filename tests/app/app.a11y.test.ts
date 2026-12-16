import axe from 'axe-core'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { cdp, page } from 'vitest/browser'
import { LONG, mountApp, typeCode } from './harness'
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
      scheme === 'dark' ? 'rgb(20, 23, 28)' : 'rgb(255, 255, 255)',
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
      (b) => b.textContent === 'Reset',
    )!
    reset.textContent = ''
    const problems = await violationsIn(mounted.host)
    expect(problems.join('\n')).toContain('button-name')
  })
})

describe('layout', () => {
  afterEach(() => page.viewport(414, 896))

  test('at 1440 px the editor, preview, screen reader, tree and checklist are all visible in two rows', async () => {
    await page.viewport(1440, 900)
    await expect.poll(() => window.innerWidth).toBe(1440)
    mounted = await mountApp({ path: '/demo/buttons' })
    const names = ['Code editor', 'Preview', 'Screen reader', 'Accessibility tree', 'Checklist']
    const boxes = names.map((name) => {
      const panel = [...mounted!.host.querySelectorAll('section.panel')].find(
        (el) => el.querySelector('h3')?.textContent === name,
      )
      if (!panel) throw new Error(`No panel named ${name}`)
      return panel.getBoundingClientRect()
    })
    boxes.forEach((box, i) => {
      expect(box.width, names[i]).toBeGreaterThan(150)
      expect(box.right, names[i]).toBeLessThanOrEqual(1440)
    })
    // Row 1: editor (wide) and preview; row 2: screen reader, tree, checklist.
    const [editor, preview, reader, tree, checklist] = boxes as [
      DOMRect,
      DOMRect,
      DOMRect,
      DOMRect,
      DOMRect,
    ]
    expect(editor.width).toBeGreaterThan(400)
    expect(preview.top).toBe(editor.top)
    expect(preview.left).toBeGreaterThanOrEqual(editor.right - 1)
    for (const box of [tree, checklist]) expect(box.top).toBe(reader.top)
    expect(tree.left).toBeGreaterThanOrEqual(reader.right - 1)
    expect(checklist.left).toBeGreaterThanOrEqual(tree.right - 1)
  })
})
