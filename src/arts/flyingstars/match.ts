// Compatibility in feng shui: the Eight Mansions (八宅) Gua match, where each person's Gua
// number lands among the other's eight directions, their East or West group and the good
// directions they share.
import { STARS } from '../../core/luoshu/index.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { MATCH_WORDS } from '../../match/words.ts'
import { MATCH_PLAIN } from '../../match/plainView.ts'
import { bondOf, finish, good, hard, note, say, type ArtMatch, type MatchPerson, type MatchPoint } from '../../match/types.ts'
import type { Purpose } from '../../match/kinds.ts'
import { GOOD_MANSIONS, type MansionStar } from './flyingstars.ts'

const MANSION_WEIGHT: Record<Purpose, Record<MansionStar, number>> = {
  love: { yanNian: 18, shengQi: 12, tianYi: 10, fuWei: 8, huoHai: -8, liuSha: -10, wuGui: -12, jueMing: -18 },
  business: { shengQi: 18, yanNian: 10, tianYi: 10, fuWei: 8, huoHai: -8, liuSha: -8, wuGui: -12, jueMing: -18 },
  coworker: { shengQi: 16, tianYi: 12, yanNian: 10, fuWei: 8, huoHai: -8, liuSha: -8, wuGui: -12, jueMing: -18 },
  friend: { yanNian: 14, shengQi: 14, tianYi: 10, fuWei: 8, huoHai: -8, liuSha: -10, wuGui: -12, jueMing: -18 },
  parent: { tianYi: 14, yanNian: 14, shengQi: 10, fuWei: 10, huoHai: -8, liuSha: -8, wuGui: -12, jueMing: -18 },
  siblings: { yanNian: 14, fuWei: 12, shengQi: 10, tianYi: 10, huoHai: -8, liuSha: -8, wuGui: -12, jueMing: -18 },
}

export function fengShuiMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, lang: Lang = 'en'): ArtMatch | null {
  if (!a.kua || !b.kua) return null
  const words = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const home = STARS[b.kua.kua].home
  const m = (Object.keys(a.kua.dirs) as MansionStar[]).find((k) => a.kua!.dirs[k] === home)!
  const w = MANSION_WEIGHT[purpose][m]
  const points: MatchPoint[] = []
  const text = words.mansionMeet(a.name, a.kua.kua, b.name, b.kua.kua, m)
  points.push(say(w > 0 ? good(text, w) : hard(text, -w, 'home'), pw.mansion(m, GOOD_MANSIONS.includes(m)), pw.mansionTerm(a.kua.kua, b.kua.kua, m)))
  const same = a.kua.group === b.kua.group
  const gterm = pw.groupTerm(a.name, a.kua.group, b.name, b.kua.group)
  points.push(same ? say(good(words.sameGroup(a.kua.group), 6), pw.sameGroup, gterm) : say(hard(words.diffGroup(a.name, a.kua.group, b.name, b.kua.group), 6, 'home'), pw.diffGroup, gterm))
  const shared = GOOD_MANSIONS.map((k) => a.kua!.dirs[k]).filter((d) => GOOD_MANSIONS.some((k) => b.kua!.dirs[k] === d))
  const dirs = shared.length ? words.sharedDirs(bondOf(purpose), shared) : words.noShared
  points.push(say(note(dirs), dirs))
  return finish({ art: 'flyingstars', name: words.artName.flyingstars, native: '八宅', method: words.method.flyingstars, points, purpose }, words)
}
