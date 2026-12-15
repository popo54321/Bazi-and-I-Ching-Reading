// Compatibility in the East Asian arts: Bazi 合婚, Korean 궁합, Nine Star Ki 相性, Zi Wei 合盤 and
// the Eight Mansions Gua match of feng shui.
import { DESTRUCTION, PUNISHMENT, SELF_PUNISH, SIX_CLASH, SIX_COMBINE, SIX_HARM, STEM_CLASH, STEM_COMBINE, THREE_HARMONY, pairKey } from '../calendar/interactions'
import { weightedPoints } from '../shared/analysis'
import { BRANCH_INFO, ELEMENT_CN, TEN_GOD_EN, tenGod, type Branch, type Element, type Stem, type TenGod } from '../shared/ganzhi'
import { sajuChart, WONJIN, type SajuChart } from '../systems/saju/saju'
import { BRANCH_KO, BRANCH_TTI, STEM_KO, elKo } from '../systems/saju/korean'
import { relation, STARS, PALACE_EN, type Relation, type Star } from '../systems/ninestar/ninestar'
import { huaOf, lunarOf, type PalaceName, type ZiweiChart } from '../systems/ziwei/ziwei'
import { PALACE_TEXT } from '../systems/ziwei/texts'
import { GOOD_MANSIONS, type MansionStar } from '../systems/flyingstars/flyingstars'
import { MANSION_TEXT } from '../systems/flyingstars/texts'
import { finish, good, hard, list, note, type ArtMatch, type MatchPerson, type MatchPoint, type Purpose } from './types'

const dayStem = (p: MatchPerson) => p.pillars.find((x) => x.key === 'day')!.stem as Stem
const byPurpose = (purpose: Purpose, love: number, business: number) => (purpose === 'love' ? love : business)

// ---------- Branch relations, shared by Bazi and Saju ----------

type BranchKind = 'same' | 'combine' | 'trine' | 'clash' | 'harm' | 'punish' | 'destroy' | 'wonjin' | 'none'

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

const animal = (b: Branch) => `${b} ${BRANCH_INFO[b].animal}`

const BRANCH_WORDS: Record<BranchKind, string> = {
  same: 'are the same branch: alike in rhythm and habits',
  combine: 'combine (六合): the closest bond two branches can make',
  trine: 'belong to one three-harmony group (三合): you pull in the same direction',
  clash: 'clash (六沖): opposite instincts, so expect sparks and sudden changes',
  harm: 'harm each other (六害): small hurts and misunderstandings build up',
  punish: 'punish each other (刑): friction that comes back unless it is talked through',
  destroy: 'break each other (破): plans get undone if you do not agree the details',
  wonjin: 'are 원진 (怨嗔): an old resentment pairing, quick irritation without a clear reason',
  none: 'have no special link: neither help nor harm',
}

/** Points for a branch pair, scaled by how much that pillar matters for this purpose. */
function branchPoint(kind: BranchKind, text: string, scale: number): MatchPoint | null {
  const w: Record<BranchKind, number> = { same: 3, combine: 12, trine: 7, clash: -12, harm: -6, punish: -6, destroy: -3, wonjin: -10, none: 0 }
  const v = Math.round(w[kind] * scale)
  if (kind === 'none') return null
  return v >= 0 ? good(text, v) : hard(text, -v)
}

// ---------- Bazi 合婚 ----------

