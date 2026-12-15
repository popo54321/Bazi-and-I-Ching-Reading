// Deeper chart analysis shared by the chart page and the Claude export:
// Ten Gods proportions, Day Master strength, favourable elements, symbolic stars,
// interactions inside the natal chart, Kong Wang and the Ming Gua (life trigram).
// Pure functions of the pillars, so the export can rebuild them from text.
import {
  BRANCHES,
  BRANCH_INFO,
  CONTROLS,
  ELEMENTS,
  GENERATES,
  STEMS,
  STEM_INFO,
  TEN_GOD_EN,
  tenGod,
  type Branch,
  type Element,
  type Stem,
  type TenGod,
} from './ganzhi'
import {
  DESTRUCTION,
  DIRECTIONAL,
  PUNISHMENT,
  SELF_PUNISH,
  SIX_CLASH,
  SIX_COMBINE,
  SIX_HARM,
  STEM_CLASH,
  STEM_COMBINE,
  THREE_HARMONY,
  pairKey,
} from '../calendar/interactions'

export type PillarKey = 'year' | 'month' | 'day' | 'hour'
export interface SimplePillar {
  key: PillarKey
  stem: Stem
  branch: Branch
}

// ---------- Weighted strength (10-point scheme) ----------
// Each stem scores 10. Each branch scores 10, shared among its hidden stems
// (one stem 10; two stems 7/3; three stems 6/3/1). The month branch counts double,
// because it sets the season. This is a widely used teaching scheme and the one
// the bazi.fengshuix.com chart uses, so results line up with it.

export const HIDDEN_SHARE: Record<number, number[]> = { 1: [10], 2: [7, 3], 3: [6, 3, 1] }

export const TEN_GODS: TenGod[] = ['比肩', '劫财', '食神', '伤官', '偏财', '正财', '七杀', '正官', '偏印', '正印']

export type Structure = 'Companion' | 'Output' | 'Wealth' | 'Influence' | 'Resource'
export const STRUCTURE_OF: Record<TenGod, Structure> = {
  比肩: 'Companion',
  劫财: 'Companion',
  食神: 'Output',
  伤官: 'Output',
  偏财: 'Wealth',
  正财: 'Wealth',
  七杀: 'Influence',
  正官: 'Influence',
  偏印: 'Resource',
  正印: 'Resource',
}
export const STRUCTURE_ZH: Record<Structure, string> = {
  Companion: '比劫',
  Output: '食傷',
  Wealth: '財',
  Influence: '官殺',
  Resource: '印',
}
export const STRUCTURES: Structure[] = ['Companion', 'Output', 'Wealth', 'Influence', 'Resource']

export interface Score<K extends string> {
  key: K
  points: number
  percent: number
}

const pct = (n: number, total: number) => (total ? Math.round((n / total) * 10000) / 100 : 0)

export function weightedPoints(pillars: SimplePillar[]) {
  const dm = pillars.find((p) => p.key === 'day')!.stem
  const gods = Object.fromEntries(TEN_GODS.map((g) => [g, 0])) as Record<TenGod, number>
  const elements = Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as Record<Element, number>
  const add = (stem: Stem, pts: number) => {
    // The Day Master counts as a Friend of itself.
    gods[tenGod(dm, stem)] += pts
    elements[STEM_INFO[stem].element] += pts
  }
  for (const p of pillars) {
    add(p.stem, 10)
    const hidden = BRANCH_INFO[p.branch].hidden
    const mult = p.key === 'month' ? 2 : 1
    hidden.forEach((h, i) => add(h, HIDDEN_SHARE[hidden.length][i] * mult))
  }
  const total = Object.values(gods).reduce((a, b) => a + b, 0)
  const structures = Object.fromEntries(STRUCTURES.map((s) => [s, 0])) as Record<Structure, number>
  for (const g of TEN_GODS) structures[STRUCTURE_OF[g]] += gods[g]
  return {
    total,
    tenGods: TEN_GODS.map((g) => ({ key: g, points: gods[g], percent: pct(gods[g], total) })).sort((a, b) => b.points - a.points),
    structures: STRUCTURES.map((s) => ({ key: s, points: structures[s], percent: pct(structures[s], total) })),
    elements: ELEMENTS.map((e) => ({ key: e, points: elements[e], percent: pct(elements[e], total) })),
  }
}

// ---------- Day Master strength and favourable elements ----------

export const STRENGTH_NOTE =
  'Strength uses the 10-point scheme with the month branch doubled, and the season decides close calls. Masters weigh more factors (roots, combinations that transform, climate), so read this as a strong first opinion.'

