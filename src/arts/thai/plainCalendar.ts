// Plain words for the Thai calendar's day cells and day detail (ROADMAP 8e): one
// word for the day in each cell, and the day detail led by what to do. The
// textbook's names (กาลโยค, ดิถี, ทักษา, ฤกษ์) stay as small grey notes or under "Details".
import type { Lang } from '../../i18n/lang.ts'

export interface ThaiCalendarWords {
  art: string
  cell: { noCeremony: string; good: string; bad: string; holy: string }
  lunarShort: (phase: 'waxing' | 'waning', day: number) => string
  /** One line on the whole day, from the same score the cell colour uses. */
  sum: { noCeremony: string; good: string; bad: string; plain: string }
  goodMoon: string
  noCeremony: string
  badMoon: string
  avoidOnly: (what: string) => string
  you: { label: string; good: (text: string) => string; plain: (text: string) => string; bad: string }
  watchHelp: string
}

const EN: ThaiCalendarWords = {
  art: 'Thai astrology',
  cell: { noCeremony: 'No ceremonies', good: 'Good day', bad: 'Bad day', holy: 'Holy day' },
  lunarShort: (p, d) => `${p} ${d}`,
  sum: {
    noCeremony: 'Leave weddings, house-warmings and other ceremonies for another day.',
    good: 'A good day to start things.',
    bad: 'A poor day for new beginnings.',
    plain: 'An ordinary day.',
  },
  goodMoon: 'Lucky by the Moon’s day of the month.',
  noCeremony: 'Avoid weddings, ordinations, house-warmings and other ceremonies today.',
  badMoon: 'The textbook counts the Moon’s day as unlucky:',
  avoidOnly: (w) => `Avoid: ${w}`,
  you: {
    label: 'For you:',
    good: (t) => `a good day for ${t}.`,
    plain: (t) => `a day about ${t}.`,
    bad: 'your unluckiest weekday, so leave anything important for another day.',
  },
  watchHelp: 'Hold the pointer on a watch to see what it suits.',
}

const TH: ThaiCalendarWords = {
  art: 'โหราศาสตร์ไทย',
  cell: { noCeremony: 'งดงานมงคล', good: 'วันดี', bad: 'วันไม่ดี', holy: 'วันพระ' },
  lunarShort: (p, d) => `${p === 'waxing' ? 'ขึ้น' : 'แรม'} ${d}`,
  sum: {
    noCeremony: 'งานแต่ง ขึ้นบ้านใหม่ และงานมงคลอื่นๆ เลื่อนไปวันอื่นก่อน',
    good: 'วันดี เริ่มเรื่องใหม่ได้',
    bad: 'ไม่ควรเริ่มเรื่องใหม่',
    plain: 'วันธรรมดา',
  },
  goodMoon: 'ข้างขึ้นข้างแรมวันนี้ให้โชค',
  noCeremony: 'วันนี้งดงานแต่ง งานบวช ขึ้นบ้านใหม่ และงานมงคลอื่นๆ',
  badMoon: 'ตำราถือว่าข้างขึ้นข้างแรมวันนี้ไม่ดี:',
  avoidOnly: (w) => `ห้าม${w}`,
  you: {
    label: 'สำหรับคุณ:',
    good: (t) => `วันดีเรื่อง${t}`,
    plain: (t) => `วันนี้เป็นเรื่องของ${t}`,
    bad: 'วันที่โชคไม่ดีที่สุดของสัปดาห์สำหรับคุณ เรื่องสำคัญให้เลื่อนไปก่อน',
  },
  watchHelp: 'ชี้ค้างที่ยามเพื่อดูว่าเหมาะกับอะไร',
}

export const THAI_CAL: Record<Lang, ThaiCalendarWords> = { en: EN, th: TH }
