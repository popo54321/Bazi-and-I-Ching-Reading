// Bazi's Read together words in Thai (see togetherWords.ts). The element names and verdicts are
// also used by the notes in systems/togetherWords.th.ts that compare Bazi with other arts.
import type { Element } from '../../core/ganzhi/index.ts'
import { thaiList as list } from '../../i18n/thai.ts'
import type { Verdict } from './flow.ts'
import type { StrengthLabel } from './strength.ts'
import type { BaziTogetherWords } from './togetherWords.ts'

/** The five elements in Thai. */
export const E: Record<Element, string> = { Wood: 'ไม้', Fire: 'ไฟ', Earth: 'ดิน', Metal: 'ทอง', Water: 'น้ำ' }
/** Elements in a Thai list: "ไม้ และน้ำ". */
export const els = (xs: Element[]) => list(xs.map((e) => E[e]))
const STRENGTH: Record<StrengthLabel, string> = { 'Very strong': 'แข็งมาก', Strong: 'แข็ง', Balanced: 'สมดุล', Weak: 'อ่อน', 'Very weak': 'อ่อนมาก' }
/** A Bazi verdict in Thai. */
export const VERDICT: Record<Verdict, string> = { favourable: 'เป็นคุณ', mixed: 'กลางๆ', challenging: 'ท้าทาย' }

export const BAZI_TOGETHER_TH: BaziTogetherWords = {
  dm: 'ธาตุประจำตัว 日主',
  dmValue: (stem, polarity, el) => `${stem} ${E[el]}${polarity === 'Yang' ? 'หยาง' : 'หยิน'}`,
  strength: 'กำลังของดวง 旺衰',
  strengthValue: (label, percent) => `${STRENGTH[label]} (แรงหนุน ${Math.round(percent)}%)`,
  useful: 'ธาตุที่เป็นคุณ 喜用',
  unhelpful: 'ธาตุที่ควรเลี่ยง 忌',
  elements: els,
  luck: 'วัยจรตอนนี้ 大運',
  luckValue: (o) => `${o.gz} ปี ${o.start} ถึง ${o.end}: ${VERDICT[o.verdict]}`,
}