export type StrengthLabel = 'Very strong' | 'Strong' | 'Balanced' | 'Weak' | 'Very weak'

export interface StrengthResult {
  label: StrengthLabel
  /** Share of points that support the Day Master (Companion + Resource). */
  supportPercent: number
  /** Month branch element and how it relates to the Day Master. */
  season: { branch: Branch; element: Element; supports: boolean; state: '旺' | '相' | '休' | '囚' | '死' }
  favourable: Element[]
  unfavourable: Element[]
  reasoning: string[]
}

function seasonState(dmEl: Element, seasonEl: Element): StrengthResult['season']['state'] {
  if (dmEl === seasonEl) return '旺'
  if (GENERATES[seasonEl] === dmEl) return '相'
  if (GENERATES[dmEl] === seasonEl) return '休'
  if (CONTROLS[dmEl] === seasonEl) return '囚'
  return '死'
}

const generatorOf = (e: Element) => ELEMENTS.find((x) => GENERATES[x] === e)!
const controllerOf = (e: Element) => ELEMENTS.find((x) => CONTROLS[x] === e)!

export function dayMasterStrength(pillars: SimplePillar[]): StrengthResult {
  const day = pillars.find((p) => p.key === 'day')!
  const month = pillars.find((p) => p.key === 'month')!
  const dmEl = STEM_INFO[day.stem].element
  const w = weightedPoints(pillars)
  const s = Object.fromEntries(w.structures.map((x) => [x.key, x.points])) as Record<Structure, number>
  const support = s.Companion + s.Resource
  const supportPercent = pct(support, w.total)
  const seasonEl = BRANCH_INFO[month.branch].element
  const state = seasonState(dmEl, seasonEl)
  const seasonSupports = state === '旺' || state === '相'

  let label: StrengthLabel
  if (supportPercent >= 80) label = 'Very strong'
  else if (supportPercent >= 55) label = 'Strong'
  else if (supportPercent > 45) label = seasonSupports ? 'Strong' : 'Weak'
  else if (supportPercent > 20) label = 'Weak'
  else label = 'Very weak'
  // A borderline score is called by the season; say so.
  const reasoning = [
    `Supporting points (Companion and Resource) are ${supportPercent}% of the chart.`,
    `The month branch ${month.branch} is ${seasonEl}, so the Day Master is ${state} in its season${seasonSupports ? ' (supported)' : ' (not supported)'}.`,
  ]
  if (supportPercent > 45 && supportPercent < 55) reasoning.push('The score is close to even, so the season decides the call.')

  const resource = generatorOf(dmEl)
  const output = GENERATES[dmEl]
  const wealth = CONTROLS[dmEl]
  const influence = controllerOf(dmEl)
  let favourable: Element[]
  let unfavourable: Element[]
  const strongSide = label === 'Strong' || label === 'Very strong'
  if (strongSide) {
    if (s.Resource > s.Companion) {
      // Too much Resource: Wealth breaks it, Output drains the Day Master.
      // Influence would feed the Resource, so it is unhelpful here.
      favourable = [wealth, output]
      unfavourable = [resource, dmEl, influence]
      reasoning.push(`Resource (${resource}) is the main source of strength, so ${wealth} (Wealth) to control it comes first, then ${output} (Output) to release it. ${influence} would feed the ${resource}, so it counts against.`)
    } else {
      favourable = [influence, output, wealth]
      unfavourable = [dmEl, resource]
      reasoning.push(`Companions (${dmEl}) are the main source of strength, so ${influence} (Influence) to discipline them comes first, then ${output} and ${wealth}.`)
    }
  } else {
    const drains = [
      { el: output, pts: s.Output },
      { el: wealth, pts: s.Wealth },
      { el: influence, pts: s.Influence },
    ].sort((a, b) => b.pts - a.pts)
    if (drains[0].el === wealth) {
      favourable = [dmEl, resource]
      reasoning.push(`Wealth (${wealth}) is the heaviest drain, so Companions (${dmEl}) to share the load come first, then ${resource}.`)
    } else {
      favourable = [resource, dmEl]
      reasoning.push(`${drains[0].el} is the heaviest drain, so Resource (${resource}) to support the Day Master comes first, then ${dmEl}.`)
    }
    unfavourable = drains.map((d) => d.el)
  }
  if (label === 'Very strong' || label === 'Very weak')
    reasoning.push('At this extreme some schools read a Follow (從格) chart, which reverses the favourable elements. Treat the list as a first guide.')

  return { label, supportPercent, season: { branch: month.branch, element: seasonEl, supports: seasonSupports, state }, favourable, unfavourable, reasoning }
}

