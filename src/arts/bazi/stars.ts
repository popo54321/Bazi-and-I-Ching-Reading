// Symbolic stars (神煞) and the void branches (空亡, Kong Wang) of a Bazi chart.
import { BRANCHES, STEMS, type Branch, type Stem } from '../../core/ganzhi/index.ts'
import type { PillarKey, SimplePillar } from './pillars.ts'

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
