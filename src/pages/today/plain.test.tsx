// Po's rule (ROADMAP 8e): nothing on Today is bare jargon. Every piece of text
// a reader sees first is in everyday words; the arts' own terms (Chinese
// characters, ทักษา, กาลกิณี, muhurta, Rahu Kalam and so on) only appear inside
// small grey notes.
import { describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { renderToString } from 'react-dom/server'
import TodayPage from './TodayPage.tsx'
import { HOUR_ADVICE, plainUse, slotWords, splitBest } from './plainToday.ts'
import { PEOPLE, inLang, savePeople } from '../../golden/fixtures.ts'
import type { Lang } from '../../i18n/lang.ts'

/** Classes that mark a small grey note, where the arts' terms may sit. */
const NOTE = /\b(today-term|luck-term|muted)\b/
const VOID = new Set(['input', 'br', 'img', 'hr', 'meta', 'link'])

/** The text a reader sees outside the small grey notes (attributes such as tooltips left out). */
function mainText(html: string): string[] {
  const out: string[] = []
  const stack: boolean[] = []
  const re = /<(\/?)([a-zA-Z0-9]+)([^>]*?)(\/?)>|([^<]+)/g
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const [, close, tag, attrs, self, text] = m
    if (text !== undefined) {
      if (!stack.some(Boolean) && text.replace(/<!-- -->/g, '').trim()) out.push(text.trim())
      continue
    }
    if (close) stack.pop()
    else if (!self && !VOID.has(tag.toLowerCase())) stack.push(NOTE.test(/class="([^"]*)"/.exec(attrs)?.[1] ?? ''))
  }
  return out
}

const SCRIPT = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Devanagari}]/u
const TERMS = ['ทักษา', 'กาลกิณี', 'muhurta', 'มุหูรตะ', 'Rahu Kalam', 'ราหูกาล', 'nakshatra', 'นักษัตร', 'tithi', 'ดิถี', 'Yellow Path', 'Black Path', 'ทางเหลือง', 'ทางดำ', 'personal day', 'เลขวันส่วนตัว', 'lagna', 'ลัคนา', 'day pillar', 'Day Master', 'ยามอัฐกาล', 'choghadiya', 'โจฆฑิยะ']
const PLANET_HOUR = /hour of (the )?(Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn)/i

function bareTerms(lang: Lang): string[] {
  const html = inLang(lang, () => renderToString(<TodayPage />))
  expect(html).not.toMatch(/undefined|NaN/)
  return mainText(html).filter((t) => SCRIPT.test(t) || TERMS.some((w) => t.toLowerCase().includes(w.toLowerCase())) || PLANET_HOUR.test(t))
}

describe('Today in plain words', () => {
  for (const [label, people] of [
    ['Po', PEOPLE],
    ['London 1987', [PEOPLE[1]]],
    ['Tokyo 2000, no birth time', [PEOPLE[2]]],
    ['nobody saved', []],
  ] as const) {
    it(`shows no bare term for ${label}, in Thai and English`, () => {
      savePeople([...people])
      expect(bareTerms('th')).toEqual([])
      expect(bareTerms('en')).toEqual([])
    })
  }

  it('leads each hour with what it is good for', () => {
    expect(slotWords({ from: 0, to: 60, rating: 'good', label: '戊午 Horse hour', use: { en: 'Good for starting', th: 'เหมาะกับการเริ่ม' } })).toEqual({ lead: 'Good for starting', term: '戊午 Horse hour' })
    expect(slotWords({ from: 0, to: 60, rating: 'poor', label: 'Rahu Kalam' })).toEqual({ lead: HOUR_ADVICE.poor.en, term: 'Rahu Kalam' })
    expect(slotWords({ from: 0, to: 60, rating: 'good', label: '5 of 8 arts good' }, true)).toEqual({ lead: '5 of 8 arts good' })
  })

  it('splits a best time into the clock and the art’s reasons', () => {
    expect(splitBest('19:00–21:00 (壬戌 hour: Yellow Path hour (金匮))')).toEqual({ times: '19:00–21:00', detail: '壬戌 hour: Yellow Path hour (金匮)' })
    expect(splitBest('07:00–09:00 (a); 11:00–13:00 (b)')).toEqual({ times: '07:00–09:00, 11:00–13:00', detail: 'a · b' })
    expect(splitBest('10:48–12:12, clear of Rahu Kalam 15:02–16:27')).toEqual({ times: '10:48–12:12', detail: 'clear of Rahu Kalam 15:02–16:27' })
    expect(splitBest('10:48–12:12 พ้นราหูกาล 15:02–16:27')).toEqual({ times: '10:48–12:12', detail: 'พ้นราหูกาล 15:02–16:27' })
    expect(splitBest('ได้ทั้งวัน (大安 ดีตลอดวัน)')).toEqual({ times: 'ได้ทั้งวัน', detail: '大安 ดีตลอดวัน' })
  })
})

describe('hour words from the Good days list', () => {
  it('moves the art’s terms into the note', () => {
    expect(plainUse('ยามนี้นำอุปสรรคและความล่าช้า (化忌) มาที่เรื่องนี้ อย่าเริ่มตอนนี้')).toEqual({ text: 'ยามนี้นำอุปสรรคและความล่าช้า มาที่เรื่องนี้ อย่าเริ่มตอนนี้', terms: ['化忌'] })
    expect(plainUse('ดาวเจ้ายามเป็นกาลกิณีของวันเกิดคุณ เลี่ยงเรื่องสำคัญทุกอย่าง')).toEqual({ text: 'ดาวเจ้ายามเป็นดาวอับของวันเกิดคุณ เลี่ยงเรื่องสำคัญทุกอย่าง', terms: ['กาลกิณี'] })
    expect(plainUse('This planet is your กาลกิณี, the unlucky one for your birth day: avoid anything important.').text).toBe('This planet is the unlucky one for your birth day: avoid anything important.')
    expect(plainUse('A lucky hour (morning).')).toEqual({ text: 'A lucky hour (morning).', terms: [] })
  })
})
