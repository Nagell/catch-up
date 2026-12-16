import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { CORRUPT_KEY, STORAGE_KEY } from '@/progress'
import type { ProgressData } from '@/progress'
import { announcement, editorView, LONG, MemoryStorage, mountApp, typeCode } from './harness'
import type { MountedApp } from './harness'

let mounted: MountedApp | undefined
beforeEach(() => {
  vi.restoreAllMocks()
})
afterEach(() => mounted?.unmount())

const BUTTONS = 'demo/buttons/fix-the-fake-button'
const FIXED = '<button type="button">Save</button>'

function seed(data: Partial<ProgressData>): MemoryStorage {
  const storage = new MemoryStorage()
  storage.setItem(STORAGE_KEY, JSON.stringify({ last: null, lessons: {}, exercises: {}, ...data }))
  return storage
}

function saved(storage: Storage): ProgressData {
  return JSON.parse(storage.getItem(STORAGE_KEY) ?? 'null') as ProgressData
}

function navLinkTexts(app: MountedApp): (string | undefined)[] {
  return [...app.host.querySelectorAll('.lesson-nav a')].map((a) =>
    a.textContent?.replace(/\s+/g, ' ').trim(),
  )
}

describe('navigation', () => {
  test('any lesson opens from the list, regardless of progress', async () => {
    mounted = await mountApp()
    await page.getByRole('link', { name: /Two parts/ }).click()
    await expect.element(page.getByRole('heading', { level: 1, name: 'Two parts' })).toBeVisible()
    await expect
      .element(page.getByRole('link', { name: /Two parts/ }))
      .toHaveAttribute('aria-current', 'page')
    await expect.element(page.getByRole('heading', { level: 1, name: 'Two parts' })).toHaveFocus()
  })

  test('an unknown lesson in the URL falls back to the first lesson', async () => {
    mounted = await mountApp({ path: '/nope/nothing' })
    await expect.element(page.getByRole('heading', { level: 1, name: 'Buttons' })).toBeVisible()
  })

  test('a reload (new mount at the same route) keeps the open lesson', async () => {
    const storage = new MemoryStorage()
    mounted = await mountApp({ path: '/demo/parts', storage })
    await expect.element(page.getByRole('heading', { level: 1, name: 'Two parts' })).toBeVisible()
    mounted.unmount()
    mounted = await mountApp({ path: '/', storage })
    await expect.element(page.getByRole('heading', { level: 1, name: 'Two parts' })).toBeVisible()
  })
})

describe('saved edits and position', () => {
  test('coming back later shows the edited code, not the starter', async () => {
    const storage = new MemoryStorage()
    mounted = await mountApp({ path: '/demo/buttons', storage })
    await typeCode(mounted.host, '<p>my edit</p>')
    mounted.unmount()
    expect(saved(storage).exercises[BUTTONS]?.code.html).toBe('<p>my edit</p>')

    mounted = await mountApp({ path: '/demo/buttons', storage })
    expect(editorView(mounted.host).state.doc.toString()).toBe('<p>my edit</p>')
  })

  test('opening an exercise without editing does not save anything for it', async () => {
    const storage = new MemoryStorage()
    mounted = await mountApp({ path: '/demo/buttons', storage })
    await expect.element(page.getByText('0 of 2 checks pass').first(), LONG).toBeVisible()
    mounted.progress.flush()
    expect(saved(storage).exercises[BUTTONS]).toBeUndefined()
  })

  test('writes are flushed when the page is hidden, not only after the pause', async () => {
    const storage = new MemoryStorage()
    mounted = await mountApp({ path: '/demo/buttons', storage })
    await typeCode(mounted.host, '<p>quick</p>')
    window.dispatchEvent(new Event('pagehide'))
    expect(saved(storage).exercises[BUTTONS]?.code.html).toBe('<p>quick</p>')
  })

  test('returning without a lesson in the URL restores lesson, slide and exercise', async () => {
    const storage = seed({
      last: { course: 'demo', lesson: 'buttons' },
      lessons: { 'demo/buttons': { slide: 2, exercise: 'fix-the-fake-button' } },
    })
    mounted = await mountApp({ path: '/', storage })
    await expect.element(page.getByText('3 of 3')).toBeVisible()

    mounted.unmount()
    const second = seed({
      last: { course: 'demo', lesson: 'parts' },
      lessons: { 'demo/parts': { slide: 0, exercise: 'throwing-script' } },
    })
    mounted = await mountApp({ path: '/', storage: second })
    await expect
      .element(page.getByRole('heading', { level: 2, name: 'Exercise: Throwing script' }))
      .toBeVisible()
    await expect
      .element(page.getByRole('link', { name: /Part 2: Throwing script/ }))
      .toHaveAttribute('aria-current', 'true')
  })

  test('paging and choosing a part are remembered', async () => {
    const storage = new MemoryStorage()
    mounted = await mountApp({ path: '/demo/buttons', storage })
    await page.getByRole('button', { name: 'Next' }).click()
    mounted.unmount()
    mounted = await mountApp({ path: '/', storage })
    await expect.element(page.getByText('2 of 3')).toBeVisible()
  })

  test('a position that no longer exists falls back and keeps the other saved data', async () => {
    const storage = seed({
      last: { course: 'gone', lesson: 'lesson' },
      lessons: { 'demo/buttons': { slide: 99, exercise: 'no-such-exercise' } },
      exercises: { 'old/lesson/ex': { code: { html: 'x', js: '' }, starterHash: 'h', done: true } },
    })
    mounted = await mountApp({ path: '/', storage })
    await expect.element(page.getByRole('heading', { level: 1, name: 'Buttons' })).toBeVisible()
    await expect.element(page.getByText('3 of 3')).toBeVisible()
    await expect
      .element(page.getByRole('heading', { level: 2, name: 'Exercise: Fix the fake button' }))
      .toBeVisible()
    mounted.progress.flush()
    await typeCode(mounted.host, '<p>edit</p>')
    mounted.progress.flush()
    expect(saved(storage).exercises['old/lesson/ex']?.done).toBe(true)
  })
})

