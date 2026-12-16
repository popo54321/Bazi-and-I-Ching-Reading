// Each art's lucky colours and numbers, for a person and for a day, as the registry
// holds them (arts/registry.ts). forPerson.ts gathers them in the registry's order.
import { Solar } from 'lunar-typescript'
import type { ChartResult } from '../chart/engine/chart'
import type { GdPerson } from '../calendar/gooddays/person'
import { STEM_INFO, splitGanZhi } from '../core/ganzhi'
import type { YMD } from '../core/time'
import { STARS } from '../systems/ninestar/ninestar'
import { TH as NINESTAR_TH } from '../systems/ninestar/words.th'
import { vedicFromChart } from '../systems/vedic/reading'
import { chineseDayLuck, chineseLuck, nineStarLuck, numerologyDayLuck, numerologyLuck, thaiDayLuck, thaiPersonDayLuck, thaiPersonLuck, vedicDayLuck, vedicLuck, vedicPersonDayLuck, westernLuck, type ArtLuck, type ThaiPlanet } from './lucky'
import { personalDay } from '../systems/numerology/numerology'
import { safe } from '../core/text'

// ---------- For a person ----------

export function thaiPerson(p: GdPerson): ArtLuck | null {
  return p.thaiPlanet ? thaiPersonLuck(p.thaiPlanet as ThaiPlanet) : null
}

export function baziPerson(p: GdPerson): ArtLuck {
  const dm = p.pillars.find((x) => x.key === 'day')!.stem
  const g = p.chart.input.gender === 'female' ? 'female' : 'male'
  return chineseLuck(STEM_INFO[dm].element, p.strength, g)
}

export function vedicPerson(p: GdPerson): ArtLuck | null {
  const v = safe(() => vedicFromChart(p.chart))
  return v ? vedicLuck(v.lagnaKnown ? v.lagna.sign : v.grahas[1].sign, v.lagnaKnown) : null
}

export function westernPerson(p: GdPerson): ArtLuck | null {
  return p.western ? westernLuck(p.western.planets[0].signIndex, p.western.asc ? p.western.asc.signIndex : null) : null
}

export function nineStarPerson(p: GdPerson): ArtLuck | null {
  if (!p.nineStar) return null
  const s = STARS[p.nineStar.honmei]
  return nineStarLuck(p.nineStar.honmei, { en: `${s.ja} (${s.en})`, th: `${s.ja} (${NINESTAR_TH.starEn[p.nineStar.honmei]})` })
}

export function numerologyPerson(p: GdPerson): ArtLuck | null {
  return p.numerology ? numerologyLuck(p.numerology.lifePath.value, p.numerology.birthday.value) : null
}

// ---------- For a day ----------
// With a person, every art is counted for them: their own ทักษา against today’s planet,
// today’s Chinese element against their chart, today’s Hindu planet against their houses,
// and their personal day number. With no one chosen, only the Thai and Hindu general
// colours of the day are given.

const vedicCache = new WeakMap<ChartResult, { firstSign: number; lagnaKnown: boolean } | null>()
function vedicStart(chart: ChartResult) {
  if (!vedicCache.has(chart)) {
    const v = safe(() => vedicFromChart(chart))
    vedicCache.set(chart, v ? { firstSign: v.lagnaKnown ? v.lagna.sign : v.grahas[1].sign, lagnaKnown: v.lagnaKnown } : null)
  }
  return vedicCache.get(chart)!
}

export function thaiDay(_date: YMD, weekday: number, person: GdPerson | null): ArtLuck {
  return person?.thaiPlanet ? thaiPersonDayLuck((weekday + 1) as ThaiPlanet, person.thaiPlanet as ThaiPlanet) : thaiDayLuck((weekday + 1) as ThaiPlanet)
}

export function baziDay(date: YMD, _weekday: number, person: GdPerson | null): ArtLuck | null {
  if (!person) return null
  const gz = Solar.fromYmd(date.year, date.month, date.day).getLunar().getDayInGanZhi()
  return chineseDayLuck(STEM_INFO[splitGanZhi(gz).stem].element, gz, person.strength)
}

export function vedicDay(_date: YMD, weekday: number, person: GdPerson | null): ArtLuck {
  const v = person ? vedicStart(person.chart) : null
  return v ? vedicPersonDayLuck(weekday, v.firstSign, v.lagnaKnown) : vedicDayLuck(weekday)
}

export function numerologyDay(date: YMD, _weekday: number, person: GdPerson | null): ArtLuck | null {
  return person ? numerologyDayLuck(personalDay(person.birth, date.year, date.month, date.day).value) : null
}
