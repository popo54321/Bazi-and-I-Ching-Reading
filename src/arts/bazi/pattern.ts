// The chart pattern (格局), set by the month branch.
import { BRANCH_INFO, TEN_GOD_EN, tenGod, type TenGod } from '../../core/ganzhi/index.ts'
import type { SimplePillar } from './pillars.ts'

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
