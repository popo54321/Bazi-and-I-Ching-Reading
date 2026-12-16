// Plain words for the Today page (ROADMAP 8e): what the day and the hour mean
// for the person and what to do, in everyday English and Thai. The arts' own
// terms stay as small grey notes beside these words.
import type { Grade, SlotRating, TimeSlot } from '../../calendar/gooddays/types.ts'
import { tr, type Tr } from '../../i18n/lang.ts'

/**
 * Words for "today" in the day lines. `today` is false when the Calendar tab
 * reads another day: Thai then says วันนั้น ("that day") in place of วันนี้.
 */
const dayWord = (today: boolean) => (today ? { en: 'today', th: 'วันนี้' } : { en: 'on that day', th: 'วันนั้น' })

/** The day as a whole, for the chosen purpose: what it means and what to do. */
export function dayAdvice(grade: Grade, purpose: Tr, today = true): Tr {
  const en = purpose.en
  const th = purpose.th ?? purpose.en
  const w = dayWord(today)
  switch (grade) {
    case 'Excellent':
      return { en: `A very good day for “${en}”. If you have something important to do, do it ${w.en}.`, th: `${w.th}ดีมากสำหรับ “${th}” ถ้ามีเรื่องสำคัญ ทำ${w.th}ได้เลย` }
    case 'Good':
      return { en: `A good day for “${en}”. Go ahead, and use one of the good times below if you can.`, th: `${w.th}ดีสำหรับ “${th}” ทำได้ ถ้าเลือกเวลาได้ ให้ใช้ช่วงดีด้านล่าง` }
    case 'Fair':
      return {
        en: `An ordinary day for “${en}”. Everyday things are fine. For a big step, use a good time below or find a better day on the Good days tab.`,
        th: `${w.th}กลาง ๆ สำหรับ “${th}” เรื่องทั่วไปทำได้ ถ้าเป็นเรื่องใหญ่ ให้ใช้ช่วงดีด้านล่าง หรือหาวันที่ดีกว่าในแท็บวันดี`,
      }
    case 'Avoid':
      return {
        en: `Not a good day for “${en}”. Put it off if you can, or find a better day on the Good days tab.`,
        th: `${w.th}ไม่เหมาะกับ “${th}” ถ้าเลื่อนได้ควรเลื่อน หรือหาวันที่ดีกว่าในแท็บวันดี`,
      }
  }
}

/** One art's view of the day, in a line. */
export function artDayLine(grade: Grade, purpose: Tr, today = true): Tr {
  const en = purpose.en
  const th = purpose.th ?? purpose.en
  const w = dayWord(today).th
  switch (grade) {
    case 'Excellent':
      return { en: `A very good day for “${en}”.`, th: `${w}ดีมากสำหรับ “${th}”` }
    case 'Good':
      return { en: `A good day for “${en}”.`, th: `${w}ดีสำหรับ “${th}”` }
    case 'Fair':
      return { en: `An ordinary day for “${en}”: fine for everyday things.`, th: `${w}กลาง ๆ สำหรับ “${th}” เรื่องทั่วไปทำได้` }
    case 'Avoid':
      return { en: `Not a day for “${en}”. Put it off if you can.`, th: `${w}ไม่เหมาะกับ “${th}” ถ้าเลื่อนได้ควรเลื่อน` }
  }
}

/** What to do in an hour of each rating, when the art gives no words of its own. */
export const HOUR_ADVICE: Record<SlotRating, Tr> = {
  good: { en: 'A good time to get on with it.', th: 'ช่วงนี้เหมาะจะลงมือ' },
  fair: { en: 'Fine for everyday things.', th: 'ทำเรื่องทั่วไปได้' },
  poor: { en: 'Better to wait before anything important.', th: 'เรื่องสำคัญรอไว้ก่อนดีกว่า' },
}

/**
 * An art's best time split into the clock times, which lead, and the art's
 * reasons, which become a small note. "19:00–21:00 (壬戌 hour: Yellow Path
 * hour (金匮))" gives "19:00–21:00" and "壬戌 hour: Yellow Path hour (金匮)".
 * Several best times are joined by "; " (English) or " · " (Thai).
 */
export function splitBest(best: string): { times: string; detail: string } {
  const parts = best.split(/; | · /)
  const times: string[] = []
  const detail: string[] = []
  for (const p of parts) {
    const m = /^(\d\d:\d\d–\d\d:\d\d)(.*)$/.exec(p)
    if (m) {
      times.push(m[1])
      const rest = m[2].replace(/^,?\s*/, '').replace(/^\((.*)\)$/, '$1').trim()
      if (rest) detail.push(rest)
      continue
    }
    const open = p.indexOf(' (')
    if (open > 0 && p.endsWith(')')) {
      times.push(p.slice(0, open))
      detail.push(p.slice(open + 2, -1))
    } else times.push(p)
  }
  return { times: times.join(', '), detail: detail.join(' · ') }
}

/**
 * The plain words for a slot and the art's term beside them. A slot with its
 * own "good for" words leads with them and keeps its label as the term; the
 * combined bar's labels ("5 of 8 arts good, 1 poor") are already plain.
 */
export function slotWords(s: TimeSlot, plainLabel = false): { lead: string; term?: string } {
  if (plainLabel) return { lead: s.label }
  if (s.use) {
    const u = plainUse(tr(s.use))
    return { lead: u.text, term: [s.label, ...u.terms].filter(Boolean).join(' · ') || undefined }
  }
  return { lead: tr(HOUR_ADVICE[s.rating]), term: s.label || undefined }
}

/** Characters of the scripts the arts' own terms are written in (Chinese, Japanese, Korean, Devanagari). */
const TERM_SCRIPT = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Devanagari}]/u

/**
 * An hour's "good for" words with any art term taken out to the note: a
 * bracketed term such as "(化忌)" moves out, and กาลกิณี becomes "unlucky"
 * (ดาวอับ in Thai), with the word itself kept for the note. The words come
 * from the Good days hour list, which this page shares and leaves as it is.
 */
export function plainUse(text: string): { text: string; terms: string[] } {
  const terms: string[] = []
  let out = text.replace(/\s*\(([^()]*)\)/g, (all, inner: string) => {
    if (!TERM_SCRIPT.test(inner)) return all
    terms.push(inner)
    return ''
  })
  if (out.includes('กาลกิณี')) {
    terms.push('กาลกิณี')
    out = out.replace(/your กาลกิณี, /g, '').replace(/กาลกิณี/g, 'ดาวอับ')
  }
  return { text: out, terms }
}
