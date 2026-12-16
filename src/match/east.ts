// Compatibility in Bazi (合婚), and the branch relations Bazi and Korean Saju share (Nine Star Ki
// 相性 is in src/arts/ninestar/match.ts, Zi Wei 合盤 in src/arts/ziwei/match.ts, the feng shui Gua
// match in src/arts/flyingstars/match.ts and Korean 궁합 in src/arts/saju/match.ts).
import { DESTRUCTION, PUNISHMENT, SELF_PUNISH, SIX_CLASH, SIX_COMBINE, SIX_HARM, STEM_CLASH, STEM_COMBINE, THREE_HARMONY, WONJIN, pairKey, tenGod, type Branch, type Element, type Stem, type TenGod } from '../core/ganzhi'
import { weightedPoints } from '../shared/analysis'
import { pick, type Lang } from '../i18n/lang'
import { MATCH_WORDS, type BranchKind, type MatchWords } from './words'
import { MATCH_PLAIN, type MatchPlainWords } from './plainView'
import { ANIMAL } from './words.th'
import { BRANCH_INFO } from '../core/ganzhi'
import { finish, good, hard, note, say, type ArtMatch, type MatchPerson, type MatchPoint, type Purpose, type Topic, bondOf, byPurpose } from './types'

const dayStem = (p: MatchPerson) => p.pillars.find((x) => x.key === 'day')!.stem as Stem

// ---------- Branch relations, shared by Bazi and Saju ----------

/** How two branches meet. The strongest relation wins: combine, then trine, then the tensions. */
function branchRelation(x: Branch, y: Branch, korean = false): BranchKind {
  if (x === y) return SELF_PUNISH.has(x) ? 'punish' : 'same'
  const k = pairKey(x, y)
  if (SIX_COMBINE.has(k)) return 'combine'
  if (SIX_CLASH.has(k)) return 'clash'
  if (THREE_HARMONY.some(([g]) => g.includes(x) && g.includes(y))) return 'trine'
  if (korean && WONJIN.has(k)) return 'wonjin'
  if (PUNISHMENT.has(k)) return 'punish'
  if (SIX_HARM.has(k)) return 'harm'
  if (DESTRUCTION.has(k)) return 'destroy'
  return 'none'
}

/** What each tension between two branches is about. */
export const BRANCH_TOPIC: Partial<Record<BranchKind, Topic>> = { clash: 'change', harm: 'talk', punish: 'talk', destroy: 'plans', wonjin: 'temper' }

/** Points for a branch pair, scaled by how much that pillar matters for this purpose. */
function branchPoint(kind: BranchKind, text: string, scale: number, plain: string, term: string): MatchPoint | null {
  const w: Record<BranchKind, number> = { same: 3, combine: 12, trine: 7, clash: -12, harm: -6, punish: -6, destroy: -3, wonjin: -10, none: 0 }
  const v = Math.round(w[kind] * scale)
  if (kind === 'none') return null
  return say(v >= 0 ? good(text, v) : hard(text, -v, BRANCH_TOPIC[kind]), plain, term)
}

/** A birth-year animal in the page's language: "Dog" or "จอ". */
export const animalOf = (b: Branch, lang: Lang) => (lang === 'th' ? ANIMAL[b] : BRANCH_INFO[b].animal)

// ---------- Bazi 合婚 ----------

const LOVE_GOD: Record<TenGod, number> = { 比肩: 3, 劫财: -3, 食神: 3, 伤官: -3, 偏财: 2, 正财: 2, 七杀: -4, 正官: 2, 偏印: 2, 正印: 6 }
const WORK_GOD: Record<TenGod, number> = { 比肩: 4, 劫财: -5, 食神: 3, 伤官: -2, 偏财: 6, 正财: 6, 七杀: -2, 正官: 4, 偏印: 3, 正印: 6 }
const KIN_GOD: Record<TenGod, number> = { 比肩: 4, 劫财: -3, 食神: 4, 伤官: -3, 偏财: 2, 正财: 3, 七杀: -4, 正官: 2, 偏印: 2, 正印: 6 }
const GOD_TOPIC: Partial<Record<TenGod, Topic>> = { 劫财: 'money', 伤官: 'talk', 七杀: 'pressure' }
const signed = (text: string, v: number, g: TenGod): MatchPoint => (v > 0 ? good(text, v) : hard(text, -v, GOD_TOPIC[g]))

