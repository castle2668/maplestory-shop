import { describe, expect, it } from 'vitest'

import { cn } from '../utils'

describe('cn', () => {
  it('should merge class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('should handle falsy values', () => {
    expect(cn('foo', undefined, null, false, 'baz')).toBe('foo baz')
  })

  it('should merge conflicting tailwind classes', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4')
  })

  it('should handle empty input', () => {
    expect(cn()).toBe('')
  })
})
