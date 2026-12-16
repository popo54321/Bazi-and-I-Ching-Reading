// Numerology's Year ahead words in Thai (see yearAheadWords.ts).
import type { NumerologyYaWords } from './yearAheadWords.ts'
import { PERSONAL_MONTH_TH, PERSONAL_YEAR_TH } from './texts.th.ts'

export const NUMEROLOGY_YA_TH: NumerologyYaWords = {
  monthTitle: (n) => `เดือนนี้เหมาะจะ${PERSONAL_MONTH_TH[n]}`,
  monthTerm: (shown) => `เลขเดือนส่วนตัว ${shown}`,
  yearTitle: (n) => `ตั้งแต่วันนี้: ${PERSONAL_YEAR_TH[n].theme}`,
  yearText: (n) => PERSONAL_YEAR_TH[n].text,
  yearTerm: (shown) => `เลขปีส่วนตัว ${shown}`,
}
