// Hindu astrology's words on the Year ahead page (yearahead/words.ts puts them under `vedic`).
// The plain words come from the art's own planetPlain set, so the page says what Readings says.
import type { YMD } from '../../core/time/index.ts'
import type { Graha } from './vedic.ts'
import { VEDIC_WORDS } from './words.ts'

/** How strong a dasha lord is in the chart. */
export type Strength = 'strong' | 'mixed' | 'weak'

export interface VedicYaWords {
  monthTitle: (maha: string, antar: string) => string
  monthText: (o: { antar: string; until: YMD; as: Strength }) => string
  monthTerm: (maha: string, antar: string) => string
  mahaTitle: (lord: string) => string
  mahaText: (lord: string, years: number) => string
  mahaTerm: (lord: string) => string
  antarTitle: (lord: string) => string
  antarText: (lord: string, months: number, s: Strength) => string
  antarTerm: (maha: string, antar: string) => string
}

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const date = (d: YMD) => `${d.day} ${SHORT[d.month - 1]} ${d.year}`
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const planet = (g: string) => VEDIC_WORDS.en.planetPlain[g as Graha]
/** What a Vedic planet brings, by how strong it is in the chart. */
const brings = (g: string, s: Strength) => (s === 'strong' ? `expect ${planet(g).strong}` : s === 'weak' ? `watch for ${planet(g).weak}` : `the focus is ${planet(g).period}`)

export const VEDIC_YA_EN: VedicYaWords = {
  monthTitle: (maha, antar) => (maha === antar ? cap(planet(maha).short) : `${cap(planet(maha).short)}, with a turn of ${planet(antar).short}`),
  monthText: (o) => `Until ${date(o.until)}, ${brings(o.antar, o.as)}. ${planet(o.antar).tip}`,
  monthTerm: (maha, antar) => `${maha} mahadasha, ${maha === antar ? `opening ${antar}` : antar} antardasha (Vimshottari)`,
  mahaTitle: (lord) => `A new chapter of your life begins: ${planet(lord).short}`,
  mahaText: (lord, years) => `For the next ${years} years the focus is ${planet(lord).period}. ${planet(lord).tip}`,
  mahaTerm: (lord) => `${lord} mahadasha (Vimshottari)`,
  antarTitle: (lord) => `A new stretch inside your chapter: ${planet(lord).short}`,
  antarText: (lord, months, s) => `For about ${plural(months, 'month')}, ${brings(lord, s)}.`,
  antarTerm: (maha, antar) => `${maha}–${antar} antardasha`,
}
