import { describe, expect, it } from 'vitest'
import {
  GOOD_DAYS_IN_GROUP,
  GRADE_WORD,
  MATCH_TONE_WORD,
  TODAY_IN_GROUP,
  YEAR_TONE_WORD,
  wordsIn,
} from '.'

describe('tone words', () => {
  it('has English and Thai for every tone', () => {
    for (const table of [GRADE_WORD, YEAR_TONE_WORD, MATCH_TONE_WORD]) {
      for (const w of Object.values(table)) {
        expect(w.en).toBeTruthy()
        expect(w.th).toBeTruthy()
      }
    }
  })

  it('keeps the pages whose words differ apart', () => {
    expect(YEAR_TONE_WORD.hard.th).toBe('หนัก')
    expect(MATCH_TONE_WORD.hard.th).toBe('ยาก')
    expect(GOOD_DAYS_IN_GROUP.bazi.th).toBe('ปฏิทินจีนและดวงจีน')
    expect(TODAY_IN_GROUP.bazi.th).toBe('ปฏิทินและดวงจีน')
    expect(GOOD_DAYS_IN_GROUP.bazi.en).toBe(TODAY_IN_GROUP.bazi.en)
  })

  it('gives one language of a table', () => {
    expect(wordsIn(MATCH_TONE_WORD, 'en')).toEqual({ good: 'Good', mixed: 'Mixed', hard: 'Hard' })
    expect(wordsIn(YEAR_TONE_WORD, 'th')).toEqual({ good: 'ดี', mixed: 'กลาง ๆ', hard: 'หนัก', neutral: 'ไม่ให้คะแนน' })
    expect(wordsIn({ a: { en: 'A' } }, 'th')).toEqual({ a: 'A' })
  })
})
