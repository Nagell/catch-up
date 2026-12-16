import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { announcement, demoCourses, editorView, LONG, mountApp, typeCode } from './harness'
import type { MountedApp } from './harness'

let mounted: MountedApp | undefined
beforeEach(() => {
  vi.restoreAllMocks()
})
afterEach(() => mounted?.unmount())

const FIXED = '<button type="button">Save</button>'

async function openButtons(): Promise<MountedApp> {
  mounted = await mountApp({ path: '/demo/buttons' })
  await expect.element(page.getByRole('heading', { level: 1, name: 'Buttons' })).toBeVisible()
  return mounted
}

describe('theory slides', () => {
  test('Next shows slide 2 of 3 and focuses a slide without heading by its name', async () => {
    await openButtons()
    await expect.element(page.getByText('1 of 3')).toBeVisible()
    await page.getByRole('button', { name: 'Next' }).click()
    await expect.element(page.getByText('2 of 3')).toBeVisible()
    const slide = page.getByRole('group', { name: 'Slide 2 of 3' })
    await expect.element(slide).toHaveFocus()
    await expect.element(slide).toHaveTextContent('Second slide has no heading.')
  })

  test('moving to a slide with a heading focuses that heading', async () => {
    await openButtons()
    await page.getByRole('button', { name: 'Next' }).click()
    await page.getByRole('button', { name: 'Next' }).click()
    await expect.element(page.getByRole('heading', { name: 'The last slide' })).toHaveFocus()
    await page.getByRole('button', { name: 'Previous' }).click()
    await page.getByRole('button', { name: 'Previous' }).click()
    await expect.element(page.getByRole('heading', { name: 'Why buttons' })).toHaveFocus()
  })

  test('Alt+arrow pages the slides, but not while focus is in the editor', async () => {
    const app = await openButtons()
    document.body.focus()
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, bubbles: true }),
    )
    await expect.element(page.getByText('2 of 3')).toBeVisible()

    const content = app.host.querySelector<HTMLElement>('.cm-content')!
    content.focus()
    content.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, bubbles: true }),
    )
    await new Promise((resolve) => setTimeout(resolve, 100))
    await expect.element(page.getByText('2 of 3')).toBeVisible()
  })

  test('lists the sources as links', async () => {
    await openButtons()
    await expect.element(page.getByRole('link', { name: /MDN: button element/ })).toBeVisible()
  })
})

describe('editor', () => {
  test('is labelled, and Escape then Tab leaves it', async () => {
    const app = await openButtons()
    await expect
      .element(page.getByText('Press Escape, then Tab, to leave the editor.'))
      .toBeVisible()
    const content = page.getByRole('textbox', { name: 'HTML code' })
    await expect.element(content).toBeVisible()
    app.host.querySelector<HTMLElement>('.cm-content')!.focus()
    await expect.element(content).toHaveFocus()
    await page.getByRole('textbox', { name: 'HTML code' }).click()
    const { userEvent } = await import('vitest/browser')
    await userEvent.keyboard('{Escape}{Tab}')
    await expect.element(page.getByRole('button', { name: 'Show solution' })).toHaveFocus()
  })

  test('shows a JavaScript tab only when the exercise has JavaScript', async () => {
    mounted = await mountApp({ path: '/demo/buttons' })
    await expect.element(page.getByRole('button', { name: 'JavaScript' })).not.toBeInTheDocument()
    mounted.unmount()
    mounted = await mountApp({ path: '/demo/parts/menu-disclosure' })
    await page.getByRole('button', { name: 'JavaScript' }).click()
    expect(editorView(mounted.host).state.doc.toString()).toContain(
      "document.querySelector('button')",
    )
    await expect.element(page.getByRole('textbox', { name: 'JavaScript code' })).toBeVisible()
  })
})