// ---------- Symbolic stars (神煞) ----------
// Stem-based stars are looked up from the Day stem and the Year stem; branch-based
// stars from the Year branch and the Day branch, as in most classical texts.

export interface StarHit {
  zh: string
  en: string
  /** Pillar the star falls in. */
  pillar: PillarKey
  branch: Branch
  /** Pillar it was looked up from. */
  from: PillarKey
  meaning: string
}

const map = (o: Record<string, string>) => o as Record<string, string>
const NOBLEMAN = map({ 甲: '丑未', 戊: '丑未', 庚: '丑未', 乙: '子申', 己: '子申', 丙: '亥酉', 丁: '亥酉', 辛: '寅午', 壬: '巳卯', 癸: '巳卯' })
const TAIJI = map({ 甲: '子午', 乙: '子午', 丙: '卯酉', 丁: '卯酉', 戊: '辰戌丑未', 己: '辰戌丑未', 庚: '寅亥', 辛: '寅亥', 壬: '巳申', 癸: '巳申' })
const WENCHANG = map({ 甲: '巳', 乙: '午', 丙: '申', 丁: '酉', 戊: '申', 己: '酉', 庚: '亥', 辛: '子', 壬: '寅', 癸: '卯' })
const LU = map({ 甲: '寅', 乙: '卯', 丙: '巳', 丁: '午', 戊: '巳', 己: '午', 庚: '申', 辛: '酉', 壬: '亥', 癸: '子' })
const YANGREN = map({ 甲: '卯', 乙: '辰', 丙: '午', 丁: '未', 戊: '午', 己: '未', 庚: '酉', 辛: '戌', 壬: '子', 癸: '丑' })
const HONGYAN = map({ 甲: '午', 乙: '申', 丙: '寅', 丁: '未', 戊: '辰', 己: '辰', 庚: '戌', 辛: '酉', 壬: '子', 癸: '申' })
const GOLDEN_CARRIAGE = map({ 甲: '辰', 乙: '巳', 丙: '未', 丁: '申', 戊: '未', 己: '申', 庚: '戌', 辛: '亥', 壬: '丑', 癸: '寅' })

const XUETANG = map({ 甲: '亥', 乙: '午', 丙: '寅', 丁: '酉', 戊: '寅', 己: '酉', 庚: '巳', 辛: '子', 壬: '申', 癸: '卯' })
const GUOYIN = map({ 甲: '戌', 乙: '亥', 丙: '丑', 丁: '寅', 戊: '丑', 己: '寅', 庚: '辰', 辛: '巳', 壬: '未', 癸: '申' })
const FUXING = map({ 甲: '寅子', 乙: '丑亥', 丙: '子戌', 丁: '酉', 戊: '申', 己: '未', 庚: '午', 辛: '巳', 壬: '辰', 癸: '卯' })
const TIANDE: Record<Branch, string> = { 寅: '丁', 卯: '申', 辰: '壬', 巳: '辛', 午: '亥', 未: '甲', 申: '癸', 酉: '寅', 戌: '丙', 亥: '乙', 子: '巳', 丑: '庚' }
const YUEDE = { fire: '丙', water: '壬', wood: '甲', metal: '庚' } as const
const ZAISHA = { water: '午', fire: '子', metal: '卯', wood: '酉' } as const

// Branch-group stars keyed by the trine (三合) the reference branch belongs to.
const TRINE: Record<Branch, 'water' | 'fire' | 'metal' | 'wood'> = {
  申: 'water', 子: 'water', 辰: 'water',
  寅: 'fire', 午: 'fire', 戌: 'fire',
  巳: 'metal', 酉: 'metal', 丑: 'metal',
  亥: 'wood', 卯: 'wood', 未: 'wood',
}
const BY_TRINE: Record<string, Record<'water' | 'fire' | 'metal' | 'wood', Branch>> = {
  桃花: { water: '酉', fire: '卯', metal: '午', wood: '子' },
  驛馬: { water: '寅', fire: '申', metal: '亥', wood: '巳' },
  華蓋: { water: '辰', fire: '戌', metal: '丑', wood: '未' },
  將星: { water: '子', fire: '午', metal: '酉', wood: '卯' },
  劫煞: { water: '巳', fire: '亥', metal: '寅', wood: '申' },
  亡神: { water: '亥', fire: '巳', metal: '申', wood: '寅' },
}
const SEASON_GROUP = (b: Branch) => (['亥', '子', '丑'].includes(b) ? 0 : ['寅', '卯', '辰'].includes(b) ? 1 : ['巳', '午', '未'].includes(b) ? 2 : 3)
const GUCHEN: Branch[] = ['寅', '巳', '申', '亥']
const GUASU: Branch[] = ['戌', '丑', '辰', '未']

