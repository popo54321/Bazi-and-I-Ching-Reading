// Gathers each art's lucky colours and numbers for one person, and for one day.
import { Solar } from 'lunar-typescript'
import type { ChartResult } from '../chart/engine/chart'
import { gdPerson, type GdPerson } from '../calendar/gooddays/person'
import { STEM_INFO, splitGanZhi } from '../shared/ganzhi'
import { STARS } from '../systems/ninestar/ninestar'
import { TH as NINESTAR_TH } from '../systems/ninestar/words.th'
import { vedicFromChart } from '../systems/vedic/reading'
import { chineseDayLuck, chineseLuck, nineStarLuck, numerologyDayLuck, numerologyLuck, thaiDayLuck, thaiPersonDayLuck, thaiPersonLuck, vedicDayLuck, vedicLuck, vedicPersonDayLuck, westernLuck, type ArtLuck, type ThaiPlanet } from './lucky'
import { personalDay } from '../systems/numerology/numerology'
import { safe } from '../core/text'

export function personLuck(chart: ChartResult): ArtLuck[] {
  const p = gdPerson(chart)
  const out: ArtLuck[] = []
  if (p.thaiPlanet) out.push(thaiPersonLuck(p.thaiPlanet as ThaiPlanet))
  const dm = p.pillars.find((x) => x.key === 'day')!.stem
  const g = chart.input.gender === 'female' ? 'female' : 'male'
  out.push(chineseLuck(STEM_INFO[dm].element, p.strength, g))
  const v = safe(() => vedicFromChart(chart))
  if (v) out.push(vedicLuck(v.lagnaKnown ? v.lagna.sign : v.grahas[1].sign, v.lagnaKnown))
  if (p.western) out.push(westernLuck(p.western.planets[0].signIndex, p.western.asc ? p.western.asc.signIndex : null))
  if (p.nineStar) {
    const s = STARS[p.nineStar.honmei]
    out.push(nineStarLuck(p.nineStar.honmei, { en: `${s.ja} (${s.en})`, th: `${s.ja} (${NINESTAR_TH.starEn[p.nineStar.honmei]})` }))
  }
  if (p.numerology) out.push(numerologyLuck(p.numerology.lifePath.value, p.numerology.birthday.value))
  return out
}

const vedicCache = new WeakMap<ChartResult, { firstSign: number; lagnaKnown: boolean } | null>()
function vedicStart(chart: ChartResult) {
  if (!vedicCache.has(chart)) {
    const v = safe(() => vedicFromChart(chart))
    vedicCache.set(chart, v ? { firstSign: v.lagnaKnown ? v.lagna.sign : v.grahas[1].sign, lagnaKnown: v.lagnaKnown } : null)
  }
  return vedicCache.get(chart)!
}

/**
 * Today’s colours. With a person, every art is counted for them: their own ทักษา against today’s
 * planet, today’s Chinese element against their chart, today’s Hindu planet against their houses,
 * and their personal day number. With no one chosen, the general colours of the day are shown.
 */
export function dayLuck(date: { year: number; month: number; day: number }, weekday: number, person: GdPerson | null): ArtLuck[] {
  if (!person) return [thaiDayLuck((weekday + 1) as ThaiPlanet), vedicDayLuck(weekday)]
  const out: ArtLuck[] = []
  out.push(person.thaiPlanet ? thaiPersonDayLuck((weekday + 1) as ThaiPlanet, person.thaiPlanet as ThaiPlanet) : thaiDayLuck((weekday + 1) as ThaiPlanet))
  const gz = Solar.fromYmd(date.year, date.month, date.day).getLunar().getDayInGanZhi()
  out.push(chineseDayLuck(STEM_INFO[splitGanZhi(gz).stem].element, gz, person.strength))
  const v = vedicStart(person.chart)
  out.push(v ? vedicPersonDayLuck(weekday, v.firstSign, v.lagnaKnown) : vedicDayLuck(weekday))
  out.push(numerologyDayLuck(personalDay(person.birth, date.year, date.month, date.day).value))
  return out
}
