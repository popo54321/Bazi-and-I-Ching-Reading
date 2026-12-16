// The Good days screen words (ROADMAP 8e, Po's rule: nothing is just jargon). Every reason,
// warning, best time, hour label and hour note the page shows must start with everyday words;
// the art's own terms may only follow as the small grey note after the TERM mark.
import { describe, expect, it } from 'vitest'
import { findDays, type DayResult } from './finder.ts'
import { splitTerm, TERM } from './term.ts'
import { ART_ORDER } from './types.ts'
import { PURPOSES, purposeById } from '../purposes.ts'
import { BANGKOK } from '../../core/time/index.ts'
import { gdOf, PEOPLE } from '../../golden/fixtures.ts'
import type { Lang } from '../../i18n/lang.ts'

/** Scripts of the arts' own terms: Chinese, Japanese kana, Korean and Devanagari (by code point, so no combining marks sit in a regex). */
const ART_RANGES: [number, number][] = [[0x3040, 0x30ff], [0x3400, 0x9fff], [0xac00, 0xd7af], [0x0900, 0x097f]]
const inRanges = (s: string, ranges: [number, number][]) => [...s].some((c) => ranges.some(([a, b]) => c.codePointAt(0)! >= a && c.codePointAt(0)! <= b))
const artScript = (s: string) => inRanges(s, ART_RANGES)
const thaiScript = (s: string) => inRanges(s, [[0x0e00, 0x0e7f]])
const BANNED: Record<Lang, RegExp> = {
  en: new RegExp(
    `\\b(${[
      'nakshatra', 'tithi', 'choghadiya', 'muhurta', 'karana', 'yoga', 'rahu', 'yamaganda', 'gulika', 'vishti', 'bhadra', 'abhijit', 'panchaka', 'panchang',
      'kharmas', 'chaturmas', 'adhika', 'tara bala', 'chandra bala', 'chandrashtama', 'amavasya', 'purnima', 'ekadashi', 'sankranti', 'rikta', 'retrograde',
      'void of course', 'exalted', 'detriment', 'malefic', 'benefic', 'transiting', 'natal', 'sextile', 'trine', 'conjunct', 'officer', 'palace', 'branch',
      'stem', 'mansion', 'yellow path', 'black path', 'ming gua', 'personal day', 'universal day', 'life path', 'rokuyo', 'ten gods', 'nine star ki',
      'flying star', 'period 9', 'pillar', 'kua',
    ].join('|')})\\b`,
    'i',
  ),
  th: new RegExp(
    [
      'ทักษา', 'กาลกิณี', 'ฤกษ์', 'ดิถี', 'อัฐกาล', '(?<!ปี)นักษัตร', 'ตำหนัก', 'ก้านฟ้า', 'กิ่งดิน', 'กิ่งวัน', 'กิ่งปี', 'เทพประจำ', 'ทางเหลือง', 'ทางดำ', 'โยค', 'กรณะ',
      'ปักษ์', 'อัสตะ', 'ปัญจกะ', 'ขรมาส', 'จาตุรมาส', 'ตาราพละ', 'จันทรพละ', 'ราหูกาล', 'มุหูรตะ', 'โจฆฑิยะ', 'ว่างราศี', 'พักร์', 'อุจจ์', 'บาปเคราะห์',
      'ศุภเคราะห์', 'สิบเทพ', 'เลขกัว', 'มาสเตอร์', 'วันส่วนตัว', 'วันสากล', 'ชง', 'อุบาทว์', 'โลกาวินาศ', 'ธงชัย', 'อธิบดี', 'จรราศี', 'สถิรราศี', 'ปาจื้อ',
    ].join('|'),
  ),
}

