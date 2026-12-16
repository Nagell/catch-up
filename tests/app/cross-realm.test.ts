import { expect, test } from 'vitest'
import '@/engine/cross-realm'

test('constructors without their own patch keep the native instanceof answer', () => {
  const div = document.createElement('div')
  expect(div instanceof HTMLElement).toBe(true)
  expect(div instanceof HTMLDivElement).toBe(true)
  expect(div instanceof HTMLSpanElement).toBe(false)
  expect(div instanceof MathMLElement).toBe(false)
})
