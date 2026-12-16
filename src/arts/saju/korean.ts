// Korean readings of the Bazi building blocks, as used in Korean 명리학 (命理學).
// The chart itself comes from the shared Bazi engine; this file only names things the Korean way.
import { BRANCHES, STEMS, type Branch, type Element, type Stem, type TenGod } from '../../core/ganzhi/index.ts'

export const STEM_KO: Record<Stem, string> = { 甲: '갑', 乙: '을', 丙: '병', 丁: '정', 戊: '무', 己: '기', 庚: '경', 辛: '신', 壬: '임', 癸: '계' }
export const BRANCH_KO: Record<Branch, string> = { 子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사', 午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해' }
/** Korean zodiac animal (띠). */
export const BRANCH_TTI: Record<Branch, string> = { 子: '쥐', 丑: '소', 寅: '호랑이', 卯: '토끼', 辰: '용', 巳: '뱀', 午: '말', 未: '양', 申: '원숭이', 酉: '닭', 戌: '개', 亥: '돼지' }

export const ELEMENT_KO: Record<Element, string> = { Wood: '목', Fire: '화', Earth: '토', Metal: '금', Water: '수' }
export const ELEMENT_HANJA: Record<Element, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' }

/** 십성 (ten gods). Korean usage prefers 편관 to 칠살 and writes the traditional Hanja. */
export const TEN_GOD_KO: Record<TenGod, { ko: string; hanja: string; en: string }> = {
  比肩: { ko: '비견', hanja: '比肩', en: 'Companion' },
  劫财: { ko: '겁재', hanja: '劫財', en: 'Rival' },
  食神: { ko: '식신', hanja: '食神', en: 'Eating God (talent)' },
  伤官: { ko: '상관', hanja: '傷官', en: 'Hurting Officer (expression)' },
  偏财: { ko: '편재', hanja: '偏財', en: 'Indirect Wealth' },
  正财: { ko: '정재', hanja: '正財', en: 'Direct Wealth' },
  七杀: { ko: '편관', hanja: '偏官', en: 'Seven Killings (pressure)' },
  正官: { ko: '정관', hanja: '正官', en: 'Direct Officer' },
  偏印: { ko: '편인', hanja: '偏印', en: 'Indirect Resource' },
  正印: { ko: '정인', hanja: '正印', en: 'Direct Resource' },
}

/** The five groups of ten gods. */
export const GROUP_KO = { Companion: '비겁', Output: '식상', Wealth: '재성', Influence: '관성', Resource: '인성' } as const

/** 12운성 (twelve life stages), keyed by the shared engine's simplified names. */
export const STAGE_KO: Record<string, { ko: string; hanja: string; en: string; power: number }> = {
  长生: { ko: '장생', hanja: '長生', en: 'Birth', power: 3 },
  沐浴: { ko: '목욕', hanja: '沐浴', en: 'Bathing', power: 2 },
  冠带: { ko: '관대', hanja: '冠帶', en: 'Cap and belt', power: 3 },
  临官: { ko: '건록', hanja: '建祿', en: 'Coming of age', power: 4 },
  帝旺: { ko: '제왕', hanja: '帝旺', en: 'Peak', power: 4 },
  衰: { ko: '쇠', hanja: '衰', en: 'Decline', power: 2 },
  病: { ko: '병', hanja: '病', en: 'Sickness', power: 1 },
  死: { ko: '사', hanja: '死', en: 'Death', power: 1 },
  墓: { ko: '묘', hanja: '墓', en: 'Tomb (storehouse)', power: 1 },
  绝: { ko: '절', hanja: '絕', en: 'Severance', power: 0 },
  胎: { ko: '태', hanja: '胎', en: 'Conception', power: 1 },
  养: { ko: '양', hanja: '養', en: 'Nurture', power: 2 },
}

/** 지장간 by 월률분야 (月律分野), the Korean standard: 여기 / 중기 / 정기 with the days each rules after the month's solar term. */
export interface HiddenKo {
  stem: Stem
  role: '여기' | '중기' | '정기'
  days: number
}
const H = (...xs: [Stem, number][]): HiddenKo[] =>
  xs.map(([stem, days], i) => ({ stem, days, role: i === xs.length - 1 ? '정기' : i === 0 ? '여기' : '중기' }))
export const JIJANGGAN: Record<Branch, HiddenKo[]> = {
  子: H(['壬', 10], ['癸', 20]),
  丑: H(['癸', 9], ['辛', 3], ['己', 18]),
  寅: H(['戊', 7], ['丙', 7], ['甲', 16]),
  卯: H(['甲', 10], ['乙', 20]),
  辰: H(['乙', 9], ['癸', 3], ['戊', 18]),
  巳: H(['戊', 7], ['庚', 7], ['丙', 16]),
  午: H(['丙', 10], ['己', 9], ['丁', 11]),
  未: H(['丁', 9], ['乙', 3], ['己', 18]),
  申: H(['戊', 7], ['壬', 7], ['庚', 16]),
  酉: H(['庚', 10], ['辛', 20]),
  戌: H(['辛', 9], ['丁', 3], ['戊', 18]),
  亥: H(['戊', 7], ['甲', 7], ['壬', 16]),
}
/** A branch's 정기 (main hidden stem). */
export const mainQi = (b: Branch): Stem => JIJANGGAN[b][JIJANGGAN[b].length - 1].stem

export const ko = (s: Stem | Branch): string => (STEMS as readonly string[]).includes(s) ? STEM_KO[s as Stem] : BRANCH_KO[s as Branch]
/** "갑술(甲戌)" */
export const gzKo = (stem: Stem, branch: Branch): string => `${STEM_KO[stem]}${BRANCH_KO[branch]}(${stem}${branch})`
/** "신(辛)" */
export const charKo = (c: Stem | Branch): string => `${ko(c)}(${c})`
export const godKo = (g: TenGod): string => `${TEN_GOD_KO[g].ko}(${TEN_GOD_KO[g].hanja})`
export const stageKo = (s: string): string => `${STAGE_KO[s].ko}(${STAGE_KO[s].hanja})`
export const elKo = (e: Element): string => `${ELEMENT_KO[e]}(${ELEMENT_HANJA[e]})`

export const branchIndex = (b: Branch): number => BRANCHES.indexOf(b)
export const branchAt = (i: number): Branch => BRANCHES[((i % 12) + 12) % 12]
