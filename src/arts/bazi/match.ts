// Compatibility in Bazi (合婚): the day masters, the Ten Gods each is to the other, the elements
// each brings and the day and year branches. The branch relations Bazi and Korean Saju share are in
// src/match/branches.ts.
import { STEM_CLASH, STEM_COMBINE, pairKey, tenGod, type Element, type Stem, type TenGod } from '../../core/ganzhi/index.ts'
import { weightedPoints } from './strength.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { MATCH_WORDS } from '../../match/words.ts'
import type { BranchKind } from '../../match/kinds.ts'
import type { MatchWords } from '../../match/words.types.ts'
import { MATCH_PLAIN } from '../../match/plainView.ts'
import type { MatchPlainWords } from '../../match/plainView.types.ts'
import { animalOf, branchRelation, BRANCH_TOPIC } from '../../match/branches.ts'
import { finish, good, hard, note, on, say, type ArtMatch, type MatchPerson, type MatchPoint, bondOf, byPurpose } from '../../match/types.ts'
import type { Purpose, Topic } from '../../match/kinds.ts'
import type { MatchTopic } from '../../core/agree/types.ts'

const dayStem = (p: MatchPerson) => p.pillars.find((x) => x.key === 'day')!.stem as Stem

/** Points for a branch pair, scaled by how much that pillar matters for this purpose. */
function branchPoint(kind: BranchKind, text: string, scale: number, plain: string, term: string): MatchPoint | null {
  const w: Record<BranchKind, number> = { same: 3, combine: 12, trine: 7, clash: -12, harm: -6, punish: -6, destroy: -3, wonjin: -10, none: 0 }
  const v = Math.round(w[kind] * scale)
  if (kind === 'none') return null
  return say(v >= 0 ? good(text, v) : hard(text, -v, BRANCH_TOPIC[kind]), plain, term)
}

const tag = (p: MatchPoint | null, about: MatchTopic[]) => (p ? on(p, ...about) : null)

// ---------- Bazi 合婚 ----------

const LOVE_GOD: Record<TenGod, number> = { 比肩: 3, 劫财: -3, 食神: 3, 伤官: -3, 偏财: 2, 正财: 2, 七杀: -4, 正官: 2, 偏印: 2, 正印: 6 }
const WORK_GOD: Record<TenGod, number> = { 比肩: 4, 劫财: -5, 食神: 3, 伤官: -2, 偏财: 6, 正财: 6, 七杀: -2, 正官: 4, 偏印: 3, 正印: 6 }
const KIN_GOD: Record<TenGod, number> = { 比肩: 4, 劫财: -3, 食神: 4, 伤官: -3, 偏财: 2, 正财: 3, 七杀: -4, 正官: 2, 偏印: 2, 正印: 6 }
const GOD_TOPIC: Partial<Record<TenGod, Topic>> = { 劫财: 'money', 伤官: 'talk', 七杀: 'pressure' }
/** What each Ten God is about between two people: wealth stars money, the officer and seal stars family duty and care, the output stars talk, the companions money (rivals for it). */
const GOD_ABOUT: Record<TenGod, MatchTopic[]> = { 比肩: ['talking'], 劫财: ['money'], 食神: ['talking'], 伤官: ['talking'], 偏财: ['money'], 正财: ['money'], 七杀: ['passion'], 正官: ['family'], 偏印: ['family'], 正印: ['family'] }
const signed = (text: string, v: number, g: TenGod): MatchPoint => on(v > 0 ? good(text, v) : hard(text, -v, GOD_TOPIC[g]), ...GOD_ABOUT[g])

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
    // The spouse stars: the bond itself, so passion and family.
    if (male && g === '正财') return say(on(good(w.wifeMain(head), 10), 'passion', 'family'), p.wifeMain(me.name, other.name), term)
    if (male && g === '偏财') return say(on(good(w.wife(head), 6), 'passion', 'family'), p.wife(me.name, other.name), term)
    if (!male && g === '正官') return say(on(good(w.husbandMain(head), 10), 'passion', 'family'), p.husbandMain(me.name, other.name), term)
    if (!male && g === '七杀') return say(on(good(w.husband(head), 4), 'passion', 'family'), p.husband(me.name, other.name), term)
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
  // Living side by side: each one's strongest element feeds or crowds the other (family).
  if (need.good.includes(top)) return say(on(good(words.supplyGood(other.name, me.name, el), w), 'family'), ...plain(true))
  if (need.bad.includes(top)) return say(on(hard(words.supplyBad(other.name, me.name, el), Math.round(w * 0.75), 'space'), 'family'), ...plain(false))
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
  if (STEM_COMBINE.has(k)) pts.push(say(on(good(w.stemCombine(da, db, made), byPurpose(purpose, 14, 8)), 'passion'), pw.stemCombine, pw.stemCombineTerm(da, db, made)))
  else if (STEM_CLASH.has(k)) pts.push(say(on(hard(w.stemClash(da, db), 8, 'pace'), 'talking'), pw.stemClash, pw.stemClashTerm(da, db)))
  pts.push(godLine(purpose, a, b, tenGod(da, db), w, pw), godLine(purpose, b, a, tenGod(db, da), w, pw))
  pts.push(elementSupply(a, b, { good: a.strength.favourable, bad: a.strength.unfavourable }, 8, w, pw), elementSupply(b, a, { good: b.strength.favourable, bad: b.strength.unfavourable }, 8, w, pw))
  const love = purpose === 'love'
  const dk = branchRelation(a.dayBranch, b.dayBranch)
  // The day branch is the spouse palace (family, and passion for a couple); the year animals are the families.
  pts.push(tag(branchPoint(dk, w.dayBranches(a.dayBranch, b.dayBranch, love, w.branch[dk]), byPurpose(purpose, 1, 0.5), pw.dayBranch(love, dk), pw.dayTerm(a.dayBranch, b.dayBranch, love, dk)), love ? ['family', 'passion'] : ['family']))
  const yk = branchRelation(a.yearBranch, b.yearBranch)
  pts.push(tag(branchPoint(yk, w.yearAnimals(w.animal(a.yearBranch), w.animal(b.yearBranch), w.branch[yk]), 0.5, pw.yearAnimals(animalOf(a.yearBranch, lang), animalOf(b.yearBranch, lang), yk), pw.yearTerm(a.yearBranch, b.yearBranch, yk)), ['family']))
  const points = pts.filter((p): p is MatchPoint => !!p)
  if (!points.length) points.push(say(note(w.baziNone), w.baziNone))
  return finish({ art: 'bazi', name: w.artName.bazi, native: '合婚', method: w.method.bazi, points, purpose }, w)
}