/** What one day master is to the other, read for a partner or for business. */
function godLine(purpose: Purpose, me: MatchPerson, other: MatchPerson, g: TenGod): MatchPoint {
  const head = `To ${me.name}, ${other.name}'s day master is ${TEN_GOD_EN[g]} ${g}`
  const male = me.chart.input.gender === 'male'
  if (purpose === 'love') {
    if (male && g === '正财') return good(`${head}, the textbook wife star for a man: steady care and a shared home.`, 10)
    if (male && g === '偏财') return good(`${head}, a wife star for a man: warm and generous, more freedom-loving.`, 6)
    if (!male && g === '正官') return good(`${head}, the textbook husband star for a woman: respect, order and commitment.`, 10)
    if (!male && g === '七杀') return good(`${head}, a husband star for a woman: strong attraction, with some pressure.`, 4)
    const general: Record<TenGod, MatchPoint> = {
      比肩: good(`${head}: equals and friends who understand each other.`, 3),
      劫财: hard(`${head}: equals who can compete, especially over money.`, 3),
      食神: good(`${head}: ${me.name} enjoys looking after ${other.name}.`, 3),
      伤官: hard(`${head}: ${me.name} tends to correct ${other.name}, which can sting.`, 3),
      偏财: good(`${head}: ${me.name} enjoys and manages the bond.`, 2),
      正财: good(`${head}: ${me.name} feels responsible for ${other.name}.`, 2),
      七杀: hard(`${head}: ${other.name} pushes ${me.name} hard.`, 4),
      正官: good(`${head}: ${other.name} brings order to ${me.name}'s life.`, 2),
      偏印: good(`${head}: ${other.name} understands ${me.name} in an unusual, intuitive way.`, 2),
      正印: good(`${head}: ${other.name} nurtures and protects ${me.name}.`, 6),
    }
    return general[g]
  }
  const work: Record<TenGod, MatchPoint> = {
    比肩: good(`${head}: equal partners with the same drive.`, 4),
    劫财: hard(`${head}: rivals over money and credit, so keep the accounts and roles clear.`, 5),
    食神: good(`${head}: ${me.name}'s ideas and skills feed ${other.name}'s work.`, 3),
    伤官: hard(`${head}: ${me.name} challenges ${other.name}'s way of doing things.`, 2),
    偏财: good(`${head}: ${me.name} can turn ${other.name}'s work into income, and leads.`, 6),
    正财: good(`${head}: ${me.name} can rely on ${other.name} for steady results.`, 6),
    七杀: hard(`${head}: ${other.name} drives ${me.name} hard, with pressure and deadlines.`, 2),
    正官: good(`${head}: ${other.name} brings structure and rules that ${me.name} follows.`, 4),
    偏印: good(`${head}: ${other.name} brings unusual know-how and backing.`, 3),
    正印: good(`${head}: ${other.name} backs, teaches and protects ${me.name}.`, 6),
  }
  return work[g]
}

/** Whether one chart's strongest elements are the ones the other chart needs. */
function elementSupply(me: MatchPerson, other: MatchPerson, need: { good: Element[]; bad: Element[] }, w: number, label: (e: Element) => string): MatchPoint | null {
  const top = weightedPoints(other.pillars).elements.sort((a, b) => b.points - a.points)[0].key
  if (need.good.includes(top)) return good(`${other.name}'s chart is rich in ${label(top)}, which ${me.name}'s chart needs: being together tops up what ${me.name} lacks.`, w)
  if (need.bad.includes(top)) return hard(`${other.name}'s chart is rich in ${label(top)}, which ${me.name}'s chart already has too much of: ${me.name} can feel crowded or drained.`, Math.round(w * 0.75))
  return null
}

export function baziMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose): ArtMatch {
  const pts: (MatchPoint | null)[] = []
  const da = dayStem(a)
  const db = dayStem(b)
  const k = pairKey(da, db)
  if (STEM_COMBINE.has(k)) pts.push(good(`The day masters ${da} and ${db} combine (天干五合, making ${STEM_COMBINE.get(k)}): a natural pull towards each other.`, byPurpose(purpose, 14, 8)))
  else if (STEM_CLASH.has(k)) pts.push(hard(`The day masters ${da} and ${db} clash (天干相沖): different instincts about how to act.`, 8))
  pts.push(godLine(purpose, a, b, tenGod(da, db)), godLine(purpose, b, a, tenGod(db, da)))
  const el = (e: Element) => `${e} ${ELEMENT_CN[e]}`
  pts.push(elementSupply(a, b, { good: a.strength.favourable, bad: a.strength.unfavourable }, 8, el), elementSupply(b, a, { good: b.strength.favourable, bad: b.strength.unfavourable }, 8, el))
  const dk = branchRelation(a.dayBranch, b.dayBranch)
  pts.push(branchPoint(dk, `Day branches ${a.dayBranch} and ${b.dayBranch} (${purpose === 'love' ? 'the spouse palace 夫妻宮, the most personal part of the chart' : 'how each of you is in private, day to day'}) ${BRANCH_WORDS[dk]}.`, byPurpose(purpose, 1, 0.5)))
  const yk = branchRelation(a.yearBranch, b.yearBranch)
  pts.push(branchPoint(yk, `Birth-year animals ${animal(a.yearBranch)} and ${animal(b.yearBranch)} ${BRANCH_WORDS[yk]}.`, 0.5))
  const points = pts.filter((p): p is MatchPoint => !!p)
  if (!points.length) points.push(note('No strong links or clashes between the two charts.'))
  return finish({ art: 'bazi', name: 'Bazi', native: '合婚', method: 'day masters, the useful elements each brings the other, and the day and year branches', points, purpose })
}

