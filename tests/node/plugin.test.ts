import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { contentPlugin } from '@/content/vite-plugin'

const LESSON = `---
id: a
title: A
order: 1
---

# Slide

## Exercise: Fix it

\`\`\`html starter
<div></div>
\`\`\`

\`\`\`html solution
<p></p>
\`\`\`
`

type Transform = (this: { error(message: string): never }, code: string, id: string) => unknown

let dir: string
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'content-plugin-'))
  mkdirSync(join(dir, 'c', '01-a'), { recursive: true })
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

function transform(code: string, id: string): unknown {
  const plugin = contentPlugin()
  const context = {
    error(message: string): never {
      throw new Error(message)
    },
  }
  ;(plugin.configResolved as (config: { root: string }) => void)({ root: dir })
  return (plugin.transform as Transform).call(context, code, id)
}

test('turns lesson.md into a module exporting the parsed lesson', () => {
  writeFileSync(join(dir, 'c', '01-a', 'checks.ts'), '')
  const result = transform(LESSON, join(dir, 'c', '01-a', 'lesson.md')) as { code: string }
  expect(result.code.startsWith('export default {')).toBe(true)
  expect(JSON.parse(result.code.slice('export default '.length))).toMatchObject({ id: 'a' })
})

test('ignores other files', () => {
  expect(transform('x', join(dir, 'c', 'README.md'))).toBeNull()
})

test('reports a missing sibling checks.ts, naming the file', () => {
  expect(() => transform(LESSON, join(dir, 'c', '01-a', 'lesson.md'))).toThrow(
    /c\/01-a\/lesson\.md: no checks\.ts next to it/,
  )
})

test('reports content errors through this.error, naming the file', () => {
  writeFileSync(join(dir, 'c', '01-a', 'checks.ts'), '')
  expect(() =>
    transform(
      LESSON.replace('<p></p>', '').replace(/```html solution[\s\S]*$/, ''),
      join(dir, 'c', '01-a', 'lesson.md'),
    ),
  ).toThrow(/c\/01-a\/lesson\.md: exercise "Fix it" has no `html solution` block/)
})
