import { describe, expect, it } from 'vitest'
import { formatNumber, MAX_DISPLAY_CHARS, roundResult } from './format'

describe('roundResult', () => {
  it('removes float artifacts', () => {
    expect(roundResult(0.1 + 0.2)).toBe(0.3)
    expect(roundResult(4.35 * 100)).toBe(435)
  })

  it('keeps 12 significant digits', () => {
    expect(roundResult(1 / 3)).toBe(0.333333333333)
    expect(roundResult(2 / 3)).toBe(0.666666666667)
  })
})

describe('formatNumber', () => {
  it('formats integers and zero', () => {
    expect(formatNumber(0)).toBe('0')
    expect(formatNumber(5)).toBe('5')
    expect(formatNumber(-3)).toBe('-3')
  })

  it('never shows negative zero', () => {
    expect(formatNumber(-0)).toBe('0')
  })

  it('rounds float artifacts', () => {
    expect(formatNumber(0.1 + 0.2)).toBe('0.3')
    expect(formatNumber(0.1 * 3)).toBe('0.3')
    expect(formatNumber(4.35 * 100)).toBe('435')
  })

  it('rounds to 12 significant digits', () => {
    expect(formatNumber(1 / 3)).toBe('0.333333333333')
    expect(formatNumber(-1 / 3)).toBe('-0.333333333333')
    expect(formatNumber(2 / 3)).toBe('0.666666666667')
  })

  it('uses plain notation while the result fits the display', () => {
    expect(formatNumber(999999999999 * 10)).toBe('9999999999990')
    expect(formatNumber(1e14)).toBe('100000000000000')
    expect(formatNumber(0.000001)).toBe('0.000001')
  })

  it('switches to exponent notation for large results', () => {
    expect(formatNumber(1e15)).toBe('1e15')
    expect(formatNumber(-1e15)).toBe('-1e15')
    expect(formatNumber(1.2345678901234568e17)).toBe('1.2345678901e17')
  })

  it('switches to exponent notation for tiny results', () => {
    expect(formatNumber(1e-7)).toBe('1e-7')
    expect(formatNumber(0.00000012345)).toBe('1.2345e-7')
  })

  it('keeps every result within the display width', () => {
    const samples = [1 / 7, -1 / 7, 1e21, -1e21, 1.5e300, -1.5e-300, 123456789.12345679]
    for (const n of samples) {
      expect(formatNumber(n).length).toBeLessThanOrEqual(MAX_DISPLAY_CHARS)
    }
  })

  it('produces exponent text that Number() parses back', () => {
    for (const n of [1e15, -1e15, 1e-7, -1.2345e-7]) {
      expect(Number(formatNumber(n))).toBe(n)
    }
  })
})