export const STAR_INFO: Record<string, { en: string; meaning: string }> = {
  天乙貴人: { en: 'Nobleman', meaning: 'Helpful people appear when needed.' },
  太極貴人: { en: 'Tai Ji Nobleman', meaning: 'Interest in philosophy, religion and deep study.' },
  文昌: { en: 'Intelligence', meaning: 'Good with study, writing and exams.' },
  祿神: { en: 'Prosperity', meaning: 'Steady income and self-reliance.' },
  羊刃: { en: 'Sword (Goat Blade)', meaning: 'Strong drive and courage; can be rash.' },
  紅艷: { en: 'Red Blossom', meaning: 'Charm and romantic appeal.' },
  金輿: { en: 'Golden Carriage', meaning: 'Comfort, a good partner and support.' },
  桃花: { en: 'Peach Blossom', meaning: 'Charm, popularity and romance.' },
  驛馬: { en: 'Travelling Horse', meaning: 'Travel, moves and change.' },
  華蓋: { en: 'Canopy (Art)', meaning: 'Artistic, spiritual, likes solitude.' },
  將星: { en: 'General', meaning: 'Leadership and authority.' },
  劫煞: { en: 'Robbing', meaning: 'Sudden loss or competition; act with care.' },
  亡神: { en: 'Death God', meaning: 'Scheming or hidden worries; keep plans careful.' },
  孤辰: { en: 'Solitary', meaning: 'Independent; can feel alone.' },
  寡宿: { en: 'Lonesome', meaning: 'Self-contained; relationships take effort.' },
  天德貴人: { en: 'Heavenly Virtue', meaning: 'Protection; trouble tends to resolve itself.' },
  月德貴人: { en: 'Monthly Virtue', meaning: 'Kindness returned; quiet protection.' },
  天醫: { en: 'Heavenly Doctor', meaning: 'Aptitude for healing, care and medicine.' },
  紅鸞: { en: 'Red Phoenix', meaning: 'Romance and marriage luck.' },
  天喜: { en: 'Heavenly Happiness', meaning: 'Celebrations, good news and romance.' },
  學堂: { en: 'Study Hall', meaning: 'Learning comes easily; scholarly.' },
  國印貴人: { en: 'National Seal', meaning: 'Authority, trust and official roles.' },
  福星貴人: { en: 'Fortune Star', meaning: 'Comfort and blessings in daily life.' },
  災煞: { en: 'Disaster', meaning: 'Accidents or sudden trouble; take care.' },
  天羅地網: { en: 'Heaven and Earth Net', meaning: 'Feeling caught or delayed; patience pays.' },
  魁罡: { en: 'Kui Gang', meaning: 'Strong-willed, decisive, a natural leader.' },
  陰差陽錯: { en: 'Yin Yang Mismatch', meaning: 'Relationships or family ties need extra care.' },
  十惡大敗: { en: 'Ten Evils Big Defeat', meaning: 'Money from family may slip away; build your own.' },
  孤鸞: { en: 'Lonely Phoenix', meaning: 'Marriage needs patience and give and take.' },
  金神: { en: 'Golden God', meaning: 'Bold and sharp; best with Fire in the chart.' },
  日德: { en: 'Day Virtue', meaning: 'Kind nature and good conduct.' },
}

