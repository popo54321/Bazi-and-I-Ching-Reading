// Nine Star Ki's Year ahead words in Thai (see yearAheadWords.ts).
import { TH as NINESTAR_TH } from './words.th.ts'
import type { NineStarYaWords } from './yearAheadWords.ts'

export const NINESTAR_YA_TH: NineStarYaWords = {
  monthTitle: (p) => NINESTAR_TH.periodPlain[p].short,
  monthText: (p) => NINESTAR_TH.periodPlain[p].text,
  monthTerm: (p) => `ดาวของคุณอยู่ช่อง${NINESTAR_TH.palace[p]}ในผังของเดือน`,
  yearTitle: (p) => `ทั้งปีเป็น${NINESTAR_TH.periodPlain[p].short}`,
  yearText: (p) => NINESTAR_TH.periodPlain[p].text,
  yearTerm: (p) => `ปีใหม่ของเก้าดาวเริ่มที่ 立春 ดาวของคุณย้ายไปช่อง${NINESTAR_TH.palace[p]}`,
}
