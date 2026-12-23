import { afterEach, describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { mountApp } from './harness'
import type { MountedApp } from './harness'

let mounted: MountedApp | undefined
afterEach(() => mounted?.unmount())

describe('lesson list', () => {
  test('shows courses and numbered lessons in order', async () => {
    mounted = await mountApp()
    const nav = page.getByRole('navigation', { name: 'Lessons' })
    await expect.element(nav).toBeVisible()
    await expect.element(nav.getByRole('heading', { name: 'Demo course', level: 2 })).toBeVisible()
    const links = nav.getByRole('link').elements()
    expect(links.map((a) => a.textContent?.replace(/\s+/g, ' ').trim())).toEqual([
      '1. Buttons',
      '2. Two parts',
    ])
  })

  test('#/ redirects to the first lesson', async () => {
    mounted = await mountApp()
    expect(mounted.router.currentRoute.value.fullPath).toBe('/demo/buttons')
    await expect.element(page.getByRole('heading', { level: 1, name: 'Buttons' })).toBeVisible()
  })
})