export function symbolicStars(pillars: SimplePillar[]): StarHit[] {
  const hits: StarHit[] = []
  const byKey = Object.fromEntries(pillars.map((p) => [p.key, p])) as Partial<Record<PillarKey, SimplePillar>>
  const push = (zh: string, targets: string, from: PillarKey) => {
    for (const p of pillars) if (targets.includes(p.branch)) hits.push({ zh, en: STAR_INFO[zh].en, pillar: p.key, branch: p.branch, from, meaning: STAR_INFO[zh].meaning })
  }
  for (const from of ['day', 'year'] as const) {
    const st = byKey[from]!.stem
    push('天乙貴人', NOBLEMAN[st], from)
    push('太極貴人', TAIJI[st], from)
    push('文昌', WENCHANG[st], from)
  }
  const dm = byKey.day!.stem
  push('祿神', LU[dm], 'day')
  push('羊刃', YANGREN[dm], 'day')
  push('紅艷', HONGYAN[dm], 'day')
  push('金輿', GOLDEN_CARRIAGE[dm], 'day')
  for (const from of ['year', 'day'] as const) {
    const ref = byKey[from]!.branch
    for (const [zh, table] of Object.entries(BY_TRINE)) {
      const target = table[TRINE[ref]]
      for (const p of pillars) if (p.key !== from && p.branch === target) hits.push({ zh, en: STAR_INFO[zh].en, pillar: p.key, branch: p.branch, from, meaning: STAR_INFO[zh].meaning })
    }
  }
  const any = (zh: string, from: PillarKey, test: (p: SimplePillar) => boolean) => {
    for (const p of pillars) if (test(p)) hits.push({ zh, en: STAR_INFO[zh].en, pillar: p.key, branch: p.branch, from, meaning: STAR_INFO[zh].meaning })
  }
  push('學堂', XUETANG[dm], 'day')
  for (const from of ['day', 'year'] as const) {
    const st = byKey[from]!.stem
    push('國印貴人', GUOYIN[st], from)
    push('福星貴人', FUXING[st], from)
  }
  // Month-branch virtues: the target can be a stem or a branch.
  const mb = byKey.month!.branch
  const td = TIANDE[mb]
  any('天德貴人', 'month', (p) => p.stem === td || p.branch === td)
  const yd = YUEDE[TRINE[mb]]
  any('月德貴人', 'month', (p) => p.stem === yd)
  const doctor = BRANCHES[(BRANCHES.indexOf(mb) + 11) % 12]
  any('天醫', 'month', (p) => p.key !== 'month' && p.branch === doctor)
  const yb0 = byKey.year!.branch
  const hongluan = BRANCHES[(15 - BRANCHES.indexOf(yb0)) % 12]
  const tianxi = BRANCHES[(BRANCHES.indexOf(hongluan) + 6) % 12]
  any('紅鸞', 'year', (p) => p.key !== 'year' && p.branch === hongluan)
  any('天喜', 'year', (p) => p.key !== 'year' && p.branch === tianxi)
  for (const from of ['year', 'day'] as const) {
    const target = ZAISHA[TRINE[byKey[from]!.branch]]
    any('災煞', from, (p) => p.key !== from && p.branch === target)
  }
  const branchesIn = new Set(pillars.map((p) => p.branch))
  if (branchesIn.has('戌') && branchesIn.has('亥')) any('天羅地網', 'day', (p) => p.branch === '戌' || p.branch === '亥')
  if (branchesIn.has('辰') && branchesIn.has('巳')) any('天羅地網', 'day', (p) => p.branch === '辰' || p.branch === '巳')
  // Day-pillar stars
  const dp = byKey.day!.stem + byKey.day!.branch
  const dayStar = (zh: string, list: string[]) => {
    if (list.includes(dp)) hits.push({ zh, en: STAR_INFO[zh].en, pillar: 'day', branch: byKey.day!.branch, from: 'day', meaning: STAR_INFO[zh].meaning })
  }
  dayStar('魁罡', ['庚辰', '庚戌', '壬辰', '壬戌', '戊戌'])
  dayStar('陰差陽錯', ['丙子', '丁丑', '戊寅', '辛卯', '壬辰', '癸巳', '丙午', '丁未', '戊申', '辛酉', '壬戌', '癸亥'])
  dayStar('十惡大敗', ['甲辰', '乙巳', '丙申', '丁亥', '戊戌', '己丑', '庚辰', '辛巳', '壬申', '癸亥'])
  dayStar('孤鸞', ['乙巳', '丁巳', '辛亥', '戊申', '甲寅', '壬子', '丙午', '戊午'])
  dayStar('日德', ['甲寅', '丙辰', '戊辰', '庚辰', '壬戌'])
  for (const p of pillars)
    if ((p.key === 'day' || p.key === 'hour') && ['乙丑', '己巳', '癸酉'].includes(p.stem + p.branch))
      hits.push({ zh: '金神', en: STAR_INFO['金神'].en, pillar: p.key, branch: p.branch, from: p.key, meaning: STAR_INFO['金神'].meaning })

  const yb = byKey.year!.branch
  const g = SEASON_GROUP(yb)
  for (const p of pillars) {
    if (p.key === 'year') continue
    if (p.branch === GUCHEN[g]) hits.push({ zh: '孤辰', en: STAR_INFO['孤辰'].en, pillar: p.key, branch: p.branch, from: 'year', meaning: STAR_INFO['孤辰'].meaning })
    if (p.branch === GUASU[g]) hits.push({ zh: '寡宿', en: STAR_INFO['寡宿'].en, pillar: p.key, branch: p.branch, from: 'year', meaning: STAR_INFO['寡宿'].meaning })
  }
  return hits
}

