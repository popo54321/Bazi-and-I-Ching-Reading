// The "good or bad" vocabularies and the words each page shows for them, in
// English and Thai. Pages whose words differ keep their own table here, so no
// page's wording changes (docs/architecture.md, PR 6).
import type { Lang, Tr } from '../../i18n/lang.ts'

/** A day's grade on Good days and Today. */
export type Grade = 'Excellent' | 'Good' | 'Fair' | 'Avoid'
/** A stretch of the day on Good days and Today. */
export type SlotRating = 'good' | 'fair' | 'poor'
/** A month on Year ahead; neutral when no art gives a view. */
export type Tone = 'good' | 'mixed' | 'hard' | 'neutral'
/** One art's verdict, and the overall one, on Compatibility. */
export type MatchTone = 'good' | 'mixed' | 'hard'
/** The leaning of a fortune cast: Plum blossom, 六爻, 小六壬 and 大六壬. */
export type OracleTone = 'good' | 'mixed' | 'poor'
/** The colour of a reading section and of a year's pillar. */
export type ReadingTone = 'favourable' | 'mixed' | 'challenging'
/** What the Flying Stars almanac says about an activity on a day. */
export type AlmanacVerdict = 'good' | 'neutral' | 'bad'

/** Grade words, the same on Today and Good days. */
export const GRADE_WORD: Record<Grade, Tr> = {
  Excellent: { en: 'Excellent', th: 'ดีมาก' },
  Good: { en: 'Good', th: 'ดี' },
  Fair: { en: 'Fair', th: 'พอใช้' },
  Avoid: { en: 'Avoid', th: 'ควรเลี่ยง' },
}

/** Year ahead's month words. Its Thai for hard (หนัก) differs from Compatibility's (ยาก). */
export const YEAR_TONE_WORD: Record<Tone, Tr> = {
  good: { en: 'Good', th: 'ดี' },
  mixed: { en: 'Mixed', th: 'กลาง ๆ' },
  hard: { en: 'Hard', th: 'หนัก' },
  neutral: { en: 'Not rated', th: 'ไม่ให้คะแนน' },
}

/** Compatibility's words; the copied text uses the English in lower case. */
export const MATCH_TONE_WORD: Record<MatchTone, Tr> = {
  good: { en: 'Good', th: 'ดี' },
  mixed: { en: 'Mixed', th: 'กลาง ๆ' },
  hard: { en: 'Hard', th: 'ยาก' },
}

/** The overall leaning of a 六爻 or 大六壬 cast. */
export const ORACLE_TONE_WORD: Record<OracleTone, Tr> = {
  good: { en: 'Leans good', th: 'ค่อนข้างดี' },
  mixed: { en: 'Mixed', th: 'ก้ำกึ่ง' },
  poor: { en: 'Leans poor', th: 'ค่อนข้างร้าย' },
}

/** The answer of a 小六壬 count: the palaces are good, slow or poor. */
export const XLR_TONE_WORD: Record<OracleTone, Tr> = {
  good: { en: 'Good', th: 'ดี' },
  mixed: { en: 'Slow', th: 'ช้า' },
  poor: { en: 'Poor', th: 'ร้าย' },
}

/**
 * How the Chinese row is named where the arts are grouped. Good days and Today
 * word the Thai differently, so the two stay apart.
 */
export const GOOD_DAYS_IN_GROUP = { bazi: { en: 'Almanac and Bazi', th: 'ปฏิทินจีนและดวงจีน' } } as const satisfies Record<string, Tr>
export const TODAY_IN_GROUP = { bazi: { en: 'Almanac and Bazi', th: 'ปฏิทินและดวงจีน' } } as const satisfies Record<string, Tr>

/** One language of a word table, for the word sets that hold plain strings. Thai falls back to English, as `tr` does. */
export function wordsIn<K extends string>(table: Record<K, Tr>, lang: Lang): Record<K, string> {
  return Object.fromEntries(Object.entries<Tr>(table).map(([k, t]) => [k, lang === 'th' && t.th ? t.th : t.en])) as Record<K, string>
}