// ---------- Korean 궁합 ----------

const GROUP_KO: Partial<Record<BranchKind, string>> = { combine: '육합(六合)', trine: '삼합(三合)', clash: '충(沖)', wonjin: '원진(怨嗔)', punish: '형(刑)', harm: '해(害)', destroy: '파(破)', same: '같은 띠' }

function yongsinPoint(me: MatchPerson, mine: SajuChart, other: MatchPerson, theirs: SajuChart): MatchPoint | null {
  const top = [...theirs.elements].sort((x, y) => y.percent - x.percent)[0].element
  const y = mine.yongsin
  if (top === y.yongsin) return good(`${other.name}'s chart is strongest in ${elKo(top)}, ${me.name}'s 용신 (the element that helps most): a strong support.`, 10)
  if (top === y.huisin) return good(`${other.name}'s chart is strongest in ${elKo(top)}, ${me.name}'s 희신 (the helping element).`, 5)
  if (top === y.gisin) return hard(`${other.name}'s chart is strongest in ${elKo(top)}, ${me.name}'s 기신 (the element that works against): ${me.name} can feel worn down.`, 8)
  if (top === y.gusin) return hard(`${other.name}'s chart is strongest in ${elKo(top)}, ${me.name}'s 구신 (feeds what works against).`, 4)
  return null
}

const tti = (b: Branch) => `${BRANCH_KO[b]}(${b}) ${BRANCH_TTI[b]}띠`

export function sajuMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose): ArtMatch {
  const sa = sajuChart(a.chart)
  const sb = sajuChart(b.chart)
  const pts: (MatchPoint | null)[] = []
  // 겉궁합: the year animals, what other people see.
  const yk = branchRelation(a.yearBranch, b.yearBranch, true)
  const yw = { combine: 10, trine: 10, same: 2, clash: -10, wonjin: -10, punish: -5, harm: -5, destroy: -3, none: 0 }[yk]
  const ytext = `겉궁합 (the outer match, by birth-year animal): ${tti(a.yearBranch)} and ${tti(b.yearBranch)} ${yk === 'none' ? 'have no special link' : `are ${GROUP_KO[yk]}`}.`
  if (yw > 0) pts.push(good(ytext, yw))
  else if (yw < 0) pts.push(hard(ytext, -yw))
  else pts.push(note(ytext))
  // 속궁합: the day pillars, the inner match, as Korean Saju counts them.
  const dayOf = (c: SajuChart) => c.pillars.find((x) => x.key === 'day')!
  const da = dayOf(sa).stem
  const db = dayOf(sb).stem
  const dba = dayOf(sa).branch
  const dbb = dayOf(sb).branch
  if (STEM_COMBINE.has(pairKey(da, db))) pts.push(good(`속궁합 (the inner match, by day pillar): the day stems ${STEM_KO[da]}(${da}) and ${STEM_KO[db]}(${db}) form 천간합 (天干合), a close natural bond.`, byPurpose(purpose, 12, 6)))
  const dk = branchRelation(dba, dbb, true)
  const dw = { combine: 10, trine: 6, same: 2, clash: -10, wonjin: -8, punish: -5, harm: -4, destroy: -2, none: 0 }[dk] * byPurpose(purpose, 1, 0.5)
  if (dw) {
    const t = `속궁합: the day branches (${purpose === 'love' ? 'the spouse seat 배우자궁' : 'the private self'}) ${BRANCH_KO[dba]}(${dba}) and ${BRANCH_KO[dbb]}(${dbb}) are ${GROUP_KO[dk]}.`
    pts.push(dw > 0 ? good(t, dw) : hard(t, -dw))
  }
  pts.push(yongsinPoint(a, sa, b, sb), yongsinPoint(b, sb, a, sa))
  const points = pts.filter((p): p is MatchPoint => !!p)
  return finish({ art: 'saju', name: 'Korean', native: '궁합', method: '겉궁합 by the year animals, 속궁합 by the day pillars, and each person’s 용신', points, purpose })
}