describe('live update and checklist', () => {
  test('the starter fails, fixing the button passes and announces completion once', async () => {
    const app = await openButtons()
    await expect.element(page.getByText('0 of 2 checks pass').first(), LONG).toBeVisible()
    await typeCode(app.host, FIXED)
    await expect
      .poll(() => announcement(app.host), LONG)
      .toBe('All checks pass — exercise complete')
    await expect.element(page.getByText('Exercise complete. Every check passes.')).toBeVisible()
    await expect.element(page.getByText('button, Save')).toBeVisible()
    const statuses = app.host.querySelectorAll('.checks .status')
    expect([...statuses].map((s) => s.textContent)).toEqual(['Passed', 'Passed'])
  })

  test('typing continuously produces no announcement until the pause, then exactly one', async () => {
    const app = await openButtons()
    await expect.element(page.getByText('0 of 2 checks pass').first(), LONG).toBeVisible()
    const region = app.host.querySelector('[data-testid="check-announcement"]')!
    const seen: string[] = []
    new MutationObserver(() => seen.push(announcement(app.host))).observe(region, {
      childList: true,
      characterData: true,
      subtree: true,
    })
    // Edits 150 ms apart for 3 s never leave the 400 ms pause the pipeline waits for.
    for (let i = 0; i < 20; i++) {
      await typeCode(app.host, `<button type="button">Save${' '.repeat(i)}</button>`)
      await new Promise((resolve) => setTimeout(resolve, 150))
    }
    expect(seen).toEqual([])
    await expect
      .poll(() => announcement(app.host), LONG)
      .toBe('All checks pass — exercise complete')
    await new Promise((resolve) => setTimeout(resolve, 1500))
    expect(seen).toEqual(['All checks pass — exercise complete'])
  })

  test('a hint is shown only on request, as a disclosure', async () => {
    await openButtons()
    const hint = page.getByRole('button', { name: /^Hint for: Save is a button/ })
    await expect.element(hint).toHaveAttribute('aria-expanded', 'false')
    await expect.element(page.getByText('Use a button element.')).not.toBeVisible()
    await hint.click()
    await expect.element(hint).toHaveAttribute('aria-expanded', 'true')
    await expect.element(page.getByText('Use a button element.')).toBeVisible()
  })

  test('passing checks are marked as text, and a native-first tip appears for a role=button div', async () => {
    const app = await openButtons()
    await expect.element(page.getByText('0 of 2 checks pass').first(), LONG).toBeVisible()
    await typeCode(app.host, '<div role="button" tabindex="0">Save</div>')
    await expect
      .poll(() => announcement(app.host), LONG)
      .toBe('All checks pass — exercise complete')
    await expect.element(page.getByRole('heading', { name: 'Tips' })).toBeVisible()
    await expect.element(page.getByText(/<button>/).first()).toBeVisible()
  })

  test('the accessibility tree lists role, name and description', async () => {
    const app = await openButtons()
    await expect.element(page.getByText('0 of 2 checks pass').first(), LONG).toBeVisible()
    await typeCode(
      app.host,
      '<label for="p">Password</label><input id="p" type="password" aria-describedby="d"><p id="d">At least 12 characters</p>',
    )
    await expect
      .poll(() => app.host.querySelector('.tree')?.textContent ?? '', LONG)
      .toContain('description: "At least 12 characters"')
    expect(app.host.querySelector('.tree')?.textContent).toContain('textbox')
    expect(app.host.querySelector('.tree')?.textContent).toContain('"Password"')
  })
})

describe('preview', () => {
  test('is a titled iframe, and learner CSS cannot hide the app', async () => {
    const app = await openButtons()
    await expect.element(page.getByTitle('Preview of your code')).toBeVisible()
    await typeCode(app.host, '<style>body{display:none}</style><button type="button">Save</button>')
    await expect.poll(() => announcement(app.host), LONG).toBe('0 of 2 checks pass')
    const frame = app.host.querySelector<HTMLIFrameElement>('iframe[title="Preview of your code"]')!
    expect(getComputedStyle(frame.contentDocument!.body).display).toBe('none')
    await expect.element(page.getByRole('navigation', { name: 'Lessons' })).toBeVisible()
    await expect.element(page.getByRole('heading', { level: 1, name: 'Buttons' })).toBeVisible()
  })

  test('shows the error of throwing JavaScript next to the preview and keeps working', async () => {
    mounted = await mountApp({ path: '/demo/parts/throwing-script' })
    await expect.element(page.getByText('boom'), LONG).toBeVisible()
    await expect.element(page.getByText('The script does not throw').first()).toBeVisible()
    await expect.element(page.getByText('Hello is read').first()).toBeVisible()
    await expect.element(page.getByText('Not yet').first()).toBeVisible()
  })

  test('safe mode does not run the learner JavaScript', async () => {
    mounted = await mountApp({ path: '/demo/parts/throwing-script', safe: true })
    await expect.element(page.getByText('Safe mode is on', { exact: false })).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Leave safe mode' })).toBeVisible()
    await expect
      .element(page.getByText('All checks pass — exercise complete').first(), LONG)
      .toBeVisible()
    await expect.element(page.getByText('boom')).not.toBeInTheDocument()
  })
})

