// Korean Saju's Read together words in Thai (see togetherWords.ts). The verdicts are named as the
// art's own Thai word set names them (words.th.ts).
import type { SajuTogetherWords } from './togetherWords.ts'
import { elKo } from './korean.ts'
import { TH as SJ } from './words.th.ts'

export const SAJU_TOGETHER_TH: SajuTogetherWords = {
  day: '일주 เสาวัน',
  strength: '신강/신약 กำลังของดวง',
  useful: '용신 ธาตุที่เป็นคุณ',
  usefulValue: (o) => `${elKo(o.yongsin)} ได้จาก ${o.method}, 희신 ${elKo(o.huisin)}, 기신 ${elKo(o.gisin)}`,
  luck: '대운 วัยจรตอนนี้',
  luckValue: (o) => `${o.gz} ปี ${o.start} ถึง ${o.end}: ${SJ.verdictKo[o.verdict]}`,
  samjae: '삼재 สามภัย',
  samjaeValue: (a, b) => `ปี ${a} ถึง ${b}`,
}
