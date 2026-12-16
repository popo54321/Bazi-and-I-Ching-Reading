// Gathers each art's lucky colours and numbers for one person, and for one day.
import { Solar } from 'lunar-typescript'
import type { ChartResult } from '../chart/engine/chart'
import { gdPerson, type GdPerson } from '../calendar/gooddays/person'
import { STEM_INFO, splitGanZhi } from '../shared/ganzhi'
import { STARS } from '../systems/ninestar/ninestar'
import { TH as NINESTAR_TH } from '../systems/ninestar/words.th'
import { vedicFromChart } from '../systems/vedic/reading'
import { chineseDayLuck, chineseLuck, nineStarLuck, numerologyLuck, thaiDayLuck, thaiPersonLuck, vedicDayLuck, vedicLuck, westernLuck, type ArtLuck, type ThaiPlanet } from './lucky'

const safe = <T,>(f: () => T): T | undefined => {
  try {
    return f()
  } catch {
    return undefined
  }
}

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

/** Today’s colours: the Thai day chart for everyone, the Hindu weekday colour, and the Chinese day against the person’s chart. */
export function dayLuck(date: { year: number; month: number; day: number }, weekday: number, person: GdPerson | null): ArtLuck[] {
  const out: ArtLuck[] = [thaiDayLuck((weekday + 1) as ThaiPlanet, person?.thaiPlanet as ThaiPlanet | undefined)]
  if (person) {
    const gz = Solar.fromYmd(date.year, date.month, date.day).getLunar().getDayInGanZhi()
    out.push(chineseDayLuck(STEM_INFO[splitGanZhi(gz).stem].element, gz, person.strength))
  }
  out.push(vedicDayLuck(weekday))
  return out
}