// ---------- Kong Wang (空亡, void branches) ----------

export function kongWang(stem: Stem, branch: Branch): [Branch, Branch] {
  const s = STEMS.indexOf(stem)
  const b = BRANCHES.indexOf(branch)
  const xunStart = (b - s + 12) % 12 // branch paired with 甲 in this decade
  return [BRANCHES[(xunStart + 10) % 12], BRANCHES[(xunStart + 11) % 12]]
}

// ---------- Interactions inside the natal chart ----------

export interface NatalRelation {
  zh: string
  en: string
  pillars: PillarKey[]
  detail: string
  tone: 'harmony' | 'tension' | 'mixed'
}

export function natalInteractions(pillars: SimplePillar[]): NatalRelation[] {
  const out: NatalRelation[] = []
  for (let i = 0; i < pillars.length; i++)
    for (let j = i + 1; j < pillars.length; j++) {
      const a = pillars[i]
      const b = pillars[j]
      const both: PillarKey[] = [a.key, b.key]
      const sk = pairKey(a.stem, b.stem)
      if (STEM_COMBINE.has(sk)) out.push({ zh: '天干合', en: 'Stem combination', pillars: both, detail: `${a.stem}${b.stem} combine (${STEM_COMBINE.get(sk)})`, tone: 'harmony' })
      if (STEM_CLASH.has(sk)) out.push({ zh: '天干沖', en: 'Stem clash', pillars: both, detail: `${a.stem}${b.stem} clash`, tone: 'tension' })
      const bk = pairKey(a.branch, b.branch)
      if (SIX_COMBINE.has(bk)) out.push({ zh: '六合', en: 'Six combination', pillars: both, detail: `${a.branch}${b.branch} combine (${SIX_COMBINE.get(bk)})`, tone: 'harmony' })
      if (SIX_CLASH.has(bk)) out.push({ zh: '六沖', en: 'Clash', pillars: both, detail: `${a.branch}${b.branch} clash`, tone: 'tension' })
      if (SIX_HARM.has(bk)) out.push({ zh: '六害', en: 'Harm', pillars: both, detail: `${a.branch}${b.branch} harm`, tone: 'tension' })
      if (DESTRUCTION.has(bk)) out.push({ zh: '六破', en: 'Destruction', pillars: both, detail: `${a.branch}${b.branch} destruction`, tone: 'tension' })
      if (PUNISHMENT.has(bk)) out.push({ zh: '刑', en: 'Punishment', pillars: both, detail: `${a.branch}${b.branch} punishment (${PUNISHMENT.get(bk)})`, tone: 'tension' })
      if (a.branch === b.branch && SELF_PUNISH.has(a.branch)) out.push({ zh: '自刑', en: 'Self-punishment', pillars: both, detail: `${a.branch}${b.branch} self-punishment`, tone: 'tension' })
    }
  for (const [groups, zh, en] of [
    [THREE_HARMONY, '三合', 'Three harmony'],
    [DIRECTIONAL, '三會', 'Directional combination'],
  ] as const) {
    for (const [trio, element] of groups) {
      const at = trio.map((t) => pillars.filter((p) => p.branch === t).map((p) => p.key))
      const present = at.filter((x) => x.length).length
      if (present === 3) out.push({ zh, en, pillars: [...new Set(at.flat())], detail: `${trio.join('')} complete ${element} frame`, tone: 'harmony' })
      else if (zh === '三合' && present === 2 && at[1].length)
        out.push({ zh: '半合', en: 'Half three harmony', pillars: at.flat(), detail: `${trio.filter((_, i) => at[i].length).join('')} half ${element} frame`, tone: 'harmony' })
    }
  }
  // Three-way punishments
  for (const trio of [['寅', '巳', '申'], ['丑', '戌', '未']] as Branch[][]) {
    const at = trio.map((t) => pillars.filter((p) => p.branch === t).map((p) => p.key))
    if (at.every((x) => x.length)) out.push({ zh: '三刑', en: 'Full punishment', pillars: at.flat(), detail: `${trio.join('')} complete punishment`, tone: 'tension' })
  }
  return out
}

// ---------- Ming Gua (命卦, life trigram) ----------

export interface MingGua {
  number: number
  trigram: string
  group: 'East' | 'West'
  /** The trigram's own direction (伏位). */
  direction: string
  /** Best direction for wealth and health (生氣). */
  bestDirection: string
}