describe('step mode', () => {
  test('stepping into a disclosure: Enter expands it and the preview shows the content', async () => {
    mounted = await mountApp({ path: '/demo/parts/menu-disclosure' })
    await expect
      .element(page.getByText('All checks pass — exercise complete').first(), LONG)
      .toBeVisible()
    const toggle = page.getByRole('button', { name: 'Step mode' })
    await expect.element(toggle).toHaveAttribute('aria-pressed', 'false')
    await toggle.click()
    await expect.element(toggle).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: 'Next item' }).click()
    const spoken = mounted.host.querySelector('.spoken-text')!
    await expect.poll(() => spoken.textContent, LONG).toMatch(/button, Menu, not expanded/)
    await page.getByRole('button', { name: 'Enter', exact: true }).click()
    await expect.poll(() => spoken.textContent, LONG).toMatch(/button, Menu, expanded/)
    const frame = mounted.host.querySelector<HTMLIFrameElement>(
      'iframe[title="Preview of your code"]',
    )!
    expect(frame.contentDocument!.getElementById('panel')!.hidden).toBe(false)
    // Focus stays on the button that was used, not in the preview.
    await expect.element(page.getByRole('button', { name: 'Enter', exact: true })).toHaveFocus()
  })

  test('restarts from the top after an edit and stops when switched off', async () => {
    mounted = await mountApp({ path: '/demo/parts/menu-disclosure' })
    await expect
      .element(page.getByText('All checks pass — exercise complete').first(), LONG)
      .toBeVisible()
    await page.getByRole('button', { name: 'Step mode' }).click()
    await page.getByRole('button', { name: 'Next item' }).click()
    const spoken = mounted.host.querySelector('.spoken-text')!
    await expect.poll(() => spoken.textContent, LONG).toMatch(/Menu/)
    await typeCode(mounted.host, '<button aria-expanded="false">Other</button>')
    await expect.poll(() => spoken.textContent, LONG).not.toMatch(/Menu/)
    await page.getByRole('button', { name: 'Next item' }).click()
    await expect.poll(() => spoken.textContent, LONG).toMatch(/Other/)
    await page.getByRole('button', { name: 'Step mode' }).click()
    await expect.element(page.getByRole('button', { name: 'Next item' })).not.toBeInTheDocument()
  })
})

describe('solution and reset', () => {
  const STARTER = demoCourses()[0]!.lessons[0]!.exercises[0]!.starter.html

  test('Show solution confirms, shows a diff, and leaves the code unchanged', async () => {
    const app = await openButtons()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    await typeCode(app.host, '<div>Mine</div>')
    const opener = page.getByRole('button', { name: 'Show solution' })
    await opener.click()
    expect(confirm).toHaveBeenCalledOnce()
    const dialog = page.getByRole('dialog', { name: 'Solution compared with your code' })
    await expect.element(dialog).toBeVisible()
    await expect.element(dialog.getByText('added: ', { exact: false }).first()).toBeInTheDocument()
    await expect
      .element(dialog.getByText('removed: ', { exact: false }).first())
      .toBeInTheDocument()
    expect(dialog.element().textContent).toContain('<button type="button">Save</button>')
    expect(editorView(app.host).state.doc.toString()).toBe('<div>Mine</div>')
    await dialog.getByRole('button', { name: 'Close' }).click()
    await expect.element(dialog).not.toBeInTheDocument()
    await expect.element(opener).toHaveFocus()
    expect(editorView(app.host).state.doc.toString()).toBe('<div>Mine</div>')
  })

  test('cancelling the confirmation shows no solution', async () => {
    await openButtons()
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    await page.getByRole('button', { name: 'Show solution' }).click()
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  })

  test('Escape closes the dialog and focus returns to Show solution', async () => {
    await openButtons()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await page.getByRole('button', { name: 'Show solution' }).click()
    await expect.element(page.getByRole('dialog')).toBeVisible()
    const { userEvent } = await import('vitest/browser')
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: 'Show solution' })).toHaveFocus()
  })

  test('Reset restores the starter after confirming and the panels update', async () => {
    const app = await openButtons()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    await typeCode(app.host, FIXED)
    await expect
      .poll(() => announcement(app.host), LONG)
      .toBe('All checks pass — exercise complete')
    await page.getByRole('button', { name: 'Reset', exact: true }).click()
    expect(confirm).toHaveBeenCalledOnce()
    expect(editorView(app.host).state.doc.toString()).toBe(STARTER)
    await expect.poll(() => announcement(app.host), LONG).toBe('0 of 2 checks pass')
  })

  test('cancelling Reset keeps the code', async () => {
    const app = await openButtons()
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    await typeCode(app.host, '<p>Mine</p>')
    await page.getByRole('button', { name: 'Reset', exact: true }).click()
    expect(editorView(app.host).state.doc.toString()).toBe('<p>Mine</p>')
  })
})