/** Every piece of text the Good days page shows for one day, with where it came from. */
function shown(d: DayResult): [string, string][] {
  const out: [string, string][] = []
  for (const a of d.arts) {
    const at = `${d.iso} ${a.art}`
    for (const r of a.reasons) out.push([`${at} reason`, r])
    for (const w of a.warnings) out.push([`${at} warning`, w])
    if (a.best) out.push([`${at} best`, a.best])
    if (a.slotsNote) out.push([`${at} slots note`, a.slotsNote])
    for (const s of a.slots ?? []) {
      out.push([`${at} hour label`, s.label])
      if (s.note) out.push([`${at} hour note`, s.note])
    }
  }
  return out
}

function problems(days: DayResult[], lang: Lang): string[] {
  const bad: string[] = []
  for (const d of days)
    for (const [where, s] of shown(d)) {
      const { text, term } = splitTerm(s)
      const why = [
        s.split(TERM).length > 2 && 'more than one term mark',
        !text.trim() && 'no plain words',
        artScript(text) && 'art script in the words',
        lang === 'en' && thaiScript(text) && 'Thai in the English words',
        BANNED[lang].test(text) && `bare term "${text.match(BANNED[lang])![0]}"`,
        term !== undefined && !term.trim() && 'empty term',
        /undefined|NaN/.test(s) && 'undefined or NaN',
      ].filter(Boolean)
      if (why.length) bad.push(`${where}: ${why.join(', ')}: ${s.replace(TERM, ' ⟨')}`)
    }
  return [...new Set(bad)]
}

const from = { year: 2027, month: 1, day: 1 }
const run = (lang: Lang, purposeId: string, days: number, person: number | null, start = from, daytimeOnly = true) =>
  findDays(ART_ORDER, { purpose: purposeById(purposeId)!, from: start, days, person: person === null ? null : gdOf(PEOPLE[person]), place: BANGKOK, daytimeOnly, lang, plain: true })

describe('Good days screen words are plain, with terms only as notes', () => {
  for (const lang of ['th', 'en'] as const) {
    it(`${lang}: the main purposes over six weeks, for three people and none`, () => {
      const bad: string[] = []
      ;['any', 'wedding', 'move', 'funeral', 'travel', 'haircut', 'loan', 'repay', 'prayer', 'medical', 'bed', 'demolition'].forEach((pid, i) => {
        bad.push(...problems(run(lang, pid, 42, i % 4 === 3 ? null : i % 3, { year: 2027, month: 1 + (i % 12), day: 1 }, i % 2 === 0), lang))
      })
      expect(bad).toEqual([])
    }, 120_000)

    it(`${lang}: every purpose on two days`, () => {
      const bad: string[] = []
      PURPOSES.forEach((p, i) => bad.push(...problems(run(lang, p.id, 2, i % 3, { year: 2027, month: 1 + (i % 12), day: 1 + (i % 27) }), lang)))
      expect(bad).toEqual([])
    }, 120_000)
  }

  it('the words for calendar files, Export and Today carry no term mark', () => {
    for (const lang of ['en', 'th'] as const) {
      const days = findDays(ART_ORDER, { purpose: purposeById('wedding')!, from, days: 10, person: gdOf(PEOPLE[0]), place: BANGKOK, lang })
      expect(shown(days[0]).length).toBeGreaterThan(0)
      for (const d of days) for (const [where, s] of shown(d)) expect(s, where).not.toContain(TERM)
    }
  })

  it('plain words keep the same dates, scores and grades', () => {
    const a = run('th', 'move', 31, 0)
    const b = findDays(ART_ORDER, { purpose: purposeById('move')!, from, days: 31, person: gdOf(PEOPLE[0]), place: BANGKOK, lang: 'th' })
    const key = (ds: DayResult[]) => ds.map((d) => [d.iso, d.grade, d.score, ...d.arts.map((x) => `${x.art}:${x.grade}:${x.score}:${(x.slots ?? []).map((s) => `${s.from}-${s.to}${s.rating}`).join(',')}`)].join(' '))
    expect(key(a)).toEqual(key(b))
  })
})
