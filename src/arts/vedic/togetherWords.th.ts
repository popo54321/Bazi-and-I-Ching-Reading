// Hindu astrology's Read together words in Thai (see togetherWords.ts). Years stay in the Western count.
import { NAKSHATRA_TH, SIGN_TH } from 'suriyayatra'
import type { Graha } from './vedic.ts'
import type { VedicTogetherWords } from './togetherWords.ts'

const GRAHA: Record<Graha, string> = { Sun: 'อาทิตย์', Moon: 'จันทร์', Mars: 'อังคาร', Mercury: 'พุธ', Jupiter: 'พฤหัสบดี', Venus: 'ศุกร์', Saturn: 'เสาร์', Rahu: 'ราหู', Ketu: 'เกตุ' }
const MONTH_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
/** "15 ธ.ค. 2026" (Western years, as everywhere outside the Thai art). */
const date = (ms: number) => {
  const d = new Date(ms)
  return `${d.getUTCDate()} ${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}
const monthYear = (ms: number) => {
  const d = new Date(ms)
  return `${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}
const thSign = (s: number) => `ราศี${SIGN_TH[s]}`

export const VEDIC_TOGETHER_TH: VedicTogetherWords = {
  lagna: (known) => (known ? 'ลัคนา' : 'จันทรลัคนา (ใช้ดาวจันทร์เป็นภพแรก)'),
  sign: thSign,
  nak: 'ฤกษ์ของดาวจันทร์',
  nakValue: (n, s) => `ฤกษ์${NAKSHATRA_TH[n]} ใน${thSign(s)}`,
  dasha: 'ทศาตอนนี้',
  dashaValue: (maha, antar, end) => `${GRAHA[maha]}–${GRAHA[antar]} ถึง ${date(end)}`,
  sadeSati: 'สาเฑสาตี (เสาร์เจ็ดปีครึ่ง)',
  sadeSatiNow: (end) => `กำลังเกิดอยู่ ถึง ${date(end)}`,
  sadeSatiNext: (start, end) => `รอบหน้า ${monthYear(start)} ถึง ${monthYear(end)}`,
}
