// Compatibility in the East Asian arts: Bazi 合婚, Korean 궁합, Nine Star Ki 相性, Zi Wei 合盤 and
// the Eight Mansions Gua match of feng shui.
import { DESTRUCTION, PUNISHMENT, SELF_PUNISH, SIX_CLASH, SIX_COMBINE, SIX_HARM, STEM_CLASH, STEM_COMBINE, THREE_HARMONY, WONJIN, pairKey, tenGod, type Branch, type Element, type Stem, type TenGod } from '../core/ganzhi'
import { weightedPoints } from '../shared/analysis'
import { sajuChart, type SajuChart } from '../systems/saju/saju'
import { BRANCH_KO, BRANCH_TTI, STEM_KO } from '../systems/saju/korean'
import { relation, STARS, type Star } from '../systems/ninestar/ninestar'
import { huaOf, lunarOf, type PalaceName, type ZiweiChart } from '../systems/ziwei/ziwei'
import { GOOD_MANSIONS, type MansionStar } from '../systems/flyingstars/flyingstars'
import { pick, type Lang } from '../i18n/lang'
import { MATCH_WORDS, type BranchKind, type MatchWords } from './words'
import { MATCH_PLAIN, type MatchPlainWords, type SajuNeed } from './plainView'
import { ANIMAL } from './words.th'
import { BRANCH_INFO } from '../core/ganzhi'
import { finish, good, hard, note, say, type ArtMatch, type MatchPerson, type MatchPoint, type Purpose, type Topic, bondOf } from './types'

const dayStem = (p: MatchPerson) => p.pillars.find((x) => x.key === 'day')!.stem as Stem
/** A weight for a couple, for people who work together, and halfway between for family and friends. */
const byPurpose = (purpose: Purpose, love: number, business: number) => {
  const b = bondOf(purpose)
  return b === 'love' ? love : b === 'work' ? business : (love + business) / 2
}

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
const BRANCH_TOPIC: Partial<Record<BranchKind, Topic>> = { clash: 'change', harm: 'talk', punish: 'talk', destroy: 'plans', wonjin: 'temper' }

/** Points for a branch pair, scaled by how much that pillar matters for this purpose. */
function branchPoint(kind: BranchKind, text: string, scale: number, plain: string, term: string): MatchPoint | null {
  const w: Record<BranchKind, number> = { same: 3, combine: 12, trine: 7, clash: -12, harm: -6, punish: -6, destroy: -3, wonjin: -10, none: 0 }
  const v = Math.round(w[kind] * scale)
  if (kind === 'none') return null
  return say(v >= 0 ? good(text, v) : hard(text, -v, BRANCH_TOPIC[kind]), plain, term)
}

/** A birth-year animal in the page's language: "Dog" or "จอ". */
const animalOf = (b: Branch, lang: Lang) => (lang === 'th' ? ANIMAL[b] : BRANCH_INFO[b].animal)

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

// ---------- Korean 궁합 ----------

const GROUP_KO: Partial<Record<BranchKind, string>> = { combine: '육합(六合)', trine: '삼합(三合)', clash: '충(沖)', wonjin: '원진(怨嗔)', punish: '형(刑)', harm: '해(害)', destroy: '파(破)', same: '같은 띠' }

function yongsinPoint(me: MatchPerson, mine: SajuChart, other: MatchPerson, theirs: SajuChart, w: MatchWords, p: MatchPlainWords): MatchPoint | null {
  const top = [...theirs.elements].sort((x, y) => y.percent - x.percent)[0].element
  const y = mine.yongsin
  const plain = (pt: MatchPoint, need: SajuNeed) => say(pt, p.saju[need](other.name, me.name), p.sajuTerm(other.name, me.name, top, need))
  if (top === y.yongsin) return plain(good(w.yong(other.name, top, me.name), 10), '용신')
  if (top === y.huisin) return plain(good(w.hui(other.name, top, me.name), 5), '희신')
  if (top === y.gisin) return plain(hard(w.gi(other.name, top, me.name), 8, 'space'), '기신')
  if (top === y.gusin) return plain(hard(w.gu(other.name, top, me.name), 4, 'space'), '구신')
  return null
}

const tti = (b: Branch) => `${BRANCH_KO[b]}(${b}) ${BRANCH_TTI[b]}띠`

