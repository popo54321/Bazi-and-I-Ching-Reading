// Zi Wei Dou Shu's Read together words in Thai (see togetherWords.ts). Palaces are named as the
// art's own Thai word set names them (words.th.ts). zwStars and tam are also used by the notes in
// systems/togetherWords.th.ts that compare Zi Wei with Bazi.
import type { PalaceName } from './chart.ts'
import type { ZiweiTogetherWords, ZwMains } from './togetherWords.ts'
import { TH as ZW } from './words.th.ts'

export const zwStars = (m: ZwMains) => (m.stars.length ? `${m.stars.join(' ')}${m.borrowed ? ' (ยืมจากตำหนักตรงข้าม)' : ''}` : 'ไม่มีดาวหลัก')
export const tam = (p: PalaceName) => ZW.palaceLabel(p)

export const ZIWEI_TOGETHER_TH: ZiweiTogetherWords = {
  noTime: 'จื่อเวยโต้วซู่ต้องใช้เวลาเกิด',
  stars: zwStars,
  life: ZW.palaceLabel('命宮'),
  lifeValue: (gz, m) => `${gz}: ${zwStars(m)}`,
  body: '身宮 ตำหนักกาย',
  palace: tam,
  bureau: '五行局 ธาตุประจำดวง',
  bureauValue: (b) => `${b.name} (ธาตุ${ZW.bureau[b.n]})`,
  decade: '大限 รอบสิบปีตอนนี้',
  decadeValue: (o) => `${tam(o.palace)}${o.start ? ` อายุ ${o.start} ถึง ${o.end}` : ' (ใช้กฎวัยเด็ก)'}: ${zwStars(o.m)}`,
  year: '流年 ปีนี้',
  yearValue: (gz, p) => `ปี ${gz} อยู่ที่${tam(p)}`,
}
