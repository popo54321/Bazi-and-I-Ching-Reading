import { describe, expect, it } from 'vitest'
import { andList, dashList, safe, safeOr, tFor } from '.'

describe('andList', () => {
  it('joins with commas and a final "and"', () => {
    expect(andList([])).toBe('')
    expect(andList(['a'])).toBe('a')
    expect(andList(['a', 'b'])).toBe('a and b')
    expect(andList(['a', 'b', 'c'])).toBe('a, b and c')
  })
})

describe('dashList', () => {
  it('drops empty items and gives a dash when none is left', () => {
    expect(dashList([])).toBe('-')
    expect(dashList([null, undefined, false, ''])).toBe('-')
    expect(dashList(['a', null, 'b'])).toBe('a, b')
    expect(dashList(['a', 'b'], '; ')).toBe('a; b')
  })
})

describe('safe and safeOr', () => {
  const boom = (): number => {
    throw new Error('boom')
  }
  it('passes the result through', () => {
    expect(safe(() => 1)).toBe(1)
    expect(safeOr(() => 1, null)).toBe(1)
  })
  it('gives undefined, null or the fallback when the call throws', () => {
    expect(safe(boom)).toBeUndefined()
    expect(safeOr(boom, null)).toBeNull()
    expect(safeOr(boom, [])).toEqual([])
  })
})

describe('tFor', () => {
  it('picks the language and falls back to English when Thai is empty', () => {
    expect(tFor('en')('Hello', 'สวัสดี')).toBe('Hello')
    expect(tFor('th')('Hello', 'สวัสดี')).toBe('สวัสดี')
    expect(tFor('th')('Hello', '')).toBe('Hello')
  })
})
