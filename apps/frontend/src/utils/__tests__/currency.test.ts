import { describe, expect, it } from 'vitest'

import { formatCurrency } from '../currency'

describe('formatCurrency', () => {
  it('should format a number with dollar sign', () => {
    expect(formatCurrency(100)).toBe('$100')
  })

  it('should format a large number with commas', () => {
    expect(formatCurrency(1000)).toBe('$1,000')
    expect(formatCurrency(1000000)).toBe('$1,000,000')
  })

  it('should handle zero', () => {
    expect(formatCurrency(0)).toBe('$0')
  })

  it('should handle string input', () => {
    expect(formatCurrency('500')).toBe('$500')
    expect(formatCurrency('1234')).toBe('$1,234')
  })

  it('should remove decimal places', () => {
    expect(formatCurrency(99.99)).toBe('$100')
    expect(formatCurrency(99.1)).toBe('$99')
  })

  it('should handle negative numbers', () => {
    expect(formatCurrency(-500)).toBe('$-500')
  })

  it('should format large string numbers with commas', () => {
    expect(formatCurrency('50000')).toBe('$50,000')
  })
})