/** What one day master is to the other, read for a couple, for work, or for family and friends. */
function godLine(purpose: Purpose, me: MatchPerson, other: MatchPerson, g: TenGod, w: MatchWords, p: MatchPlainWords): MatchPoint {
  const head = w.godHead(me.name, other.name, g)
  const term = p.godTerm(me.name, other.name, g)
  const male = me.chart.input.gender === 'male'
  const line = (lines: MatchWords['godLove'], weights: Record<TenGod, number>) => {
    const tail = lines[g](me.name, other.name)
    return say(signed(w.godText(head, tail), weights[g], g), p.godTail(tail), term)
  }
  if (purpose === 'love') {
    if (male && g === '正财') return say(good(w.wifeMain(head), 10), p.wifeMain(me.name, other.name), term)
    if (male && g === '偏财') return say(good(w.wife(head), 6), p.wife(me.name, other.name), term)
    if (!male && g === '正官') return say(good(w.husbandMain(head), 10), p.husbandMain(me.name, other.name), term)
    if (!male && g === '七杀') return say(good(w.husband(head), 4), p.husband(me.name, other.name), term)
    return line(w.godLove, LOVE_GOD)
  }
  if (bondOf(purpose) === 'kin') return line(w.godKin, KIN_GOD)
  return line(w.godWork, WORK_GOD)
}

/** Whether one chart's strongest elements are the ones the other chart needs. */
function elementSupply(me: MatchPerson, other: MatchPerson, need: { good: Element[]; bad: Element[] }, w: number, words: MatchWords, p: MatchPlainWords): MatchPoint | null {
  const top = weightedPoints(other.pillars).elements.sort((a, b) => b.points - a.points)[0].key
  const el = words.element(top)
  const plain = (ok: boolean) => [p.supply(ok, other.name, me.name), p.supplyTerm(ok, other.name, me.name, el)] as const
  if (need.good.includes(top)) return say(good(words.supplyGood(other.name, me.name, el), w), ...plain(true))
  if (need.bad.includes(top)) return say(hard(words.supplyBad(other.name, me.name, el), Math.round(w * 0.75), 'space'), ...plain(false))
  return null
}

export function baziMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, lang: Lang = 'en'): ArtMatch {
  const w = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const pts: (MatchPoint | null)[] = []
  const da = dayStem(a)
  const db = dayStem(b)
  const k = pairKey(da, db)
  const made = String(STEM_COMBINE.get(k))
  if (STEM_COMBINE.has(k)) pts.push(say(good(w.stemCombine(da, db, made), byPurpose(purpose, 14, 8)), pw.stemCombine, pw.stemCombineTerm(da, db, made)))
  else if (STEM_CLASH.has(k)) pts.push(say(hard(w.stemClash(da, db), 8, 'pace'), pw.stemClash, pw.stemClashTerm(da, db)))
  pts.push(godLine(purpose, a, b, tenGod(da, db), w, pw), godLine(purpose, b, a, tenGod(db, da), w, pw))
  pts.push(elementSupply(a, b, { good: a.strength.favourable, bad: a.strength.unfavourable }, 8, w, pw), elementSupply(b, a, { good: b.strength.favourable, bad: b.strength.unfavourable }, 8, w, pw))
  const love = purpose === 'love'
  const dk = branchRelation(a.dayBranch, b.dayBranch)
  pts.push(branchPoint(dk, w.dayBranches(a.dayBranch, b.dayBranch, love, w.branch[dk]), byPurpose(purpose, 1, 0.5), pw.dayBranch(love, dk), pw.dayTerm(a.dayBranch, b.dayBranch, love, dk)))
  const yk = branchRelation(a.yearBranch, b.yearBranch)
  pts.push(branchPoint(yk, w.yearAnimals(w.animal(a.yearBranch), w.animal(b.yearBranch), w.branch[yk]), 0.5, pw.yearAnimals(animalOf(a.yearBranch, lang), animalOf(b.yearBranch, lang), yk), pw.yearTerm(a.yearBranch, b.yearBranch, yk)))
  const points = pts.filter((p): p is MatchPoint => !!p)
  if (!points.length) points.push(say(note(w.baziNone), w.baziNone))
  return finish({ art: 'bazi', name: w.artName.bazi, native: '合婚', method: w.method.bazi, points, purpose }, w)
}

export { branchRelation }
