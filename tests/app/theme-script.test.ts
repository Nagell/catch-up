import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import indexHtml from '../../index.html?raw'
import { THEME_STORAGE_KEY } from '@/theme'
import {
  editorView,
  emulateScheme,
  LONG,
  MemoryStorage,
  mountApp,
  page,
  resetScheme,
  typeCode,
} from './harness'
import type { MountedApp } from './harness'

let mounted: MountedApp | undefined
beforeEach(resetScheme)
afterEach(async () => {
  mounted?.unmount()
  mounted = undefined
  resetScheme()
  await emulateScheme('light')
})

/** The inline script of index.html, the one that is not the module entry. */
function inlineScript(): string {
  const match = /<script>([\s\S]*?)<\/script>/.exec(indexHtml)
  if (!match) throw new Error('index.html has no inline script')
  return match[1]!
}

interface Fake {
  classes: string[]
  colorScheme: string
}

/** Run the inline script against a stub storage, stub media query and a stub document. */
function runScript(options: { saved?: string | 'throws'; systemDark: boolean }): Fake {
  const classes: string[] = []
  const root = {
    classList: { add: (name: string) => classes.push(name) },
    style: { colorScheme: '' },
  }
  const localStorage = {
    getItem(key: string): string | null {
      if (options.saved === 'throws') throw new DOMException('blocked', 'SecurityError')
      return key === THEME_STORAGE_KEY ? (options.saved ?? null) : null
    },
  }
  const matchMedia = (query: string) => ({ matches: query.includes('dark') && options.systemDark })
  new Function('localStorage', 'matchMedia', 'document', inlineScript())(localStorage, matchMedia, {
    documentElement: root,
  })
  return { classes, colorScheme: root.style.colorScheme }
}

describe('inline theme script in index.html', () => {
  test('uses the same storage key as the app', () => {
    expect(indexHtml).toContain(`'${THEME_STORAGE_KEY}'`)
  })

  test('runs before the module script and is not deferred', () => {
    const script = indexHtml.indexOf('<script>')
    expect(script).toBeGreaterThan(-1)
    expect(script).toBeLessThan(indexHtml.indexOf('<script type="module"'))
  })

  test.each([
    { saved: 'dark', systemDark: false, expected: 'dark' },
    { saved: 'light', systemDark: true, expected: 'light' },
    { saved: undefined, systemDark: true, expected: 'dark' },
    { saved: undefined, systemDark: false, expected: 'light' },
    { saved: 'auto', systemDark: true, expected: 'dark' },
    { saved: 'auto', systemDark: false, expected: 'light' },
    { saved: 'throws', systemDark: true, expected: 'dark' },
    { saved: 'throws', systemDark: false, expected: 'light' },
  ] as const)(
    'saved $saved on a system that prefers dark=$systemDark gives $expected',
    ({ saved, systemDark, expected }) => {
      const result = runScript({ saved, systemDark })
      expect(result.classes).toEqual([expected])
      expect(result.colorScheme).toBe(expected)
    },
  )
})

describe('No flash of the wrong scheme', () => {
  test('a saved light choice on a dark system is light before the app mounts and never dark after', async () => {
    await emulateScheme('dark')
    const storage = new MemoryStorage()
    storage.setItem(THEME_STORAGE_KEY, 'light')
    const seen: string[] = []
    const record = () => seen.push(document.documentElement.className)
    const observer = new MutationObserver(record)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    try {
      // What the browser does while parsing <head>, against the real <html> element.
      new Function('localStorage', inlineScript())(storage)
      record()
      expect(document.documentElement.classList.contains('light')).toBe(true)
      expect(document.documentElement.classList.contains('dark')).toBe(false)
      expect(document.documentElement.style.colorScheme).toBe('light')
      // The app has not mounted yet, and the page is already light.
      expect(getComputedStyle(document.documentElement).colorScheme).toBe('light')
      expect(getComputedStyle(document.body).backgroundColor).toBe('rgb(242, 242, 240)')
      mounted = await mountApp({ path: '/demo/buttons', storage })
      await expect.element(page.getByRole('heading', { level: 1, name: 'Buttons' })).toBeVisible()
      await new Promise((resolve) => setTimeout(resolve, 100))
    } finally {
      observer.disconnect()
    }
    expect(seen.length).toBeGreaterThan(0)
    expect(seen.every((value) => !value.split(' ').includes('dark'))).toBe(true)
    expect(document.documentElement.classList.contains('light')).toBe(true)
  })

  test('the app keeps color-scheme in step when the choice changes after the script ran', async () => {
    await emulateScheme('light')
    const storage = new MemoryStorage()
    storage.setItem(THEME_STORAGE_KEY, 'dark')
    new Function('localStorage', inlineScript())(storage)
    expect(document.documentElement.style.colorScheme).toBe('dark')
    mounted = await mountApp({ path: '/demo/buttons', storage })
    await page.getByRole('button', { name: 'Theme: Dark' }).click()
    await page.getByRole('menuitemradio', { name: 'Light' }).click()
    await expect.poll(() => document.documentElement.style.colorScheme).toBe('light')
    expect(getComputedStyle(document.documentElement).colorScheme).toBe('light')
  })
})

describe('Preview unaffected', () => {
  test('in the dark app a page without colours keeps the browser defaults', async () => {
    await emulateScheme('dark')
    mounted = await mountApp({ path: '/demo/buttons' })
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    await typeCode(mounted.host, '<p>Plain page</p>')
    await expect
      .poll(() => editorView(mounted!.host).state.doc.toString())
      .toBe('<p>Plain page</p>')
    const frame = mounted.host.querySelector<HTMLIFrameElement>(
      'iframe[title="Preview of your code"]',
    )!
    await expect
      .poll(() => frame.contentDocument?.body.textContent ?? '', LONG)
      .toContain('Plain page')
    const body = getComputedStyle(frame.contentDocument!.body)
    expect(['rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)']).toContain(body.backgroundColor)
    expect(body.color).toBe('rgb(0, 0, 0)')
    // The surface behind the learner's page is white in both schemes.
    expect(getComputedStyle(frame).backgroundColor).toBe('rgb(255, 255, 255)')
    expect(getComputedStyle(frame.contentDocument!.documentElement).colorScheme).toBe('normal')
  })
})