describe('corrupt saved data', () => {
  test.each([
    ['not JSON', '{oops'],
    ['wrong shape', JSON.stringify({ last: 5, lessons: [], exercises: null })],
  ])('%s: the app starts empty and keeps the value under a backup key', async (_name, raw) => {
    const storage = new MemoryStorage()
    storage.setItem(STORAGE_KEY, raw)
    mounted = await mountApp({ path: '/', storage })
    await expect.element(page.getByRole('heading', { level: 1, name: 'Buttons' })).toBeVisible()
    expect(storage.getItem(CORRUPT_KEY)).toBe(raw)
    await typeCode(mounted.host, '<p>fresh</p>')
    mounted.progress.flush()
    expect(saved(storage).exercises[BUTTONS]?.code.html).toBe('<p>fresh</p>')
  })
})

describe('done marks', () => {
  test('a finished lesson shows Done as text and keeps it after later breakage', async () => {
    const storage = new MemoryStorage()
    mounted = await mountApp({ path: '/demo/buttons', storage })
    expect(navLinkTexts(mounted)[0]).toBe('1. Buttons')
    await typeCode(mounted.host, FIXED)
    await expect.poll(() => navLinkTexts(mounted!)[0], LONG).toBe('1. Buttons ✓ Done')
    await typeCode(mounted.host, '<p>broken</p>')
    await expect.poll(() => announcement(mounted!.host), LONG).toBe('0 of 2 checks pass')
    expect(navLinkTexts(mounted)[0]).toBe('1. Buttons ✓ Done')

    mounted.unmount()
    mounted = await mountApp({ path: '/demo/buttons', storage })
    expect(navLinkTexts(mounted)[0]).toBe('1. Buttons ✓ Done')
  })

  test('a two-part lesson with one part done shows "1 of 2 done"', async () => {
    mounted = await mountApp({ path: '/demo/parts/menu-disclosure' })
    await expect.poll(() => navLinkTexts(mounted!)[1], LONG).toBe('2. Two parts ✓ 1 of 2 done')
  })
})

describe('stale starter', () => {
  const stale = {
    exercises: {
      [BUTTONS]: { code: { html: '<p>old work</p>', js: '' }, starterHash: 'older', done: false },
    },
  }

  test('keeps the saved code, shows a notice, and Reset adopts the new starter', async () => {
    const storage = seed(stale)
    mounted = await mountApp({ path: '/demo/buttons', storage })
    expect(editorView(mounted.host).state.doc.toString()).toBe('<p>old work</p>')
    await expect.element(page.getByRole('group', { name: 'Lesson updated' })).toBeVisible()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await page.getByRole('button', { name: 'Reset to the new starter' }).click()
    expect(editorView(mounted.host).state.doc.toString()).toContain('class="b"')
    await expect
      .element(page.getByRole('group', { name: 'Lesson updated' }))
      .not.toBeInTheDocument()
  })

  test('editing does not hide the notice', async () => {
    mounted = await mountApp({ path: '/demo/buttons', storage: seed(stale) })
    await typeCode(mounted.host, '<p>more work</p>')
    await expect.element(page.getByRole('group', { name: 'Lesson updated' })).toBeVisible()
  })
})

describe('safe mode', () => {
  test('shows a banner with a way out', async () => {
    mounted = await mountApp({ path: '/demo/buttons', safe: true })
    await expect.element(page.getByRole('group', { name: 'Safe mode' })).toBeVisible()
    const link = page.getByRole('link', { name: 'Leave safe mode' })
    await expect.element(link).toBeVisible()
    expect(link.element().getAttribute('href')).not.toContain('safe')
  })

  test('there is no banner outside safe mode', async () => {
    mounted = await mountApp({ path: '/demo/buttons' })
    await expect.element(page.getByRole('group', { name: 'Safe mode' })).not.toBeInTheDocument()
  })

  test('saved code with an endless loop opens in safe mode and can be fixed there', async () => {
    const key = 'demo/parts/menu-disclosure'
    const storage = seed({
      exercises: {
        [key]: {
          code: { html: '<button>Menu</button>', js: 'while (true) {}' },
          starterHash: 'older',
          done: false,
        },
      },
    })
    mounted = await mountApp({ path: `/${key}`, storage, safe: true })
    await page.getByRole('button', { name: 'JavaScript' }).click()
    expect(editorView(mounted.host).state.doc.toString()).toBe('while (true) {}')
    await typeCode(mounted.host, 'console.log("fixed")')
    mounted.progress.flush()
    expect(saved(storage).exercises[key]?.code.js).toBe('console.log("fixed")')
    expect(saved(storage).exercises[key]?.code.html).toBe('<button>Menu</button>')
  })
})
