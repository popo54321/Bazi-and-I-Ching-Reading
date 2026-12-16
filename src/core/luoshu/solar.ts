// The solar year and month of a moment (the year starts at 立春), which pick the year and
// month boards. No React.
import { Solar } from 'lunar-typescript'
import { dateAtOffset } from '../time/index.ts'

const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'

/** Solar year and month (1 = 寅 month) of a moment, by the exact solar terms. */
export function solarYearMonth(ms: number): { year: number; month: number; yearBranch: string; monthBranch: string } {
  const t = dateAtOffset(ms, 8)
  const l = Solar.fromYmdHms(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes(), 0).getLunar()
  const yg = l.getYearInGanZhiExact()
  const mid = Solar.fromYmd(t.getUTCFullYear(), 7, 1).getLunar().getYearInGanZhiExact()
  const year = yg === mid ? t.getUTCFullYear() : t.getUTCFullYear() - 1
  const mb = l.getMonthZhiExact()
  return { year, month: ((BRANCHES.indexOf(mb) - 2 + 12) % 12) + 1, yearBranch: yg[1], monthBranch: mb }
}
