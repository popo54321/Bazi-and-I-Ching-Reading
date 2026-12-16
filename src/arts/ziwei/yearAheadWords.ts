// Zi Wei Dou Shu's words on the Year ahead page (yearahead/words.ts puts them under `ziwei`). The
// palace themes come from the art's own word set (PALACE_TEXT), so the page says what Readings says.
import type { PalaceName } from './chart.ts'
import { PALACE_TEXT } from './texts.ts'

export interface ZiweiYaWords {
  monthTitle: (name: PalaceName) => string
  monthText: (good: number, caution: number) => string
  monthTerm: (name: PalaceName) => string
  yearTitle: (name: PalaceName) => string
  yearText: (name: PalaceName) => string
  yearTerm: (name: PalaceName) => string
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export const ZIWEI_YA_EN: ZiweiYaWords = {
  monthTitle: (name) => `The month ${PALACE_TEXT[name].period}`,
  monthText: (good, caution) => `${good ? cap(plural(good, 'good day')) : 'No good days'} and ${caution ? plural(caution, 'day') : 'no days'} to take care.`,
  monthTerm: (name) => `Month palace (流月) ${name}, ${PALACE_TEXT[name].en}, by the lunar month`,
  yearTitle: (name) => `Lunar New Year: the year ${PALACE_TEXT[name].period}`,
  yearText: (name) => `This part of your life covers ${PALACE_TEXT[name].theme}.`,
  yearTerm: (name) => `Year palace (流年) ${name}, ${PALACE_TEXT[name].en}`,
}