const GUA: Record<number, { trigram: string; direction: string; best: string }> = {
  1: { trigram: '坎 Kan', direction: 'North', best: 'South-east' },
  2: { trigram: '坤 Kun', direction: 'South-west', best: 'North-east' },
  3: { trigram: '震 Zhen', direction: 'East', best: 'South' },
  4: { trigram: '巽 Xun', direction: 'South-east', best: 'North' },
  6: { trigram: '乾 Qian', direction: 'North-west', best: 'West' },
  7: { trigram: '兌 Dui', direction: 'West', best: 'North-west' },
  8: { trigram: '艮 Gen', direction: 'North-east', best: 'South-west' },
  9: { trigram: '離 Li', direction: 'South', best: 'East' },
}

/** `baziYear` is the Gregorian year whose Start of Spring began the birth year. */
export function mingGua(baziYear: number, gender: 'male' | 'female'): MingGua {
  const r = ((baziYear % 9) + 9) % 9
  let n = gender === 'male' ? (11 - r) % 9 : (r + 4) % 9
  if (n === 0) n = 9
  if (n === 5) n = gender === 'male' ? 2 : 8
  const g = GUA[n]
  return { number: n, trigram: g.trigram, group: [1, 3, 4, 9].includes(n) ? 'East' : 'West', direction: g.direction, bestDirection: g.best }
}

/** Gregorian year of a year pillar, the nearest one at or before `approxYear`. */
export function yearOfPillar(stem: Stem, branch: Branch, approxYear: number): number {
  for (let y = approxYear; y > approxYear - 60; y--) {
    if (STEMS[(((y - 4) % 10) + 10) % 10] === stem && BRANCHES[(((y - 4) % 12) + 12) % 12] === branch) return y
  }
  return approxYear
}

// ---------- Chart pattern (格局) ----------
// The month branch sets the pattern. A hidden stem of the month branch that is
// also revealed as a stem decides it (main qi first); otherwise the main qi does.

export interface Pattern {
  zh: string
  en: string
  tenGod: TenGod | null
  revealed: boolean
  detail: string
}

const PATTERN_ZH: Record<TenGod, string> = {
  比肩: '建祿格', 劫财: '羊刃格', 食神: '食神格', 伤官: '傷官格', 偏财: '偏財格',
  正财: '正財格', 七杀: '七殺格', 正官: '正官格', 偏印: '偏印格', 正印: '正印格',
}

export function chartPattern(pillars: SimplePillar[]): Pattern {
  const day = pillars.find((p) => p.key === 'day')!
  const month = pillars.find((p) => p.key === 'month')!
  const dm = day.stem
  const others = pillars.filter((p) => p.key !== 'day').map((p) => p.stem)
  const hidden = BRANCH_INFO[month.branch].hidden
  const mainGod = tenGod(dm, hidden[0])
  if (mainGod === '比肩' || mainGod === '劫财') {
    const zh = mainGod === '比肩' ? '建祿格' : '羊刃格'
    return { zh, en: mainGod === '比肩' ? 'Prosperity (Jian Lu) pattern' : 'Sword (Yang Ren) pattern', tenGod: mainGod, revealed: false, detail: `The month branch ${month.branch} holds the Day Master's own element, so the pattern is ${zh}.` }
  }
  const revealed = hidden.find((h) => others.includes(h) && !['比肩', '劫财'].includes(tenGod(dm, h)))
  const stem = revealed ?? hidden[0]
  const g = tenGod(dm, stem)
  return {
    zh: PATTERN_ZH[g],
    en: `${TEN_GOD_EN[g]} pattern`,
    tenGod: g,
    revealed: !!revealed,
    detail: revealed
      ? `${stem} in the month branch ${month.branch} is revealed as a stem, so the chart takes the ${TEN_GOD_EN[g]} pattern (${PATTERN_ZH[g]}).`
      : `No month-branch stem is revealed, so the main qi ${stem} gives the ${TEN_GOD_EN[g]} pattern (${PATTERN_ZH[g]}).`,
  }
}

// ---------- Everything together ----------

export interface ChartAnalysis {
  scheme: string
  totalPoints: number
  tenGods: (Score<TenGod> & { en: string })[]
  structures: Score<Structure>[]
  elements: Score<Element>[]
  strength: StrengthResult
  pattern: Pattern
  stars: StarHit[]
  kongWang: { byDay: [Branch, Branch]; byYear: [Branch, Branch]; hits: { pillar: PillarKey; branch: Branch; by: 'day' | 'year' }[] }
  interactions: NatalRelation[]
  selfSitting: { pillar: PillarKey; stage: string }[]
  mingGua?: MingGua
}

