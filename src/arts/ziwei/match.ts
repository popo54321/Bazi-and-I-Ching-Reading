// Compatibility in Zi Wei Dou Shu (合盤): each person's birth-year 四化 flying into the other's
// palaces, and where one person's 命宮 lands in the other's board.
import type { Stem } from '../../core/ganzhi/index.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { MATCH_WORDS } from '../../match/words.ts'
import type { MatchWords } from '../../match/words.types.ts'
import { MATCH_PLAIN } from '../../match/plainView.ts'
import type { MatchPlainWords } from '../../match/plainView.types.ts'
import type { MatchTopic } from '../../core/agree/types.ts'
import { finish, good, hard, note, on, say, type ArtMatch, type MatchPerson, type MatchPoint } from '../../match/types.ts'
import type { Purpose } from '../../match/kinds.ts'
import { lunarOf, type PalaceName, type ZiweiChart } from './chart.ts'
import { huaOf } from './flow.ts'

const KEY_PALACES: Record<Purpose, PalaceName[]> = {
  love: ['命宮', '夫妻', '福德', '子女'],
  business: ['命宮', '財帛', '官祿', '交友'],
  coworker: ['命宮', '官祿', '交友', '遷移'],
  friend: ['命宮', '交友', '福德', '遷移'],
  parent: ['命宮', '父母', '子女', '福德'],
  siblings: ['命宮', '兄弟', '福德', '田宅'],
}
/** What each palace is about between two people; 命宮 (the self) touches everything. */
const PALACE_ABOUT: Record<PalaceName, MatchTopic[]> = {
  命宮: ['talking', 'money', 'family', 'passion'],
  兄弟: ['family'],
  夫妻: ['passion', 'family'],
  子女: ['family'],
  財帛: ['money'],
  疾厄: ['family'],
  遷移: ['talking'],
  交友: ['talking'],
  官祿: ['money'],
  田宅: ['family'],
  福德: ['passion'],
  父母: ['family'],
}

/** Where one person's 命宮 lands in the other's board that counts as a close tie, for each bond. */
const MING_TARGETS: Record<Purpose, PalaceName[]> = {
  love: ['夫妻'],
  business: ['官祿', '財帛', '交友'],
  coworker: ['官祿', '交友'],
  friend: ['交友', '福德'],
  parent: ['父母', '子女'],
  siblings: ['兄弟'],
}

const yearStemOf = (p: MatchPerson): Stem => p.ziwei?.input.yearStem ?? lunarOf(p.birth.year, p.birth.month, p.birth.day).yearStem

/** The other person's birth-year 四化 flying into this chart's palaces. */
function flyIn(purpose: Purpose, me: MatchPerson, c: ZiweiChart, other: MatchPerson, w: MatchWords, p: MatchPlainWords): MatchPoint[] {
  const stem = yearStemOf(other)
  const key = KEY_PALACES[purpose]
  const out: MatchPoint[] = []
  for (const h of huaOf(c, stem)) {
    if (h.pos < 0) continue
    const name = c.palaces[h.pos].name
    const inKey = key.includes(name)
    const text = w.fly(other.name, stem, h.star, h.hua, w.hua[h.hua], w.where(me.name, name))
    const plain = p.hua[h.hua](other.name, me.name, p.area[name])
    const term = p.huaTerm(stem, h.star, h.hua, me.name, name)
    const about = PALACE_ABOUT[name]
    if (h.hua === '忌') {
      if (name === '命宮') out.push(say(on(hard(`${text} ${w.jiMing(other.name, me.name)}`, 10, 'worry'), ...about), p.jiMing(other.name, me.name), term))
      else if (inKey) out.push(say(on(hard(text, 8, 'worry'), ...about), plain, term))
      else out.push(say(on(hard(text, 2, 'worry'), ...about), plain, term))
    } else if (h.hua === '祿') out.push(say(on(good(inKey ? `${text} ${w.luKey(other.name, me.name)}` : text, inKey ? 10 : 3), ...about), inKey ? `${plain} ${p.luKey}` : plain, term))
    else if (inKey) out.push(say(on(good(text, 4), ...about), plain, term))
  }
  return out
}

export function ziweiMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, lang: Lang = 'en'): ArtMatch | null {
  const w = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const ca = a.timeKnown ? a.ziwei : null
  const cb = b.timeKnown ? b.ziwei : null
  if (!ca && !cb) return null
  const points: MatchPoint[] = []
  if (ca) points.push(...flyIn(purpose, a, ca, b, w, pw))
  if (cb) points.push(...flyIn(purpose, b, cb, a, w, pw))
  if (ca && cb) {
    for (const [me, mine, other, theirs] of [[a, ca, b, cb], [b, cb, a, ca]] as const) {
      const theirMing = theirs.palaces[theirs.ming].branch
      const targets = MING_TARGETS[purpose]
      const hit = mine.palaces.find((p) => p.branch === theirMing && targets.includes(p.name))
      if (hit) points.push(say(on(good(w.mingOn(other.name, me.name, hit.name), purpose === 'love' ? 8 : 5), ...PALACE_ABOUT[hit.name]), pw.mingOn(other.name, me.name, purpose === 'love', pw.area[hit.name]), pw.mingTerm(other.name, me.name, hit.name)))
    }
  } else {
    const one = w.oneWay(ca ? a.name : b.name)
    points.push(say(note(one), one))
  }
  return finish({ art: 'ziwei', name: w.artName.ziwei, native: '合盤', method: w.method.ziwei, points, purpose }, w)
}
