// The day star (日家九星) and the 60-day count, for the daily Lo Shu board. No React.
import { A } from '../../astro/ephemeris.ts'
import { dateAtOffset, type YMD } from '../time/index.ts'
import { wrap, type Star } from './board.ts'

const jdn = (d: YMD) => Math.floor(Date.UTC(d.year, d.month - 1, d.day) / 86400000) + 2440588
/** 0 is 甲子. */
export const dayCycle = (d: YMD) => (((jdn(d) + 49) % 60) + 60) % 60

function jstJdn(date: Date) {
  const t = dateAtOffset(date.getTime(), 9)
  return jdn({ year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() })
}
function nearestJiazi(j: number) {
  const off = (((j + 49) % 60) + 60) % 60
  return off <= 30 ? j - off : j - off + 60
}
const switchCache = new Map<number, { jdn: number; yang: boolean }[]>()
function switches(year: number) {
  let s = switchCache.get(year)
  if (!s) {
    const seasons = A.Seasons(year)
    s = [
      { jdn: nearestJiazi(jstJdn(seasons.jun_solstice.date)), yang: false },
      { jdn: nearestJiazi(jstJdn(seasons.dec_solstice.date)), yang: true },
    ]
    switchCache.set(year, s)
  }
  return s
}

/** Day star (日家九星): rising from 1 after the 甲子 day nearest the winter solstice, falling from 9 after the one nearest the summer solstice. */
export function dayStar(d: YMD): Star {
  const j = jdn(d)
  const pts = [...switches(d.year - 1), ...switches(d.year), ...switches(d.year + 1)].filter((p) => p.jdn <= j)
  const p = pts.reduce((a, b) => (b.jdn > a.jdn ? b : a))
  const n = j - p.jdn
  return p.yang ? wrap(1 + n) : wrap(9 - n)
}
