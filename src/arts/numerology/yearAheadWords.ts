// Numerology's words on the Year ahead page (yearahead/words.ts puts them under `numerology`).
import { PERSONAL_MONTH, PERSONAL_YEAR } from './texts.ts'

export interface NumerologyYaWords {
  monthTitle: (n: number) => string
  monthTerm: (shown: number) => string
  yearTitle: (n: number) => string
  yearText: (n: number) => string
  yearTerm: (shown: number) => string
}

export const NUMEROLOGY_YA_EN: NumerologyYaWords = {
  monthTitle: (n) => `A month to ${PERSONAL_MONTH[n]}`,
  monthTerm: (shown) => `Personal Month ${shown}`,
  yearTitle: (n) => `From today: ${PERSONAL_YEAR[n].theme.toLowerCase()}`,
  yearText: (n) => PERSONAL_YEAR[n].text,
  yearTerm: (shown) => `Personal Year ${shown}`,
}
