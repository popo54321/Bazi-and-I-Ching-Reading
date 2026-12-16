// Hindu astrology's Year ahead words in Thai (see yearAheadWords.ts). Years stay in the Western count.
import type { YMD } from '../../core/time/index.ts'
import type { Graha } from './vedic.ts'
import { TH as VEDIC_TH } from './words.th.ts'
import type { Strength, VedicYaWords } from './yearAheadWords.ts'

const SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
const date = (d: YMD) => `${d.day} ${SHORT[d.month - 1]} ${d.year}`
/** The Vimshottari lords as Thai astrologers name them. */
const GRAHA: Record<string, string> = {
  Sun: 'ดาวอาทิตย์', Moon: 'ดาวจันทร์', Mars: 'ดาวอังคาร', Mercury: 'ดาวพุธ', Jupiter: 'ดาวพฤหัสบดี',
  Venus: 'ดาวศุกร์', Saturn: 'ดาวเสาร์', Rahu: 'ราหู', Ketu: 'เกตุ',
}
const graha = (g: string) => GRAHA[g] ?? g
const planet = (g: string) => VEDIC_TH.planetPlain[g as Graha]
/** What a Vedic planet brings, by how strong it is in the chart. */
const brings = (g: string, s: Strength) => (s === 'strong' ? `จะได้${planet(g).strong}` : s === 'weak' ? `ระวัง${planet(g).weak}` : `เรื่องเด่นคือ${planet(g).period}`)

export const VEDIC_YA_TH: VedicYaWords = {
  monthTitle: (maha, antar) => (maha === antar ? `ช่วง${planet(maha).short}` : `ช่วง${planet(maha).short} มีเรื่อง${planet(antar).short}แทรกเข้ามา`),
  monthText: (o) => `ไปจนถึง ${date(o.until)} ${brings(o.antar, o.as)} ${planet(o.antar).tip}`,
  monthTerm: (maha, antar) => `มหาทศา${graha(maha)} ${maha === antar ? `อันตรทศาแรก (${graha(antar)})` : `อันตรทศา${graha(antar)}`} (วิมโศตรี)`,
  mahaTitle: (lord) => `ชีวิตเข้าช่วงใหม่: ${planet(lord).short}`,
  mahaText: (lord, years) => `อีก ${years} ปีข้างหน้า เรื่องเด่นคือ${planet(lord).period} ${planet(lord).tip}`,
  mahaTerm: (lord) => `มหาทศา${graha(lord)} (วิมโศตรี)`,
  antarTitle: (lord) => `ช่วงย่อยใหม่: ${planet(lord).short}`,
  antarText: (lord, months, s) => `ราว ${months} เดือนข้างหน้า ${brings(lord, s)}`,
  antarTerm: (maha, antar) => `อันตรทศา${graha(maha)}–${graha(antar)}`,
}
