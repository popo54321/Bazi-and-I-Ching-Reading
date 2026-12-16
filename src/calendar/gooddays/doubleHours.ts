// The twelve Chinese double hours (時辰) laid over the civil day, for the Good days scorers that
// split a day into them (Bazi, Korean Saju, Zi Wei and Flying Stars).
import { BRANCHES, type Branch } from '../../core/ganzhi/index.ts'

/** One piece of a double hour inside the civil day. */
export interface HourPiece {
  branch: Branch
  from: number
  to: number
  /** -1 the unit began the evening before, 1 it runs on past midnight (the late 子 hour), 0 wholly inside the day. */
  part: -1 | 0 | 1
}

/**
 * The twelve double hours laid over the civil day, 子 first. `shift` moves every boundary
 * by that many minutes (0 gives the clock hours 23:00–01:00, 01:00–03:00 …). The unit that
 * crosses midnight comes back as two pieces, one at each end.
 */
export function doubleHours(shift = 0): HourPiece[] {
  const out: HourPiece[] = []
  for (let k = -2; k <= 13; k++) {
    const start = k * 120 - 60 + shift
    const from = Math.max(0, start)
    const to = Math.min(1440, start + 120)
    if (to <= from) continue
    out.push({ branch: BRANCHES[((k % 12) + 12) % 12], from, to, part: start < 0 ? -1 : start + 120 > 1440 ? 1 : 0 })
  }
  return out
}
