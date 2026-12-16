// Compatibility in Nine Star Ki (相性): the elements of the two main stars and the two
// month stars.
import { pick, type Lang } from '../../i18n/lang.ts'
import { MATCH_WORDS } from '../../match/words.ts'
import type { MatchWords } from '../../match/words.types.ts'
import { MATCH_PLAIN } from '../../match/plainView.ts'
import type { MatchPlainWords } from '../../match/plainView.types.ts'
import { byPurpose, finish, good, hard, say, type ArtMatch, type MatchPerson, type MatchPoint } from '../../match/types.ts'
import type { Purpose } from '../../match/kinds.ts'
import { relation, type Star } from './ninestar.ts'

function starPoint(label: string, a: MatchPerson, sa: Star, b: MatchPerson, sb: Star, scale: number, words: MatchWords, p: MatchPlainWords, main: boolean): MatchPoint {
  const r = relation(sa, sb)
  const text = words.starLine(label, words.starName(sa), words.starName(sb), words.rel[r](a.name, b.name))
  const w = r === 'same' ? 8 : r === 'supports-you' || r === 'you-support' ? 15 : -12
  const pt = w > 0 ? good(text, Math.round(w * scale)) : hard(text, Math.round(-w * scale), 'pressure')
  return say(pt, p.starLine(main ? p.starWhere.main : p.starWhere.month, p.rel[r](a.name, b.name)), p.starTerm(main, words.starName(sa), words.starName(sb), r))
}

export function nineStarMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, lang: Lang = 'en'): ArtMatch | null {
  if (!a.nineStar || !b.nineStar) return null
  const w = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const points = [
    starPoint(w.mainStars, a, a.nineStar.honmei, b, b.nineStar.honmei, 1, w, pw, true),
    starPoint(w.monthStars, a, a.nineStar.getsumei, b, b.nineStar.getsumei, byPurpose(purpose, 0.6, 0.4), w, pw, false),
  ]
  // The element bond of the two stars colours everything alike: one mood, counted half in every topic.
  return finish({ art: 'ninestar', name: w.artName.ninestar, native: '相性', method: w.method.ninestar, points, purpose, mood: true }, w)
}