export function analyseChart(pillars: SimplePillar[], opts: { gender?: 'male' | 'female' | 'unspecified'; birthYear?: number; lifeStage?: (s: Stem, b: Branch) => string } = {}): ChartAnalysis {
  const w = weightedPoints(pillars)
  const day = pillars.find((p) => p.key === 'day')!
  const year = pillars.find((p) => p.key === 'year')!
  const byDay = kongWang(day.stem, day.branch)
  const byYear = kongWang(year.stem, year.branch)
  const hits: ChartAnalysis['kongWang']['hits'] = []
  for (const p of pillars) {
    if (p.key !== 'day' && byDay.includes(p.branch)) hits.push({ pillar: p.key, branch: p.branch, by: 'day' })
    if (p.key !== 'year' && byYear.includes(p.branch)) hits.push({ pillar: p.key, branch: p.branch, by: 'year' })
  }
  let gua: MingGua | undefined
  if (opts.birthYear && (opts.gender === 'male' || opts.gender === 'female')) gua = mingGua(yearOfPillar(year.stem, year.branch, opts.birthYear), opts.gender)
  return {
    scheme: 'Stems 10 points each; each branch 10 points shared by its hidden stems (6/3/1, 7/3 or 10); month branch doubled.',
    totalPoints: w.total,
    tenGods: w.tenGods.map((g) => ({ ...g, en: TEN_GOD_EN[g.key] })),
    structures: w.structures,
    elements: w.elements,
    strength: dayMasterStrength(pillars),
    pattern: chartPattern(pillars),
    stars: symbolicStars(pillars),
    kongWang: { byDay, byYear, hits },
    interactions: natalInteractions(pillars),
    selfSitting: opts.lifeStage ? pillars.map((p) => ({ pillar: p.key, stage: opts.lifeStage!(p.stem, p.branch) })) : [],
    mingGua: gua,
  }
}

// ---------- Palaces: Conception (胎元), Breath (胎息), Life (命宮), Body (身宮) ----------

export interface Palace {
  zh: string
  en: string
  pillar: string
  naYin: string
  meaning: string
}

const MONTH_ORDER: Branch[] = ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑']
const STEM_COMBO: Record<Stem, Stem> = { 甲: '己', 己: '甲', 乙: '庚', 庚: '乙', 丙: '辛', 辛: '丙', 丁: '壬', 壬: '丁', 戊: '癸', 癸: '戊' }
const BRANCH_COMBO: Record<Branch, Branch> = { 子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯', 辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午' }

/** Stem of a branch in a year, by the Five Tigers rule (五虎遁). `pos` is 1 for 寅 … 12 for 丑. */
function tigerStem(yearStem: Stem, pos: number): Stem {
  let g = (STEMS.indexOf(yearStem) + 1) * 2 + pos
  while (g > 10) g -= 10
  return STEMS[g - 1]
}

export function palaces(pillars: SimplePillar[], naYinOf: (gz: string) => string): Palace[] {
  const k = Object.fromEntries(pillars.map((p) => [p.key, p])) as Partial<Record<PillarKey, SimplePillar>>
  const year = k.year!
  const month = k.month!
  const day = k.day!
  const out: Palace[] = []
  const add = (zh: string, en: string, pillar: string, meaning: string) => out.push({ zh, en, pillar, naYin: naYinOf(pillar), meaning })
  const ty = STEMS[(STEMS.indexOf(month.stem) + 1) % 10] + BRANCHES[(BRANCHES.indexOf(month.branch) + 3) % 12]
  add('胎元', 'Conception Palace', ty, 'Roots and inherited constitution; read as a fifth pillar for health and family background.')
  add('胎息', 'Breath Palace', STEM_COMBO[day.stem] + BRANCH_COMBO[day.branch], 'The hidden partner of the day pillar; inner life and private self.')
  if (k.hour) {
    const m = MONTH_ORDER.indexOf(month.branch) + 1
    const hm = MONTH_ORDER.indexOf(k.hour.branch) + 1
    let off = m + hm
    off = (off >= 14 ? 26 : 14) - off
    add('命宮', 'Life Palace', tigerStem(year.stem, off) + MONTH_ORDER[off - 1], 'Core destiny and the setting of your life; how others see you.')
    const hz = BRANCHES.indexOf(k.hour.branch) + 1
    let so = m + hz
    if (so > 12) so -= 12
    add('身宮', 'Body Palace', tigerStem(year.stem, so) + MONTH_ORDER[so - 1], 'Later life and what you build through your own effort.')
  }
  return out
}
