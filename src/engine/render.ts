/** Rendering of learner code into a same-origin iframe (hidden runner or visible preview). */

/** The learner's code for one exercise. */
export interface ExerciseCode {
  html: string
  js: string
}

export interface RenderOptions {
  /** Skip the learner's JavaScript (safe mode). */
  safe?: boolean
  /** Render into this existing iframe instead of creating a hidden runner. */
  visible?: HTMLIFrameElement
}

/** A rendered, loaded frame. */
export interface RenderedFrame {
  frame: HTMLIFrameElement
  doc: Document
  win: Window
  /** Messages of errors thrown by learner code so far. */
  errors(): string[]
  /** Remove a hidden runner frame. Does nothing for a `visible` frame. */
  dispose(): void
}

/** `window` as seen from inside a runner frame. */
interface FrameWindow extends Window {
  __a11yErrors?: string[]
  __a11yOnError?: (message: string) => void
}

const BOOTSTRAP = `
window.__a11yErrors = [];
function __a11yReport(message) {
  window.__a11yErrors.push(message);
  try { if (window.__a11yOnError) window.__a11yOnError(message); } catch (e) {}
}
window.addEventListener('error', function (e) {
  __a11yReport((e.error && e.error.message) || e.message || 'Script error');
});
window.addEventListener('unhandledrejection', function (e) {
  var r = e.reason;
  __a11yReport('Unhandled promise rejection: ' + ((r && r.message) || String(r)));
});
`

/** Keep learner code from closing our own <script> element early. */
function escapeScript(js: string): string {
  return js.replace(/<\/(script)/gi, '<\\/$1')
}

/**
 * Build the full document for a frame: doctype, `lang`, `<title>`, an error
 * recorder first in `<head>`, the learner's HTML, then the learner's JS as a
 * classic script (omitted in safe mode).
 */
export function buildSrcdoc(code: ExerciseCode, safe = false): string {
  const script = !safe && code.js.trim() ? `<script>${escapeScript(code.js)}</script>` : ''
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Preview</title>
<script>${BOOTSTRAP}</script>
</head>
<body>
${code.html}
${script}
</body>
</html>`
}

/** Resolve after `n` animation frames (or a short timeout each, if frames are throttled). */
export async function waitFrames(n: number): Promise<void> {
  for (let i = 0; i < n; i++) {
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, 100)
      requestAnimationFrame(() => {
        clearTimeout(timer)
        resolve()
      })
    })
  }
}

/**
 * Render learner code into an iframe and wait until it has loaded and painted
 * two frames. Hidden runners are laid out offscreen (not `display: none`), so
 * focus and accessible-name computation keep working.
 */
export async function renderFrame(
  code: ExerciseCode,
  options: RenderOptions = {},
): Promise<RenderedFrame> {
  const frame = options.visible ?? document.createElement('iframe')
  const loaded = new Promise<void>((resolve) =>
    frame.addEventListener('load', () => resolve(), { once: true }),
  )
  if (!options.visible) {
    frame.setAttribute('aria-hidden', 'true')
    frame.tabIndex = -1
    frame.title = 'Runner'
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1024px;height:768px;border:0'
  }
  frame.srcdoc = buildSrcdoc(code, options.safe)
  if (!frame.isConnected) document.body.append(frame)
  await loaded
  await waitFrames(2)
  const win = frame.contentWindow as FrameWindow
  const doc = frame.contentDocument as Document
  return {
    frame,
    doc,
    win,
    errors: () => [...(win.__a11yErrors ?? [])],
    dispose: () => {
      if (!options.visible) frame.remove()
    },
  }
}
