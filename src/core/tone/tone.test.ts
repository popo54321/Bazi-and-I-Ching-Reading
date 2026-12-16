import { describe, expect, it } from 'vitest'
import {
  GOOD_DAYS_IN_GROUP,
  GRADE_WORD,
  MATCH_TONE_WORD,
  ORACLE_TONE_WORD,
  TODAY_IN_GROUP,
  XLR_TONE_WORD,
  YEAR_TONE_WORD,
  dayNetGrade,
  matchNetTone,
  monthNetTone,
  slotNetRating,
  wordsIn,
} from '.'

describe('tone words', () => {
  it('has English and Thai for every tone', () => {
    for (const table of [GRADE_WORD, YEAR_TONE_WORD, MATCH_TONE_WORD, ORACLE_TONE_WORD, XLR_TONE_WORD]) {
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
    expect(wordsIn(ORACLE_TONE_WORD, 'en')).toEqual({ good: 'Leans good', mixed: 'Mixed', poor: 'Leans poor' })
    expect(wordsIn(XLR_TONE_WORD, 'th')).toEqual({ good: 'ดี', mixed: 'ช้า', poor: 'ร้าย' })
    expect(wordsIn({ a: { en: 'A' } }, 'th')).toEqual({ a: 'A' })
  })
})

describe('net of the arts against a third', () => {
  it('rates a Year ahead month against a third of the arts with a view, rounded up', () => {
    expect(monthNetTone(0, 0, 0)).toBe('neutral')
    expect(monthNetTone(1, 0, 1)).toBe('good')
    expect(monthNetTone(1, 0, 4)).toBe('mixed')
    expect(monthNetTone(2, 0, 4)).toBe('good')
    expect(monthNetTone(0, 2, 6)).toBe('hard')
  })

  it('rates a match against a third of all the arts, at least 1', () => {
    expect(matchNetTone(0, 0, 0)).toBe('mixed')
    expect(matchNetTone(3, 0, 9)).toBe('good')
    expect(matchNetTone(3, 1, 9)).toBe('mixed')
    expect(matchNetTone(1, 4, 9)).toBe('hard')
  })

  it('grades a day with no rounding, Excellent at two thirds', () => {
    expect(dayNetGrade(6, 1, 9)).toBe('Excellent')
    expect(dayNetGrade(6, 2, 9)).toBe('Good')
    expect(dayNetGrade(4, 1, 9)).toBe('Good')
    expect(dayNetGrade(3, 1, 8)).toBe('Fair')
    expect(dayNetGrade(1, 2, 8)).toBe('Avoid')
  })

  it('rates an hour by the net as a fraction of the arts with hours', () => {
    expect(slotNetRating(1, 0, 3)).toBe('good')
    expect(slotNetRating(2, 1, 4)).toBe('fair')
    expect(slotNetRating(0, 1, 3)).toBe('poor')
  })
})
