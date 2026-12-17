/**
 * Parser for course content. Runs in Node (inside the Vite plugin, the scaffold
 * script and unit tests), never in the browser: the app only sees the parsed result.
 *
 * Lesson format (see README "Writing lessons"):
 *
 *   ---                     frontmatter: id, title, order, section (optional), sources
 *   ---
 *   theory slide 1
 *   ---                     a line of exactly `---` starts a new slide
 *   theory slide 2
 *   ## Exercise: Title      everything from here on is one exercise
 *   intro text
 *   ```html starter         fenced blocks tagged starter / solution
 *   ```
 */
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import type { Env, Token } from 'markdown-it'
import type { ExerciseCode, ParsedCourse, ParsedExercise, ParsedLesson, Source } from './types'

/** Thrown for invalid content; the message always names the file. */
export class ContentError extends Error {
  constructor(file: string, problem: string) {
    super(`${file}: ${problem}`)
    this.name = 'ContentError'
  }
}

/** Heading levels are shifted by `env.headingOffset` so content fits under the page's own h1/h2. */
function headingLevel(token: Token, env: Env | undefined): number {
  const offset = typeof env?.headingOffset === 'number' ? env.headingOffset : 0
  return Math.min(6, Number(token.tag.slice(1)) + offset)
}

const md = new MarkdownIt({ html: true, linkify: true })

md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx]!
  const level = headingLevel(token, env)
  token.tag = `h${level}`
  return self.renderToken(tokens, idx, options)
}
md.renderer.rules.heading_close = (tokens, idx, options, env, self) => {
  const token = tokens[idx]!
  const level = headingLevel(token, env)
  token.tag = `h${level}`
  return self.renderToken(tokens, idx, options)
}

// External links open in a new tab, with that fact announced to screen-reader users.
md.renderer.rules.link_open = (tokens, idx, options, _env, self) => {
  const token = tokens[idx]!
  if (/^https?:/.test(String(token.attrGet('href') ?? ''))) {
    token.attrSet('target', '_blank')
    token.attrSet('rel', 'noopener noreferrer')
  }
  return self.renderToken(tokens, idx, options)
}
md.renderer.rules.link_close = (tokens, idx, options, _env, self) => {
  const open = tokens
    .slice(0, idx)
    .reverse()
    .find((t) => t.type === 'link_open')
  const external = open?.attrGet('target') === '_blank'
  return (
    (external ? '<span class="visually-hidden"> (opens in a new tab)</span>' : '') +
    self.renderToken(tokens, idx, options)
  )
}

/** Render Markdown, shifting heading levels by `headingOffset`. */
export function renderMarkdown(source: string, headingOffset = 0): string {
  const env: Env = { headingOffset }
  return md.render(source, env)
}