// ---------- Nine Star Ki 相性 ----------

const REL_WORDS: Record<Relation, (a: string, b: string) => string> = {
  same: () => 'share an element (比和): easy and familiar, with the same blind spots',
  'supports-you': (a, b) => `are 相生, the best match in Nine Star Ki: ${b}'s element feeds ${a}'s`,
  'you-support': (a, b) => `are 相生, the best match in Nine Star Ki: ${a}'s element feeds ${b}'s`,
  'you-control': (a, b) => `are 相剋: ${a}'s element controls ${b}'s, so ${a} can dominate without meaning to`,
  'controls-you': (a, b) => `are 相剋: ${b}'s element controls ${a}'s, so ${a} can feel pressed`,
}

function starPoint(label: string, a: MatchPerson, sa: Star, b: MatchPerson, sb: Star, scale: number): MatchPoint {
  const r = relation(sa, sb)
  const text = `${label}: ${STARS[sa].ja} (${STARS[sa].en}) and ${STARS[sb].ja} (${STARS[sb].en}) ${REL_WORDS[r](a.name, b.name)}.`
  const w = r === 'same' ? 8 : r === 'supports-you' || r === 'you-support' ? 15 : -12
  return w > 0 ? good(text, Math.round(w * scale)) : hard(text, Math.round(-w * scale))
}

export function nineStarMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose): ArtMatch | null {
  if (!a.nineStar || !b.nineStar) return null
  const points = [
    starPoint('Main stars (本命星, how you meet the world)', a, a.nineStar.honmei, b, b.nineStar.honmei, 1),
    starPoint('Month stars (月命星, your inner nature)', a, a.nineStar.getsumei, b, b.nineStar.getsumei, byPurpose(purpose, 0.6, 0.4)),
  ]
  return finish({ art: 'ninestar', name: 'Nine Star Ki', native: '相性', method: 'the elements of the two main stars and the two month stars', points, purpose })
}

// ---------- Zi Wei 合盤 ----------

const HUA_EN = { 祿: 'blessing and money', 權: 'power', 科: 'reputation', 忌: 'trouble and worry' } as const
const KEY_PALACES: Record<Purpose, PalaceName[]> = { love: ['命宮', '夫妻', '福德', '子女'], business: ['命宮', '財帛', '官祿', '交友'] }

const yearStemOf = (p: MatchPerson): Stem => p.ziwei?.input.yearStem ?? lunarOf(p.birth.year, p.birth.month, p.birth.day).yearStem

/** The other person's birth-year 四化 flying into this chart's palaces. */
function flyIn(purpose: Purpose, me: MatchPerson, c: ZiweiChart, other: MatchPerson): MatchPoint[] {
  const stem = yearStemOf(other)
  const key = KEY_PALACES[purpose]
  const out: MatchPoint[] = []
  for (const h of huaOf(c, stem)) {
    if (h.pos < 0) continue
    const name = c.palaces[h.pos].name
    const inKey = key.includes(name)
    const where = `${me.name}'s ${name} palace (${PALACE_TEXT[name].en.toLowerCase()})`
    const text = `${other.name}'s birth-year stem ${stem} turns ${h.star} into 化${h.hua} (${HUA_EN[h.hua]}) in ${where}.`
    if (h.hua === '忌') {
      if (name === '命宮') out.push(hard(`${text} ${other.name} weighs on ${me.name} personally.`, 10))
      else if (inKey) out.push(hard(text, 8))
      else out.push(hard(text, 2))
    } else if (h.hua === '祿') out.push(good(inKey ? `${text} ${other.name} brings ${me.name} luck where it counts.` : text, inKey ? 10 : 3))
    else if (inKey) out.push(good(text, 4))
  }
  return out
}

