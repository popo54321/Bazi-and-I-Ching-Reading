// The four palaces of a Bazi chart: Conception (胎元), Breath (胎息), Life (命宮) and Body (身宮).
import { BRANCHES, STEMS, type Branch, type Stem } from '../../core/ganzhi/index.ts'
import type { PillarKey, SimplePillar } from './pillars.ts'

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