/** Small, stable, non-cryptographic hash (FNV-1a, 32 bit) as 8 hex chars. */
export function hashString(value: string): string {
  let hash = 0x811c9dc5
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

/** Lowercase, dash-separated id from a title, e.g. "Fix the button!" -> "fix-the-button". */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** Allowed shape of course, lesson and exercise ids. */
export const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/

function requireId(value: string, what: string, file: string): string {
  if (!ID_PATTERN.test(value)) {
    throw new ContentError(
      file,
      `${what} "${value}" must match ${ID_PATTERN} (lowercase, digits, dashes)`,
    )
  }
  return value
}

/** Heading levels of a Markdown fragment, fenced code excluded. */
function headingLevels(markdown: string): number[] {
  return md
    .parse(markdown, {})
    .filter((token) => token.type === 'heading_open')
    .map((token) => Number(token.tag.slice(1)))
}

/** The first heading may be at most `##`, and levels must not skip (`#` then `###`). */
function checkHeadings(markdown: string, file: string, where: string): void {
  const levels = headingLevels(markdown)
  if (levels[0] !== undefined && levels[0] > 2) {
    throw new ContentError(file, `${where}: first heading is h${levels[0]}, use # or ##`)
  }
  for (let i = 1; i < levels.length; i++) {
    if (levels[i]! > levels[i - 1]! + 1) {
      throw new ContentError(
        file,
        `${where}: heading level skips from h${levels[i - 1]} to h${levels[i]}`,
      )
    }
  }
}

const FENCE = /^(`{3,}|~{3,})(.*)$/

interface Line {
  text: string
  /** True when the line is inside a fenced code block, fence lines included. */
  inFence: boolean
}

/** Tag every line with whether it sits inside a fenced code block. */
function scanLines(source: string): Line[] {
  const lines: Line[] = []
  let fence: string | null = null
  for (const text of source.split('\n')) {
    const match = FENCE.exec(text.trimEnd())
    if (fence === null && match) {
      fence = match[1]!
      lines.push({ text, inFence: true })
    } else if (fence !== null) {
      lines.push({ text, inFence: true })
      if (match && match[1]!.startsWith(fence) && match[2]!.trim() === '') fence = null
    } else {
      lines.push({ text, inFence: false })
    }
  }
  return lines
}

const EXERCISE_HEADING = /^##\s+Exercise:\s*(.+?)\s*$/

interface CodeBlocks {
  intro: string
  blocks: Map<string, string>
}

/** Drop leading and trailing blank lines; indentation of the first code line stays. */
function trimBlankLines(lines: string[]): string[] {
  let start = 0
  let end = lines.length
  while (start < end && lines[start]!.trim() === '') start++
  while (end > start && lines[end - 1]!.trim() === '') end--
  return lines.slice(start, end)
}

/** Pull `starter`/`solution` code blocks out of an exercise body; the rest is intro text. */
function extractCodeBlocks(body: string, file: string, exerciseTitle: string): CodeBlocks {
  const blocks = new Map<string, string>()
  const intro: string[] = []
  const lines = body.split('\n')
  for (let i = 0; i < lines.length; i++) {
    const open = FENCE.exec(lines[i]!.trimEnd())
    const info = open?.[2]?.trim().split(/\s+/) ?? []
    const [lang, role] = info
    const tagged = role === 'starter' || role === 'solution'
    if (open && tagged && lang !== 'html' && lang !== 'js') {
      throw new ContentError(
        file,
        `exercise "${exerciseTitle}": \`${lang} ${role}\` is not supported, use html or js (put CSS in <style> in the html block)`,
      )
    }
    if (open && tagged && (lang === 'html' || lang === 'js')) {
      const code: string[] = []
      let closed = false
      for (i++; i < lines.length; i++) {
        const close = FENCE.exec(lines[i]!.trimEnd())
        if (close && close[1]!.startsWith(open[1]!) && close[2]!.trim() === '') {
          closed = true
          break
        }
        code.push(lines[i]!)
      }
      if (!closed)
        throw new ContentError(file, `exercise "${exerciseTitle}": unclosed ${lang} ${role} block`)
      const key = `${lang} ${role}`
      if (blocks.has(key))
        throw new ContentError(file, `exercise "${exerciseTitle}": duplicate ${key} block`)
      blocks.set(key, trimBlankLines(code).join('\n') + '\n')
    } else {
      intro.push(lines[i]!)
    }
  }
  return { intro: intro.join('\n').trim(), blocks }
}

function parseSources(value: unknown, file: string): Source[] {
  if (value === undefined) return []
  if (!Array.isArray(value)) throw new ContentError(file, 'frontmatter "sources" must be a list')
  return value.map((item: unknown, i) => {
    const source = item as Partial<Source> | null
    if (!source || typeof source.title !== 'string' || typeof source.url !== 'string') {
      throw new ContentError(file, `frontmatter "sources[${i}]" needs "title" and "url"`)
    }
    if (!/^https?:\/\//.test(source.url)) {
      throw new ContentError(
        file,
        `frontmatter "sources[${i}].url" must start with http:// or https://`,
      )
    }
    return { title: source.title, url: source.url }
  })
}

function parseSection(value: unknown, file: string): string | undefined {
  if (value === undefined) return undefined
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ContentError(file, 'frontmatter "section" must be non-empty text')
  }
  return value.trim()
}

function requireString(data: Record<string, unknown>, key: string, file: string): string {
  const value = data[key]
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ContentError(file, `frontmatter "${key}" is required and must be text`)
  }
  return value
}

