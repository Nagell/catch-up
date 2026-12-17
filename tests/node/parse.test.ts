import { describe, expect, test } from 'vitest'
import { ContentError, hashString, parseCourse, parseLesson, slugify } from '@/content/parse'

const FILE = 'content/c/01-x/lesson.md'

const frontmatter = (extra = '') => `---\nid: x\ntitle: X\norder: 1\n${extra}---\n`

const exercise = (title = 'Fix it', body = '') =>
  `## Exercise: ${title}\n${body}\n\`\`\`html starter\n<div>a</div>\n\`\`\`\n\n\`\`\`html solution\n<p>a</p>\n\`\`\`\n`

const lesson = (theory: string, exercises = exercise()) =>
  `${frontmatter()}\n${theory}\n\n${exercises}`

function problem(source: string): string {
  try {
    parseLesson(source, FILE)
  } catch (error) {
    expect(error).toBeInstanceOf(ContentError)
    return (error as ContentError).message
  }
  throw new Error('expected a ContentError')
}

describe('parseLesson', () => {
  test('section is optional and trimmed, an empty one is an error', () => {
    const withSection = parseLesson(
      lesson('# T\n\nText.').replace('order: 1\n', 'order: 1\nsection:  Widgets \n'),
      FILE,
    )
    expect(withSection.section).toBe('Widgets')
    expect(parseLesson(lesson('# T\n\nText.'), FILE)).not.toHaveProperty('section')
    expect(
      problem(lesson('# T\n\nText.').replace('order: 1\n', 'order: 1\nsection: ""\n')),
    ).toContain('"section" must be non-empty text')
    expect(
      problem(lesson('# T\n\nText.').replace('order: 1\n', 'order: 1\nsection: 4\n')),
    ).toContain('"section" must be non-empty text')
  })

  test('single-exercise lesson', () => {
    const parsed = parseLesson(
      `${frontmatter('sources:\n  - { title: MDN, url: "https://developer.mozilla.org/" }\n')}
# Why native wins

Use a button.

${exercise('Fix the fake button', 'Make it real.')}`,
      FILE,
    )
    expect(parsed).toMatchObject({ id: 'x', title: 'X', order: 1 })
    expect(parsed.sources).toEqual([{ title: 'MDN', url: 'https://developer.mozilla.org/' }])
    expect(parsed.slides).toHaveLength(1)
    expect(parsed.slides[0]).toContain('<h2>Why native wins</h2>')
    expect(parsed.exercises).toHaveLength(1)
    const [ex] = parsed.exercises
    expect(ex).toMatchObject({
      id: 'fix-the-fake-button',
      title: 'Fix the fake button',
      starter: { html: '<div>a</div>\n', js: '' },
      solution: { html: '<p>a</p>\n', js: '' },
      starterHash: hashString('<div>a</div>\n\u0000'),
    })
    expect(ex!.introHtml).toContain('Make it real.')
  })

  test('two-part lesson with js blocks and three slides', () => {
    const part = (n: number) =>
      `## Exercise: Part ${n}\n\`\`\`html starter\n<p>s${n}</p>\n\`\`\`\n\`\`\`js starter\n// s${n}\n\`\`\`\n\`\`\`html solution\n<p>t${n}</p>\n\`\`\`\n\`\`\`js solution\nfoo(${n})\n\`\`\`\n`
    const parsed = parseLesson(
      lesson('# A\n\none\n\n---\n\n# B\n\ntwo\n\n---\n\n# C\n\nthree', part(1) + part(2)),
      FILE,
    )
    expect(parsed.slides).toHaveLength(3)
    expect(parsed.exercises.map((e) => e.id)).toEqual(['part-1', 'part-2'])
    expect(parsed.exercises[1]!.solution).toEqual({ html: '<p>t2</p>\n', js: 'foo(2)\n' })
  })

  test('--- inside a code fence does not split slides', () => {
    const parsed = parseLesson(lesson('# A\n\n```md\n---\nx\n---\n```\n\nafter'), FILE)
    expect(parsed.slides).toHaveLength(1)
    expect(parsed.slides[0]).toContain('after')
  })

  test('--- after the first exercise heading is a horizontal rule', () => {
    const parsed = parseLesson(lesson('# A', exercise('Fix it', 'before\n\n---\n\nafter')), FILE)
    expect(parsed.slides).toHaveLength(1)
    expect(parsed.exercises[0]!.introHtml).toContain('<hr>')
  })

  test('empty slides are dropped', () => {
    expect(parseLesson(lesson('# A\n\n---\n\n---\n\n# B'), FILE).slides).toHaveLength(2)
  })

  test('CRLF input parses like LF input', () => {
    const source = lesson('# A\n\none\n\n---\n\n# B\n\ntwo')
    expect(parseLesson(source.replace(/\n/g, '\r\n'), FILE)).toEqual(parseLesson(source, FILE))
  })

  test('code blocks keep indentation of the first line, blank edge lines are dropped', () => {
    const parsed = parseLesson(
      lesson(
        '# A',
        '## Exercise: Fix it\n```html starter\n\n  <div>\n    a\n  </div>\n\n```\n```html solution\n<p>a</p>\n```\n',
      ),
      FILE,
    )
    expect(parsed.exercises[0]!.starter.html).toBe('  <div>\n    a\n  </div>\n')
  })

  test('heading levels: slide # is h2, exercise intro # is h3', () => {
    const parsed = parseLesson(
      lesson('# Title\n\n## Sub', exercise('Fix it', '# Intro head')),
      FILE,
    )
    expect(parsed.slides[0]).toContain('<h2>Title</h2>')
    expect(parsed.slides[0]).toContain('<h3>Sub</h3>')
    expect(parsed.exercises[0]!.introHtml).toContain('<h3>Intro head</h3>')
  })

  test('external links open in a new tab and say so', () => {
    const html = parseLesson(lesson('# A\n\n[MDN](https://example.com/)'), FILE).slides[0]!
    expect(html).toContain('target="_blank"')
    expect(html).toContain('(opens in a new tab)')
  })

  describe('validation errors name the file and the problem', () => {
    test('empty exercise slug', () => {
      expect(problem(lesson('# A', exercise('!!!')))).toBe(
        `${FILE}: exercise "!!!" has no letters or digits, its id would be empty`,
      )
    })

    test('heading skip in a slide', () => {
      expect(problem(lesson('# A\n\n### C'))).toContain(
        `${FILE}: slide 1: heading level skips from h1 to h3`,
      )
    })

    test('first slide heading deeper than ##', () => {
      expect(problem(lesson('### Deep'))).toContain(`${FILE}: slide 1: first heading is h3`)
    })

    test('heading skip in an exercise intro', () => {
      expect(problem(lesson('# A', exercise('Fix it', '# a\n\n### c')))).toContain(
        'exercise "Fix it" intro',
      )
    })

    test('css starter', () => {
      const source = lesson('# A', '## Exercise: Fix it\n```css starter\na{}\n```\n')
      expect(problem(source)).toContain(
        `${FILE}: exercise "Fix it": \`css starter\` is not supported`,
      )
    })

    test('bad source url', () => {
      const source = `${frontmatter('sources:\n  - { title: T, url: "ftp://x" }\n')}\n# A\n\n${exercise()}`
      expect(problem(source)).toContain('"sources[0].url" must start with http:// or https://')
    })

    test('numeric id', () => {
      const source = `---\nid: 15\ntitle: X\norder: 1\n---\n# A\n\n${exercise()}`
      expect(problem(source)).toBe(`${FILE}: frontmatter "id" is required and must be text`)
    })

    test('id with invalid characters', () => {
      const source = `---\nid: Bad_Id\ntitle: X\norder: 1\n---\n# A\n\n${exercise()}`
      expect(problem(source)).toContain('lesson id "Bad_Id" must match')
    })

    test('missing solution', () => {
      const source = lesson('# A', '## Exercise: Fix it\n```html starter\n<p></p>\n```\n')
      expect(problem(source)).toBe(`${FILE}: exercise "Fix it" has no \`html solution\` block`)
    })

    test('js starter without js solution', () => {
      const source = lesson(
        '# A',
        '## Exercise: Fix it\n```html starter\n<p></p>\n```\n```js starter\nx()\n```\n```html solution\n<p></p>\n```\n',
      )
      expect(problem(source)).toContain('needs both a js starter and a js solution')
    })

    test('duplicate exercise id', () => {
      expect(problem(lesson('# A', exercise('Fix it') + exercise('Fix It')))).toContain(
        'duplicate exercise id "fix-it"',
      )
    })

    test('no exercise', () => {
      expect(problem(`${frontmatter()}\n# A\n`)).toContain('no "## Exercise:" section')
    })

    test('no theory', () => {
      expect(problem(`${frontmatter()}\n${exercise()}`)).toContain('no theory')
    })

    test('unclosed block', () => {
      expect(problem(lesson('# A', '## Exercise: Fix it\n```html starter\n<p></p>\n'))).toContain(
        'unclosed html starter block',
      )
    })
  })
})

describe('parseCourse', () => {
  test('parses frontmatter and renders the description', () => {
    expect(
      parseCourse('---\nid: basics\ntitle: Basics\norder: 1\n---\n\nHello *you*.\n', 'course.md'),
    ).toEqual({
      id: 'basics',
      title: 'Basics',
      order: 1,
      descriptionHtml: '<p>Hello <em>you</em>.</p>\n',
    })
  })

  test('rejects a bad id', () => {
    expect(() => parseCourse('---\nid: A b\ntitle: T\norder: 1\n---\n', 'course.md')).toThrow(
      /course\.md: course id "A b" must match/,
    )
  })
})

test('slugify', () => {
  expect(slugify('Fix the button!')).toBe('fix-the-button')
  expect(slugify('!!!')).toBe('')
})
