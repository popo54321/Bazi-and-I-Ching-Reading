// Compatibility in Thai astrology: the birth-day planets as a Thai pair, each one's place
// in the other's ทักษา, and the rising (or Moon) signs.
import { pick, type Lang } from '../../i18n/lang.ts'
import { MATCH_WORDS } from '../../match/words.ts'
import type { MatchWords } from '../../match/words.types.ts'
import { MATCH_PLAIN } from '../../match/plainView.ts'
import type { MatchPlainWords } from '../../match/plainView.types.ts'
import { finish, good, hard, note, say, type ArtMatch, type MatchPerson, type MatchPoint } from '../../match/types.ts'
import type { Purpose } from '../../match/kinds.ts'
import { thaiChart, S } from './thai.ts'
import type { SignKind, TaksaPlace } from './matchWords.ts'

const PLACE: Record<TaksaPlace, Record<Purpose, number>> = {
  บริวาร: { love: 4, business: 4, coworker: 6, friend: 6, parent: 8, siblings: 8 },
  อายุ: { love: 4, business: 3, coworker: 3, friend: 4, parent: 6, siblings: 5 },
  เดช: { love: 5, business: 7, coworker: 7, friend: 4, parent: 4, siblings: 4 },
  ศรี: { love: 10, business: 8, coworker: 7, friend: 8, parent: 8, siblings: 8 },
  มูละ: { love: 5, business: 6, coworker: 5, friend: 4, parent: 7, siblings: 6 },
  อุตสาหะ: { love: 3, business: 8, coworker: 9, friend: 4, parent: 3, siblings: 4 },
  มนตรี: { love: 10, business: 10, coworker: 10, friend: 10, parent: 10, siblings: 10 },
  กาลกิณี: { love: -15, business: -15, coworker: -15, friend: -15, parent: -15, siblings: -15 },
}
const PAIR_WEIGHT = { mit: 15, sompon: 10, thatu: 5, sattru: -12 } as const

/** Thai sign relation, counted inclusively as Thai astrologers count. */
function signPoint(label: string, a: MatchPerson, sa: number, b: MatchPerson, sb: number, w: MatchWords, p: MatchPlainWords, rising: boolean): MatchPoint {
  const kind = S.aspect(sa, sb)
  const n = S.signCount(sa, sb)
  const head = w.signHead(label, a.name, sa, b.name, sb)
  const k: SignKind = kind === 'kum' || kind === 'trikon' || kind === 'yok' || kind === 'leng' ? kind : n === 6 || n === 8 ? 'hard' : 'next'
  const text = w.sign[k](head)
  const pt = k === 'kum' ? good(text, 4) : k === 'trikon' ? good(text, 8) : k === 'yok' ? good(text, 5) : k === 'leng' ? note(text) : k === 'hard' ? hard(text, 6, 'pace') : hard(text, 3, 'pace')
  return say(pt, p.signLine(rising ? p.signWhere.rising : p.signWhere.moon, p.sign[k]), p.signTerm(rising, sa, sb, k))
}

export function thaiMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, lang: Lang = 'en'): ArtMatch | null {
  const words = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const ta = thaiChart(a.chart)
  const tb = thaiChart(b.chart)
  const pa = ta.weekday.planet
  const pb = tb.weekday.planet
  const points: MatchPoint[] = []
  const head = words.bornOn(pa, pb)
  if (pa === pb) points.push(say(good(words.sameDay(head), 5), pw.sameDay(pa), pw.bornTerm(pa, pb)))
  for (const k of S.planetPair(pa, pb)) {
    const w = PAIR_WEIGHT[k]
    const t = words.pairLine(head, S.PAIR_TH[k], words.pair[k])
    points.push(say(w > 0 ? good(t, w) : hard(t, -w, 'temper'), pw.pair[k], pw.pairTerm(k, pa, pb)))
  }
  for (const [me, mine, other, theirs] of [[a, pa, b, pb], [b, pb, a, pa]] as const) {
    if (mine === theirs) continue
    const place = S.taksaPlace(mine, theirs)
    const w = PLACE[place][purpose]
    const t = words.taksa(me.name, other.name, place)
    points.push(say(w > 0 ? good(t, w) : hard(t, -w, 'luck'), pw.taksa[place](me.name, other.name), pw.taksaTerm(me.name, other.name, place)))
  }
  if (ta.lagna && tb.lagna) points.push(signPoint(words.risingSigns, a, ta.lagna.sign, b, tb.lagna.sign, words, pw, true))
  else {
    const ma = ta.planets.find((p) => p.key === 'moon')!.sign
    const mb = tb.planets.find((p) => p.key === 'moon')!.sign
    points.push(signPoint(words.moonSigns, a, ma, b, mb, words, pw, false))
  }
  return finish({ art: 'thai', name: words.artName.thai, native: 'ดวงคู่', method: words.method.thai, points, purpose }, words)
}