function requireNumber(data: Record<string, unknown>, key: string, file: string): number {
  const value = data[key]
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new ContentError(file, `frontmatter "${key}" is required and must be a number`)
  }
  return value
}

function normalizeNewlines(source: string): string {
  return source.replace(/\r\n?/g, '\n')
}

/**
 * Parse one `lesson.md`.
 * @param source - file contents
 * @param file - path used in error messages
 * @throws ContentError when the lesson is invalid
 */
export function parseLesson(source: string, file: string): ParsedLesson {
  const { data, content } = matter(normalizeNewlines(source))
  const id = requireId(requireString(data, 'id', file), 'lesson id', file)
  const title = requireString(data, 'title', file)
  const order = requireNumber(data, 'order', file)
  const sources = parseSources(data.sources, file)
  const section = parseSection(data.section, file)

  // Split into theory (before the first exercise heading) and exercise sections.
  const lines = scanLines(content)
  const theory: string[][] = [[]]
  const sections: { title: string; body: string[] }[] = []
  for (const line of lines) {
    const heading = line.inFence ? null : EXERCISE_HEADING.exec(line.text)
    if (heading) {
      sections.push({ title: heading[1]!, body: [] })
    } else if (sections.length > 0) {
      sections.at(-1)!.body.push(line.text)
    } else if (!line.inFence && line.text.trim() === '---') {
      theory.push([])
    } else {
      theory.at(-1)!.push(line.text)
    }
  }

  const slides = theory
    .map((slide) => slide.join('\n').trim())
    .filter((slide) => slide !== '')
    .map((slide, i) => {
      checkHeadings(slide, file, `slide ${i + 1}`)
      return renderMarkdown(slide, 1)
    })
  if (slides.length === 0)
    throw new ContentError(file, 'lesson has no theory before the first exercise')
  if (sections.length === 0) throw new ContentError(file, 'lesson has no "## Exercise:" section')

  const seen = new Set<string>()
  const exercises = sections.map(({ title: exerciseTitle, body }): ParsedExercise => {
    const exerciseId = slugify(exerciseTitle)
    if (exerciseId === '') {
      throw new ContentError(
        file,
        `exercise "${exerciseTitle}" has no letters or digits, its id would be empty`,
      )
    }
    if (seen.has(exerciseId)) throw new ContentError(file, `duplicate exercise id "${exerciseId}"`)
    seen.add(exerciseId)
    const { intro, blocks } = extractCodeBlocks(body.join('\n'), file, exerciseTitle)
    const code = (role: 'starter' | 'solution'): ExerciseCode => {
      const html = blocks.get(`html ${role}`)
      if (html === undefined) {
        throw new ContentError(file, `exercise "${exerciseTitle}" has no \`html ${role}\` block`)
      }
      return { html, js: blocks.get(`js ${role}`) ?? '' }
    }
    checkHeadings(intro, file, `exercise "${exerciseTitle}" intro`)
    const starter = code('starter')
    const solution = code('solution')
    if (Boolean(starter.js) !== Boolean(solution.js)) {
      throw new ContentError(
        file,
        `exercise "${exerciseTitle}" needs both a js starter and a js solution, or neither`,
      )
    }
    return {
      id: exerciseId,
      title: exerciseTitle,
      introHtml: renderMarkdown(intro, 2),
      starter,
      solution,
      starterHash: hashString(starter.html + '\u0000' + starter.js),
    }
  })

  return {
    id,
    title,
    order,
    ...(section === undefined ? {} : { section }),
    sources,
    slides,
    exercises,
  }
}

/**
 * Parse one `course.md` (frontmatter id, title, order; body is the description).
 * @throws ContentError when the course is invalid
 */
export function parseCourse(source: string, file: string): ParsedCourse {
  const { data, content } = matter(normalizeNewlines(source))
  return {
    id: requireId(requireString(data, 'id', file), 'course id', file),
    title: requireString(data, 'title', file),
    order: requireNumber(data, 'order', file),
    descriptionHtml: renderMarkdown(content.trim(), 1),
  }
}
