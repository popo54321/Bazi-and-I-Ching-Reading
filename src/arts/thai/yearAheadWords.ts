// Thai astrology's words on the Year ahead page (yearahead/words.ts puts them under `thai`).
import type { YMD } from '../../core/time/index.ts'
import { andList as list } from '../../core/text/index.ts'
import { BODY_EN, SIGN_EN, type Body } from './thai.ts'
import { HOUSE_TEXT as THAI_HOUSE } from './texts.ts'

export type ThaiPoint = Body | 'ascendant'

/** One Thai trigger: a slow planet's sign change (or the Sun's) setting off birth points. */
export interface ThaiTrigger {
  body: Body
  sign: number
  joins: ThaiPoint[]
  faces: ThaiPoint[]
  houses: number[]
  from: YMD
  to: YMD
}

export interface ThaiYaWords {
  /** The parts of life the month's triggers touch, most often first. */
  title: (houses: number[]) => string
  /** One trigger in everyday words: when, and which parts of life. */
  trigger: (t: ThaiTrigger) => string
  /** One trigger in the art's words: which planet, in which sign, meets which birth points. */
  term: (t: ThaiTrigger) => string
  /** How the triggers of one month are run together. */
  join: (xs: string[]) => string
  joinTerms: (xs: string[]) => string
}

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const date = (d: YMD) => `${d.day} ${SHORT[d.month - 1]} ${d.year}`
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const thaiHouse = (h: number) => THAI_HOUSE[h - 1].en.toLowerCase()
const days = (t: { from: YMD; to: YMD }) => (t.from.month === t.to.month ? `${t.from.day} to ${date(t.to)}` : `${date(t.from)} to ${date(t.to)}`)

export const THAI_YA_EN: ThaiYaWords = {
  title: (houses) => `Changes around ${list(houses.slice(0, 3).map(thaiHouse))}`,
  trigger: (t) => `${cap(days(t))}: news or changes around ${list(t.houses.map(thaiHouse))}.`,
  term: (t) => {
    const point = (x: ThaiPoint) => (x === 'ascendant' ? 'rising sign' : BODY_EN[x])
    const hits = [
      { verb: 'joins (กุม)', pts: t.joins.map(point) },
      { verb: 'faces (เล็ง)', pts: t.faces.map(point) },
    ]
      .filter((g) => g.pts.length)
      .map((g) => `${g.verb} your ${list(g.pts)}`)
    return `${BODY_EN[t.body]} in ${SIGN_EN[t.sign]} ${list(hits)}`
  },
  join: (xs) => [...new Set(xs)].join(' '),
  joinTerms: (xs) => `${xs.join('. ')} (ดาวจร)`,
}
