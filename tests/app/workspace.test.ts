import { afterEach, beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest'
import { cdp, page } from 'vitest/browser'
import {
  announcement,
  demoCourses,
  editorLines,
  editorView,
  LONG,
  mountApp,
  typeCode,
} from './harness'
import type { MountedApp } from './harness'

let mounted: MountedApp | undefined
beforeEach(() => {
  vi.restoreAllMocks()
})
afterEach(() => mounted?.unmount())

/** The guide's list of phrases, and the tree's list, found by role and name. */
const transcript = () => page.getByRole('list', { name: 'Transcript' })
const treeList = () => page.getByRole('list', { name: 'Accessible elements' })
/** The visually hidden text the guide speaks in step mode (no role fits a live-region sentence). */
const spokenText = () => page.getByTestId('spoken-text').element()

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
    await openButtons()
    document.body.focus()
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, bubbles: true }),
    )
    await expect.element(page.getByText('2 of 3')).toBeVisible()

    const content = page.getByRole('textbox', { name: 'HTML code' }).element() as HTMLElement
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
    await openButtons()
    const hint = page.getByText('Press Escape, then Tab, to leave the editor.')
    // Shown only while the editor has focus, but always part of its description.
    await expect.element(hint).not.toBeVisible()
    expect(
      page.getByRole('textbox', { name: 'HTML code' }).element().getAttribute('aria-describedby'),
    ).toContain('code-editor-hint')
    const content = page.getByRole('textbox', { name: 'HTML code' })
    await expect.element(content).toBeVisible()
    ;(page.getByRole('textbox', { name: 'HTML code' }).element() as HTMLElement).focus()
    await expect.element(content).toHaveFocus()
    await expect.element(hint).toBeVisible()
    await page.getByRole('textbox', { name: 'HTML code' }).click()
    const { userEvent } = await import('vitest/browser')
    await userEvent.keyboard('{Escape}{Tab}')
    await expect.element(page.getByRole('button', { name: 'Show solution' })).toHaveFocus()
  })

  test('shows the task as a labelled header that is not part of the code', async () => {
    const app = await openButtons()
    const task = document.getElementById('code-editor-task')!
    expect(task.textContent).toContain('Make it a real button named "Save".')
    const view = editorView(app.host)
    // Before line 1, in the editor's own scrolling flow, and not in the document.
    const firstLine = editorLines(app.host)[0]!
    expect(view.contentDOM.contains(task)).toBe(true)
    expect(task.compareDocumentPosition(firstLine) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(view.state.doc.toString()).not.toContain('real button named')
    expect(view.contentDOM.getAttribute('aria-describedby')).toContain(task.id)
    // The checks and the saved code ignore it too.
    app.progress.flush()
    expect(app.storage.getItem('a11y-training:v1') ?? '').not.toContain('real button named')
    await typeCode(app.host, FIXED)
    await expect
      .poll(() => announcement(app.host), LONG)
      .toBe('All checks pass — exercise complete')
    // The task reads as plain text with a label (critique F6), not as an italic code comment.
    expect(getComputedStyle(task).fontStyle).toBe('normal')
    expect(task.textContent).toContain('Task')
    // The label is a plain "Task": sentence case, the text's own size, weight 600 (no uppercase eyebrow).
    const label = page.getByText('Task', { exact: true }).element()
    const labelStyle = getComputedStyle(label)
    expect(labelStyle.textTransform).toBe('none')
    expect(labelStyle.fontWeight).toBe('600')
    expect(labelStyle.fontSize).toBe(getComputedStyle(task).fontSize)
    expect(labelStyle.letterSpacing).toBe('normal')
  })

  test('a wrapped line continues under its own indentation', async () => {
    const app = await openButtons()
    await typeCode(
      app.host,
      '<div>\n    <p class="a-very-long-class-name another-long-class-name yet-another-name and-one-more">Text that wraps around because it is long enough to need several lines of space</p>\n</div>',
    )
    const lines = editorLines(app.host)
    const indented = lines.find((l) => l.textContent!.startsWith('    <p'))!
    await expect.poll(() => getComputedStyle(indented).textIndent).not.toBe('0px')
    const style = getComputedStyle(indented)
    expect(parseFloat(style.textIndent)).toBeLessThan(0)
    expect(parseFloat(style.paddingLeft)).toBeGreaterThan(-parseFloat(style.textIndent))
    expect(getComputedStyle(lines.find((l) => l.textContent === '<div>')!).textIndent).toBe('0px')
  })

  test('the focus ring around the editor is fully visible', async () => {
    await page.viewport(1440, 900)
    await expect.poll(() => window.innerWidth).toBe(1440)
    onTestFinished(() => page.viewport(414, 896))
    await openButtons()
    ;(page.getByRole('textbox', { name: 'HTML code' }).element() as HTMLElement).focus()
    const pane = page.getByRole('region', { name: 'Code editor' }).element() as HTMLElement
    await expect.poll(() => getComputedStyle(pane).outlineStyle).toBe('solid')
    const ring = getComputedStyle(pane)
    const box = pane.getBoundingClientRect()
    const reach = parseFloat(ring.outlineWidth) + parseFloat(ring.outlineOffset)
    // Every ancestor that clips must leave room for the ring on all sides.
    for (let el = pane.parentElement; el && el !== document.body; el = el.parentElement) {
      if (getComputedStyle(el).overflow === 'visible') continue
      const clip = el.getBoundingClientRect()
      expect(box.left - reach).toBeGreaterThanOrEqual(clip.left)
      expect(box.top - reach).toBeGreaterThanOrEqual(clip.top)
      expect(box.right + reach).toBeLessThanOrEqual(clip.right)
      expect(box.bottom + reach).toBeLessThanOrEqual(clip.bottom)
    }
  })

  test('shows a JavaScript tab only when the exercise has JavaScript', async () => {
    mounted = await mountApp({ path: '/demo/buttons' })
    await expect.element(page.getByRole('tab', { name: 'JavaScript' })).not.toBeInTheDocument()
    mounted.unmount()
    mounted = await mountApp({ path: '/demo/parts/menu-disclosure' })
    await page.getByRole('tab', { name: 'JavaScript' }).click()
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
    const statuses = page.getByText('Passed', { exact: true }).elements()
    expect(statuses.map((s) => s.textContent)).toEqual(['Passed', 'Passed'])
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
      .poll(() => treeList().query()?.textContent ?? '', LONG)
      .toContain('description: "At least 12 characters"')
    expect(treeList().query()?.textContent).toContain('textbox')
    expect(treeList().query()?.textContent).toContain('"Password"')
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
  const frameOf = (host: HTMLElement) =>
    host.querySelector<HTMLIFrameElement>('iframe[title="Preview of your code"]')!

  async function openStepMode(path: string, code?: string): Promise<MountedApp> {
    mounted = await mountApp({ path })
    await expect
      .element(page.getByText(/checks? pass|exercise complete/).first(), LONG)
      .toBeVisible()
    if (code) {
      await typeCode(mounted.host, code)
      // The pipeline runs after a pause; wait until the guide has read the new preview.
      const first = code.match(/>([^<]+)</)![1]!
      await expect.poll(() => transcript().query()?.textContent ?? '', LONG).toContain(first)
    }
    await page.getByRole('button', { name: 'Step mode' }).click()
    await expect.element(page.getByRole('button', { name: 'Next item' })).toBeVisible()
    return mounted
  }

  /** Real keys: the browser delivers them to whatever has focus, here inside the preview frame. */
  async function keys(text: string): Promise<void> {
    const { userEvent } = await import('vitest/browser')
    await userEvent.keyboard(text)
  }

  test('has no on-screen key buttons and no wall label', async () => {
    await openStepMode('/demo/parts/menu-disclosure')
    for (const name of ['Tab', 'Enter', 'Space', 'Arrow up', 'Escape']) {
      await expect.element(page.getByRole('button', { name, exact: true })).not.toBeInTheDocument()
    }
    await expect.element(page.getByRole('heading', { name: 'Wall label' })).not.toBeInTheDocument()
  })

  test('focus stays in the preview while Tab moves through it, and the guide announces each stop', async () => {
    const app = await openStepMode(
      '/demo/parts/menu-disclosure',
      '<button>One</button><button>Two</button><button>Three</button>',
    )
    const spoken = spokenText()
    const frame = frameOf(app.host)
    frame.contentDocument!.querySelector('button')!.focus()
    await expect.poll(() => spoken.textContent, LONG).toBe('button, One')
    await keys('{Tab}')
    await expect.poll(() => spoken.textContent, LONG).toBe('button, Two')
    await keys('{Tab}')
    await expect.poll(() => spoken.textContent, LONG).toBe('button, Three')
    expect(document.activeElement).toBe(frame)
    expect(frame.contentDocument!.activeElement?.textContent).toBe('Three')
  })

  test('focus on an element the reader does not list (a plain div with tabindex) reads its text', async () => {
    const app = await openStepMode(
      '/demo/parts/menu-disclosure',
      '<button>One</button><div tabindex="0">Plain panel</div>',
    )
    const spoken = spokenText()
    const frame = frameOf(app.host)
    frame.contentDocument!.querySelector('button')!.focus()
    await expect.poll(() => spoken.textContent, LONG).toBe('button, One')
    await keys('{Tab}')
    await expect.poll(() => spoken.textContent, LONG).toBe('Plain panel')
  })

  test('stepping into a disclosure: Enter expands it and the guide says so', async () => {
    const app = await openStepMode('/demo/parts/menu-disclosure')
    const spoken = spokenText()
    const frame = frameOf(app.host)
    frame.contentDocument!.querySelector('button')!.focus()
    await expect.poll(() => spoken.textContent, LONG).toMatch(/button, Menu, not expanded/)
    await keys('{Enter}')
    await expect.poll(() => spoken.textContent, LONG).toMatch(/button, Menu, expanded/)
    expect(frame.contentDocument!.getElementById('panel')!.hidden).toBe(false)
    expect(document.activeElement).toBe(frame)
  })

  test('Next item reads non-focusable text and marks it, without taking focus from the button', async () => {
    const app = await openStepMode('/demo/parts/menu-disclosure', '<h1>Title</h1><p>Some intro</p>')
    const spoken = spokenText()
    const next = page.getByRole('button', { name: 'Next item' })
    await next.click()
    await expect.poll(() => spoken.textContent, LONG).toMatch(/heading, Title/)
    await next.click()
    await expect.poll(() => spoken.textContent, LONG).toBe('paragraph')
    await expect.element(next).toHaveFocus()
    const marked = frameOf(app.host).contentDocument!.querySelector('div[aria-hidden="true"]')
    expect((marked as HTMLElement).style.border).toContain('solid')
  })

  test('the guide list shows what was announced, newest marked, and the tree follows the live page', async () => {
    const app = await openStepMode(
      '/demo/parts/menu-disclosure',
      '<div role="tablist" aria-label="S"><button role="tab" aria-selected="true" onfocus="document.querySelectorAll(\'[role=tab]\').forEach(function (t) { t.setAttribute(\'aria-selected\', String(t === event.target)) })">One</button><button role="tab" aria-selected="false" tabindex="-1" onfocus="document.querySelectorAll(\'[role=tab]\').forEach(function (t) { t.setAttribute(\'aria-selected\', String(t === event.target)) })">Two</button></div>',
    )
    const tabs = frameOf(app.host).contentDocument!.querySelectorAll<HTMLElement>('[role="tab"]')
    const rowsText = () =>
      transcript()
        .getByRole('listitem')
        .elements()
        .map((el) => el.textContent?.replace(/\s*Speaking\s*$/, '').trim())
    tabs[0]!.focus()
    await expect.poll(() => rowsText().at(-1), LONG).toMatch(/^tab, One, selected/)
    tabs[1]!.focus()
    await expect.poll(() => rowsText().at(-1), LONG).toMatch(/^tab, Two, selected/)
    const rows = transcript().getByRole('listitem').elements()
    const current = rows.find((li) => li.getAttribute('aria-current') === 'true')!
    expect(current.textContent).toContain('Two')
    expect(current.textContent).toContain('Speaking')
    expect(rows.filter((li) => li.hasAttribute('aria-current')).length).toBe(1)
    // The tree shows Two selected and One not, as the preview and the guide do.
    const tree = () => treeList().element().textContent!.replace(/\s+/g, ' ')
    await expect.poll(tree, LONG).toMatch(/tab\s*"Two"\s*selected: true/)
    expect(tree()).toMatch(/tab\s*"One"\s*selected: false/)
  })

  test('restarts from the top after an edit and stops when switched off', async () => {
    mounted = await mountApp({ path: '/demo/parts/menu-disclosure' })
    await expect
      .element(page.getByText('All checks pass — exercise complete').first(), LONG)
      .toBeVisible()
    await page.getByRole('button', { name: 'Step mode' }).click()
    await page.getByRole('button', { name: 'Next item' }).click()
    const spoken = spokenText()
    await expect.poll(() => spoken.textContent, LONG).toMatch(/Menu/)
    await typeCode(mounted.host, '<button aria-expanded="false">Other</button>')
    await expect.poll(() => spoken.textContent, LONG).not.toMatch(/Menu/)
    await page.getByRole('button', { name: 'Next item' }).click()
    await expect.poll(() => spoken.textContent, LONG).toMatch(/Other/)
    await page.getByRole('button', { name: 'Step mode' }).click()
    await expect.element(page.getByRole('button', { name: 'Next item' })).not.toBeInTheDocument()
  })
})

describe('headers share one height and line', () => {
  afterEach(() => page.viewport(414, 896))

  async function headerHeights(path: string): Promise<void> {
    await page.viewport(1440, 900)
    mounted = await mountApp({ path })
    await expect.element(page.getByRole('heading', { level: 1 })).toBeVisible()
    await document.fonts.ready
    const heading = (name: string) => page.getByRole('heading', { level: 2, name }).element()
    const titleBar = page.getByRole('heading', { level: 1 }).element().closest('header')!
    const heads: Record<string, Element> = {
      'lesson title bar': titleBar,
      Theory: heading('Theory'),
      Checks: heading('Checks'),
      'Code editor': heading('Code editor').parentElement!,
      'Live preview': heading('Live preview'),
      'Screen reader guide': heading('Screen reader guide').parentElement!,
      'Accessibility tree': heading('Accessibility tree'),
    }
    for (const [name, el] of Object.entries(heads)) {
      expect(el.getBoundingClientRect().height, name).toBe(44)
    }
    // The same 1 px line in the same colour under the title bar and the plain pane headers.
    const line = getComputedStyle(titleBar)
    for (const name of ['Theory', 'Checks', 'Live preview']) {
      const own = getComputedStyle(heads[name]!)
      expect(own.borderBottomWidth, name).toBe('1px')
      expect(own.borderBottomColor, name).toBe(line.borderBottomColor)
    }
    expect(line.borderBottomWidth).toBe('1px')
  }

  test('a lesson with one exercise', async () => {
    await headerHeights('/demo/buttons')
  })

  test('a lesson with part tabs, the title bar keeps the same height', async () => {
    await headerHeights('/demo/parts/menu-disclosure')
  })
})

describe('step controls in the guide bar', () => {
  afterEach(() => page.viewport(414, 896))

  const stepMode = () => page.getByRole('button', { name: 'Step mode' })
  const previousItem = () => page.getByRole('button', { name: 'Previous item' })
  const nextItem = () => page.getByRole('button', { name: 'Next item' })

  /** Turn step mode on and let the reader start (a toggle that is undone at once would leave it starting). */
  async function enterStepMode(): Promise<void> {
    await stepMode().click()
    await expect.element(nextItem()).toBeVisible()
    await nextItem().click()
    await expect.poll(() => spokenText().textContent, LONG).not.toBe('')
  }

  test('Previous and Next item exist only in step mode, as icon buttons in the bar with Step mode', async () => {
    await page.viewport(1440, 900)
    await openButtons()
    await expect.element(previousItem()).not.toBeInTheDocument()
    await expect.element(nextItem()).not.toBeInTheDocument()
    await expect
      .element(page.getByRole('group', { name: 'Move the reader' }))
      .not.toBeInTheDocument()
    await enterStepMode()
    await expect.element(previousItem()).toBeVisible()
    // Icon buttons: the name is the aria-label, the visible text is empty.
    expect(previousItem().element().textContent?.trim()).toBe('')
    expect(nextItem().element().textContent?.trim()).toBe('')
    // In the same bar as the heading and Step mode: one row, the controls vertically aligned.
    const heading = page.getByRole('heading', { name: 'Screen reader guide' }).element()
    const rows = [
      heading,
      previousItem().element(),
      nextItem().element(),
      stepMode().element(),
    ].map((el) => {
      const box = el.getBoundingClientRect()
      return box.top + box.height / 2
    })
    expect(Math.max(...rows) - Math.min(...rows)).toBeLessThan(2)
    await stepMode().click()
    await expect.element(nextItem()).not.toBeInTheDocument()
  })

  test('toggling step mode does not move the list: there is no reserved band above it', async () => {
    await page.viewport(1440, 900)
    await openButtons()
    await expect.element(transcript()).toBeVisible()
    const top = () => transcript().element().getBoundingClientRect().top
    const before = top()
    await enterStepMode()
    expect(Math.abs(top() - before)).toBeLessThan(1)
    await stepMode().click()
    await expect.element(nextItem()).not.toBeInTheDocument()
    expect(Math.abs(top() - before)).toBeLessThan(1)
    // The note is directly under the bar: nothing blank in between.
    const bar = stepMode().element().parentElement!
    const note = page.getByText('What a screen reader would say', { exact: false }).element()
    expect(
      note.getBoundingClientRect().top - bar.getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(13)
  })

  test('the bar still fits on one 44 px row at 412 px in step mode', async () => {
    await page.viewport(412, 900)
    await openButtons()
    await enterStepMode()
    const bar = stepMode().element().parentElement!
    expect(bar.getBoundingClientRect().height).toBe(44)
    const right = bar.getBoundingClientRect().right
    for (const el of [previousItem().element(), nextItem().element(), stepMode().element()]) {
      expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(right)
    }
  })

  test('the icon buttons have tooltips and still step the reader', async () => {
    await openButtons()
    await enterStepMode()
    // The pointer is on Next item after the click: move away and back so the tooltip opens.
    await previousItem().hover()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Previous item')
    await page.getByRole('heading', { name: 'Screen reader guide' }).hover()
    await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument()
    await nextItem().hover()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Next item')
    await nextItem().click()
    await expect.poll(() => spokenText().textContent, LONG).not.toBe('')
  })
})

describe('solution and reset', () => {
  const STARTER = demoCourses()[0]!.lessons[0]!.exercises[0]!.starter.html

  /** The confirmation that a Show solution or Reset press opens. */
  const confirmation = (name: string) => page.getByRole('alertdialog', { name })
  const solutionDialog = () =>
    page.getByRole('dialog', { name: 'Solution compared with your code' })
  const showSolution = () => page.getByRole('button', { name: 'Show solution' })
  const reset = () => page.getByRole('button', { name: 'Reset', exact: true })

  async function pressEscape(): Promise<void> {
    const { userEvent } = await import('vitest/browser')
    await userEvent.keyboard('{Escape}')
  }

  test('Show solution asks first, then shows a diff and leaves the code unchanged', async () => {
    const app = await openButtons()
    await typeCode(app.host, '<div>Mine</div>')
    await showSolution().click()
    const question = confirmation('Show the solution?')
    await expect.element(question).toBeVisible()
    await expect.element(solutionDialog()).not.toBeInTheDocument()
    await question.getByRole('button', { name: 'Show solution' }).click()
    const dialog = solutionDialog()
    await expect.element(dialog).toBeVisible()
    await expect.element(dialog.getByText('added: ', { exact: false }).first()).toBeInTheDocument()
    await expect
      .element(dialog.getByText('removed: ', { exact: false }).first())
      .toBeInTheDocument()
    expect(dialog.element().textContent).toContain('<button type="button">Save</button>')
    expect(editorView(app.host).state.doc.toString()).toBe('<div>Mine</div>')
    await dialog.getByRole('button', { name: 'Close' }).click()
    await expect.element(dialog).not.toBeInTheDocument()
    await expect.element(showSolution()).toHaveFocus()
    expect(editorView(app.host).state.doc.toString()).toBe('<div>Mine</div>')
  })

  test('the question has a title, one sentence and Cancel, and Cancel shows no solution', async () => {
    await openButtons()
    await showSolution().click()
    const question = confirmation('Show the solution?')
    await expect.element(question).toBeVisible()
    await expect.element(question.getByText(/Your own code stays as it is/)).toBeVisible()
    await question.getByRole('button', { name: 'Cancel' }).click()
    await expect.element(question).not.toBeInTheDocument()
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(showSolution()).toHaveFocus()
  })

  test('Escape cancels the question and focus returns to Show solution', async () => {
    await openButtons()
    await showSolution().click()
    await expect.element(confirmation('Show the solution?')).toBeVisible()
    await pressEscape()
    await expect.element(confirmation('Show the solution?')).not.toBeInTheDocument()
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(showSolution()).toHaveFocus()
  })

  test('Escape closes the solution and focus returns to Show solution', async () => {
    await openButtons()
    await showSolution().click()
    await confirmation('Show the solution?').getByRole('button', { name: 'Show solution' }).click()
    await expect.element(solutionDialog()).toBeVisible()
    await pressEscape()
    await expect.element(solutionDialog()).not.toBeInTheDocument()
    await expect.element(showSolution()).toHaveFocus()
  })

  test('Reset asks first, then restores the starter and the panels update', async () => {
    const app = await openButtons()
    await typeCode(app.host, FIXED)
    await expect
      .poll(() => announcement(app.host), LONG)
      .toBe('All checks pass — exercise complete')
    await reset().click()
    const question = confirmation('Reset to the starter code?')
    await expect.element(question).toBeVisible()
    expect(editorView(app.host).state.doc.toString()).toBe(FIXED)
    await question.getByRole('button', { name: 'Reset' }).click()
    await expect.element(question).not.toBeInTheDocument()
    expect(editorView(app.host).state.doc.toString()).toBe(STARTER)
    await expect.poll(() => announcement(app.host), LONG).toBe('0 of 2 checks pass')
    await expect.element(reset()).toHaveFocus()
  })

  test('cancelling Reset keeps the code and focus returns to Reset', async () => {
    const app = await openButtons()
    await typeCode(app.host, '<p>Mine</p>')
    await reset().click()
    const question = confirmation('Reset to the starter code?')
    await question.getByRole('button', { name: 'Cancel' }).click()
    await expect.element(question).not.toBeInTheDocument()
    expect(editorView(app.host).state.doc.toString()).toBe('<p>Mine</p>')
    await expect.element(reset()).toHaveFocus()
  })

  test('Escape cancels Reset and focus returns to Reset', async () => {
    const app = await openButtons()
    await typeCode(app.host, '<p>Mine</p>')
    await reset().click()
    await expect.element(confirmation('Reset to the starter code?')).toBeVisible()
    await pressEscape()
    await expect.element(confirmation('Reset to the starter code?')).not.toBeInTheDocument()
    expect(editorView(app.host).state.doc.toString()).toBe('<p>Mine</p>')
    await expect.element(reset()).toHaveFocus()
  })

  test('no browser confirm() is used', async () => {
    await openButtons()
    const confirm = vi.spyOn(window, 'confirm')
    await showSolution().click()
    await confirmation('Show the solution?').getByRole('button', { name: 'Cancel' }).click()
    await reset().click()
    await confirmation('Reset to the starter code?').getByRole('button', { name: 'Cancel' }).click()
    expect(confirm).not.toHaveBeenCalled()
  })
})

describe('page behind an open dialog', () => {
  afterEach(() => page.viewport(414, 896))

  /** A real mouse-wheel event over the page, the way a learner scrolls (scrollTo() ignores overflow: hidden). */
  async function wheelUp(): Promise<void> {
    await cdp().send('Input.dispatchMouseEvent', {
      type: 'mouseWheel',
      x: 100,
      y: 100,
      deltaX: 0,
      deltaY: -200,
    })
    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  test('the page does not scroll while a dialog is open and stays where it was after', async () => {
    await page.viewport(412, 800)
    await openButtons()
    window.scrollTo(0, 300)
    await expect.poll(() => window.scrollY).toBeGreaterThan(100)
    // Control: without a dialog the same wheel event does scroll the page.
    await wheelUp()
    expect(window.scrollY).toBeLessThan(300)
    window.scrollTo(0, 300)
    await expect.poll(() => window.scrollY).toBe(300)
    const before = window.scrollY
    await page.getByRole('button', { name: 'Show solution' }).click()
    const question = page.getByRole('alertdialog', { name: 'Show the solution?' })
    await expect.element(question).toBeVisible()
    expect(getComputedStyle(document.body).overflow).toBe('hidden')
    await wheelUp()
    expect(window.scrollY).toBe(before)
    await question.getByRole('button', { name: 'Show solution' }).click()
    await expect
      .element(page.getByRole('dialog', { name: 'Solution compared with your code' }))
      .toBeVisible()
    await wheelUp()
    expect(window.scrollY).toBe(before)
    await page.getByRole('button', { name: 'Close' }).click()
    await expect
      .element(page.getByRole('dialog', { name: 'Solution compared with your code' }))
      .not.toBeInTheDocument()
    expect(getComputedStyle(document.body).overflow).not.toBe('hidden')
    expect(window.scrollY).toBe(before)
  })
})