export function sajuMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, lang: Lang = 'en'): ArtMatch {
  const w = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const sa = sajuChart(a.chart)
  const sb = sajuChart(b.chart)
  const pts: (MatchPoint | null)[] = []
  // 겉궁합: the year animals, what other people see.
  const yk = branchRelation(a.yearBranch, b.yearBranch, true)
  const yw = { combine: 10, trine: 10, same: 2, clash: -10, wonjin: -10, punish: -5, harm: -5, destroy: -3, none: 0 }[yk]
  const ygroup = yk === 'none' ? null : String(GROUP_KO[yk])
  const ytext = w.outer(tti(a.yearBranch), tti(b.yearBranch), ygroup)
  const yplain = (pt: MatchPoint) => say(pt, pw.yearAnimals(animalOf(a.yearBranch, lang), animalOf(b.yearBranch, lang), yk), pw.outerTerm(tti(a.yearBranch), tti(b.yearBranch), ygroup))
  if (yw > 0) pts.push(yplain(good(ytext, yw)))
  else if (yw < 0) pts.push(yplain(hard(ytext, -yw, BRANCH_TOPIC[yk])))
  else pts.push(yplain(note(ytext)))
  // 속궁합: the day pillars, the inner match, as Korean Saju counts them.
  const dayOf = (c: SajuChart) => c.pillars.find((x) => x.key === 'day')!
  const da = dayOf(sa).stem
  const db = dayOf(sb).stem
  const dba = dayOf(sa).branch
  const dbb = dayOf(sb).branch
  const ska = `${STEM_KO[da]}(${da})`
  const skb = `${STEM_KO[db]}(${db})`
  if (STEM_COMBINE.has(pairKey(da, db))) pts.push(say(good(w.innerStem(ska, skb), byPurpose(purpose, 12, 6)), pw.innerStem, pw.innerStemTerm(ska, skb)))
  const dk = branchRelation(dba, dbb, true)
  const dw = { combine: 10, trine: 6, same: 2, clash: -10, wonjin: -8, punish: -5, harm: -4, destroy: -2, none: 0 }[dk] * byPurpose(purpose, 1, 0.5)
  if (dw) {
    const love = purpose === 'love'
    const [x, y] = [`${BRANCH_KO[dba]}(${dba})`, `${BRANCH_KO[dbb]}(${dbb})`]
    const t = w.innerBranch(love, x, y, String(GROUP_KO[dk]))
    pts.push(say(dw > 0 ? good(t, dw) : hard(t, -dw, BRANCH_TOPIC[dk]), pw.dayBranch(love, dk), pw.innerBranchTerm(x, y, love, String(GROUP_KO[dk]))))
  }
  pts.push(yongsinPoint(a, sa, b, sb, w, pw), yongsinPoint(b, sb, a, sa, w, pw))
  const points = pts.filter((p): p is MatchPoint => !!p)
  return finish({ art: 'saju', name: w.artName.saju, native: '궁합', method: w.method.saju, points, purpose }, w)
}

// ---------- Nine Star Ki 相性 ----------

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
  return finish({ art: 'ninestar', name: w.artName.ninestar, native: '相性', method: w.method.ninestar, points, purpose }, w)
}

// ---------- Zi Wei 合盤 ----------

const KEY_PALACES: Record<Purpose, PalaceName[]> = {
  love: ['命宮', '夫妻', '福德', '子女'],
  business: ['命宮', '財帛', '官祿', '交友'],
  coworker: ['命宮', '官祿', '交友', '遷移'],
  friend: ['命宮', '交友', '福德', '遷移'],
  parent: ['命宮', '父母', '子女', '福德'],
  siblings: ['命宮', '兄弟', '福德', '田宅'],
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
    if (h.hua === '忌') {
      if (name === '命宮') out.push(say(hard(`${text} ${w.jiMing(other.name, me.name)}`, 10, 'worry'), p.jiMing(other.name, me.name), term))
      else if (inKey) out.push(say(hard(text, 8, 'worry'), plain, term))
      else out.push(say(hard(text, 2, 'worry'), plain, term))
    } else if (h.hua === '祿') out.push(say(good(inKey ? `${text} ${w.luKey(other.name, me.name)}` : text, inKey ? 10 : 3), inKey ? `${plain} ${p.luKey}` : plain, term))
    else if (inKey) out.push(say(good(text, 4), plain, term))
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
      if (hit) points.push(say(good(w.mingOn(other.name, me.name, hit.name), purpose === 'love' ? 8 : 5), pw.mingOn(other.name, me.name, purpose === 'love', pw.area[hit.name]), pw.mingTerm(other.name, me.name, hit.name)))
    }
  } else {
    const one = w.oneWay(ca ? a.name : b.name)
    points.push(say(note(one), one))
  }
  return finish({ art: 'ziwei', name: w.artName.ziwei, native: '合盤', method: w.method.ziwei, points, purpose }, w)
}

// ---------- Feng shui: Eight Mansions Gua match ----------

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

export { branchRelation, yearStemOf }
