import { describe, expect, it } from 'vitest'
import { thaiList } from './thai.ts'

describe('thaiList', () => {
  it('joins single words with spaces and dates with commas', () => {
    expect(thaiList(['เหนือ'])).toBe('เหนือ')
    expect(thaiList(['เหนือ', 'ใต้', 'ตะวันออก'])).toBe('เหนือ ใต้ และตะวันออก')
    expect(thaiList(['7 ธันวาคม 2026', '4 กุมภาพันธ์ 2027'])).toBe('7 ธันวาคม 2026 และ 4 กุมภาพันธ์ 2027')
    expect(thaiList(['一白水星', '二黒土星'])).toBe('一白水星 และ 二黒土星')
  })
})
