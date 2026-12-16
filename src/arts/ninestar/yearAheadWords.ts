// Nine Star Ki's words on the Year ahead page (yearahead/words.ts puts them under `ninestar`).
import { PALACE_EN, type Palace } from './ninestar.ts'
import { PERIOD_PLAIN } from './plainTexts.ts'

export interface NineStarYaWords {
  monthTitle: (p: Palace) => string
  monthText: (p: Palace) => string
  monthTerm: (p: Palace) => string
  yearTitle: (p: Palace) => string
  yearText: (p: Palace) => string
  yearTerm: (p: Palace) => string
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const NINESTAR_YA_EN: NineStarYaWords = {
  monthTitle: (p) => cap(PERIOD_PLAIN[p].short),
  monthText: (p) => PERIOD_PLAIN[p].text,
  monthTerm: (p) => `Your star sits in the ${PALACE_EN[p]} square of the month’s board`,
  yearTitle: (p) => `For the year: ${PERIOD_PLAIN[p].short}`,
  yearText: (p) => PERIOD_PLAIN[p].text,
  yearTerm: (p) => `New Nine Star year from 立春: your star moves to the ${PALACE_EN[p]} square`,
}
