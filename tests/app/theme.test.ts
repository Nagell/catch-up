import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { THEME_STORAGE_KEY } from '@/theme'
import { emulateScheme, MemoryStorage, mountApp, page, resetScheme } from './harness'
import type { MountedApp } from './harness'

let mounted: MountedApp | undefined
beforeEach(() => {
  vi.restoreAllMocks()
  resetScheme()
})
afterEach(async () => {
  mounted?.unmount()
  mounted = undefined
  resetScheme()
  await emulateScheme('light')
})

const html = () => document.documentElement
const trigger = (name: string) => page.getByRole('button', { name })
const choice = (name: string) => page.getByRole('menuitemradio', { name })

async function open(path = '/demo/buttons', storage?: Storage): Promise<MountedApp> {
  mounted = await mountApp({ path, storage })
  await expect.element(page.getByRole('heading', { level: 1, name: 'Buttons' })).toBeVisible()
  return mounted
}

describe('colour scheme choice', () => {
  test('Default follows the system: dark system, no choice, dark app', async () => {
    await emulateScheme('dark')
    await open()
    await expect.element(trigger('Theme: System')).toBeVisible()
    expect(html().classList.contains('dark')).toBe(true)
    expect(getComputedStyle(document.body).backgroundColor).toBe('rgb(14, 15, 17)')
  })

  test('Default follows the system: light system, light app', async () => {
    await emulateScheme('light')
    await open()
    expect(html().classList.contains('dark')).toBe(false)
    expect(html().classList.contains('light')).toBe(true)
    expect(getComputedStyle(document.body).backgroundColor).toBe('rgb(242, 242, 240)')
  })

  test('the menu offers System, Light and Dark as radio items and announces the checked one', async () => {
    await open()
    await trigger('Theme: System').click()
    await expect.element(choice('System')).toHaveAttribute('aria-checked', 'true')
    await expect.element(choice('Light')).toHaveAttribute('aria-checked', 'false')
    await expect.element(choice('Dark')).toHaveAttribute('aria-checked', 'false')
  })

  test('Choosing light on a dark system switches to light and announces Light as checked', async () => {
    await emulateScheme('dark')
    await open()
    expect(html().classList.contains('dark')).toBe(true)
    await trigger('Theme: System').click()
    await choice('Light').click()
    await expect.poll(() => html().classList.contains('light')).toBe(true)
    expect(html().classList.contains('dark')).toBe(false)
    expect(getComputedStyle(document.body).backgroundColor).toBe('rgb(242, 242, 240)')
    await expect.element(trigger('Theme: Light')).toBeVisible()
    await trigger('Theme: Light').click()
    await expect.element(choice('Light')).toHaveAttribute('aria-checked', 'true')
    await expect.element(choice('System')).toHaveAttribute('aria-checked', 'false')
  })

  test('Choice remembered: a new visit with the same storage opens in dark on a light system', async () => {
    const storage = new MemoryStorage()
    await emulateScheme('light')
    const first = await open('/demo/buttons', storage)
    await trigger('Theme: System').click()
    await choice('Dark').click()
    await expect.poll(() => html().classList.contains('dark')).toBe(true)
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    first.unmount()
    mounted = undefined
    expect(html().classList.contains('dark')).toBe(false)
    await open('/demo/buttons', storage)
    await expect.poll(() => html().classList.contains('dark')).toBe(true)
    await expect.element(trigger('Theme: Dark')).toBeVisible()
  })

  test('Back to system: choosing System follows the dark system again', async () => {
    await emulateScheme('dark')
    const app = await open()
    await trigger('Theme: System').click()
    await choice('Light').click()
    await expect.poll(() => html().classList.contains('light')).toBe(true)
    await trigger('Theme: Light').click()
    await choice('System').click()
    await expect.poll(() => html().classList.contains('dark')).toBe(true)
    expect(html().classList.contains('light')).toBe(false)
    await expect.element(trigger('Theme: System')).toBeVisible()
    expect(app.storage.getItem(THEME_STORAGE_KEY)).toBe('auto')
  })

  test('the menu works from the keyboard and Escape closes it with focus back on the button', async () => {
    await open()
    const button = trigger('Theme: System')
    button.element().focus()
    const { userEvent } = await import('vitest/browser')
    await userEvent.keyboard('{Enter}')
    await expect.element(choice('System')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(choice('System')).not.toBeInTheDocument()
    await expect.element(button).toHaveFocus()
  })

  test('the choice is kept in the injected storage, never in the real localStorage', async () => {
    const before = localStorage.getItem(THEME_STORAGE_KEY)
    const app = await open()
    await trigger('Theme: System').click()
    await choice('Dark').click()
    await expect.poll(() => app.storage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(before)
  })
})
