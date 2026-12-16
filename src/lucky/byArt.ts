// Each art's lucky colours and numbers, for a person and for a day, as the registry
// holds them (arts/registry.ts). forPerson.ts gathers them in the registry's order.
import { Solar } from 'lunar-typescript'
import type { GdPerson } from '../calendar/gooddays/person'
import { STEM_INFO, splitGanZhi } from '../core/ganzhi'
import type { YMD } from '../core/time'
import { STARS } from '../systems/ninestar/ninestar'
import { TH as NINESTAR_TH } from '../systems/ninestar/words.th'
import { chineseDayLuck, chineseLuck, nineStarLuck, type ArtLuck } from './lucky'

// ---------- For a person ----------

export function baziPerson(p: GdPerson): ArtLuck {
  const dm = p.pillars.find((x) => x.key === 'day')!.stem
  const g = p.chart.input.gender === 'female' ? 'female' : 'male'
  return chineseLuck(STEM_INFO[dm].element, p.strength, g)
}

export function nineStarPerson(p: GdPerson): ArtLuck | null {
  if (!p.nineStar) return null
  const s = STARS[p.nineStar.honmei]
  return nineStarLuck(p.nineStar.honmei, { en: `${s.ja} (${s.en})`, th: `${s.ja} (${NINESTAR_TH.starEn[p.nineStar.honmei]})` })
}

// ---------- For a day ----------
// With a person, every art is counted for them: their own ทักษา against today’s planet,
// today’s Chinese element against their chart, today’s Hindu planet against their houses,
// and their personal day number. With no one chosen, only the Thai and Hindu general
// colours of the day are given.

export function baziDay(date: YMD, _weekday: number, person: GdPerson | null): ArtLuck | null {
  if (!person) return null
  const gz = Solar.fromYmd(date.year, date.month, date.day).getLunar().getDayInGanZhi()
  return chineseDayLuck(STEM_INFO[splitGanZhi(gz).stem].element, gz, person.strength)
}