export function ziweiMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose): ArtMatch | null {
  const ca = a.timeKnown ? a.ziwei : null
  const cb = b.timeKnown ? b.ziwei : null
  if (!ca && !cb) return null
  const points: MatchPoint[] = []
  if (ca) points.push(...flyIn(purpose, a, ca, b))
  if (cb) points.push(...flyIn(purpose, b, cb, a))
  if (ca && cb) {
    for (const [me, mine, other, theirs] of [[a, ca, b, cb], [b, cb, a, ca]] as const) {
      const theirMing = theirs.palaces[theirs.ming].branch
      const targets: PalaceName[] = purpose === 'love' ? ['夫妻'] : ['官祿', '財帛', '交友']
      const hit = mine.palaces.find((p) => p.branch === theirMing && targets.includes(p.name))
      if (hit) points.push(good(`${other.name}'s 命宮 sits on ${me.name}'s ${hit.name} palace (${PALACE_TEXT[hit.name].en.toLowerCase()}): ${other.name} is the kind of person ${me.name}'s chart looks for there.`, purpose === 'love' ? 8 : 5))
    }
  } else points.push(note(`Only ${ca ? a.name : b.name}'s birth time is known, so the stars are read one way only.`))
  return finish({ art: 'ziwei', name: 'Zi Wei', native: '合盤', method: 'each person’s birth-year 四化 flying into the other’s palaces', points, purpose })
}

// ---------- Feng shui: Eight Mansions Gua match ----------

const MANSION_WEIGHT: Record<Purpose, Record<MansionStar, number>> = {
  love: { yanNian: 18, shengQi: 12, tianYi: 10, fuWei: 8, huoHai: -8, liuSha: -10, wuGui: -12, jueMing: -18 },
  business: { shengQi: 18, yanNian: 10, tianYi: 10, fuWei: 8, huoHai: -8, liuSha: -8, wuGui: -12, jueMing: -18 },
}

export function fengShuiMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose): ArtMatch | null {
  if (!a.kua || !b.kua) return null
  const home = STARS[b.kua.kua].home
  const m = (Object.keys(a.kua.dirs) as MansionStar[]).find((k) => a.kua!.dirs[k] === home)!
  const mt = MANSION_TEXT[m]
  const w = MANSION_WEIGHT[purpose][m]
  const points: MatchPoint[] = []
  const text = `${a.name} is Gua ${a.kua.kua} and ${b.name} is Gua ${b.kua.kua}: they meet as ${mt.zh} (${mt.en}), the star of ${mt.text}.`
  points.push(w > 0 ? good(text, w) : hard(text, -w))
  const same = a.kua.group === b.kua.group
  points.push(same ? good(`Both are in the ${a.kua.group} group, so the same directions suit you both.`, 6) : hard(`${a.name} is in the ${a.kua.group} group and ${b.name} in the ${b.kua.group}: what suits one direction-wise rarely suits the other.`, 6))
  const shared = GOOD_MANSIONS.map((k) => a.kua!.dirs[k]).filter((d) => GOOD_MANSIONS.some((k) => b.kua!.dirs[k] === d))
  points.push(note(shared.length ? `Directions good for both of you (for a shared ${purpose === 'love' ? 'bed head or sofa' : 'desk or meeting seat'}): ${list(shared.map((d) => PALACE_EN[d]))}.` : 'No direction is good for both of you, so give each person their own best direction to face.'))
  return finish({ art: 'flyingstars', name: 'Feng shui', native: '八宅', method: 'the two Ming Gua numbers in the Eight Mansions', points, purpose })
}

export { branchRelation, yearStemOf }
