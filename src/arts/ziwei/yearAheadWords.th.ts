// Zi Wei Dou Shu's Year ahead words in Thai (see yearAheadWords.ts). Palaces are ตำหนัก, as in the
// Zi Wei word set (texts.th.ts).
import { PALACE_TH } from './texts.th.ts'
import type { ZiweiYaWords } from './yearAheadWords.ts'

export const ZIWEI_YA_TH: ZiweiYaWords = {
  monthTitle: (name) => `เดือนนี้${PALACE_TH[name].period}`,
  monthText: (good, caution) => `${good ? `มีวันดี ${good} วัน` : 'ไม่มีวันดี'} ${caution ? `และมีวันที่ต้องระวัง ${caution} วัน` : 'และไม่มีวันที่ต้องระวัง'}`,
  monthTerm: (name) => `ตำหนักประจำเดือน (流月) ${name} ตำหนัก${PALACE_TH[name].en} นับตามเดือนจันทรคติ`,
  yearTitle: (name) => `ตรุษจีน: ปีนี้${PALACE_TH[name].period}`,
  yearText: (name) => `ด้านนี้ของชีวิตคือ${PALACE_TH[name].theme}`,
  yearTerm: (name) => `ตำหนักประจำปี (流年) ${name} ตำหนัก${PALACE_TH[name].en}`,
}
