// The "net of the arts against a third" rules: arts that say good, less those
// that say bad, measured against a third of the arts. Each page has its own
// rounding, kept exactly as it was (docs/architecture.md, PR 6).
import type { Grade, MatchTone, SlotRating, Tone } from './words.ts'

/** Year ahead's month: the bar is a third of the arts with a view, rounded up, at least 1; neutral when none has a view. */
export function monthNetTone(good: number, hard: number, rated: number): Tone {
  if (!rated) return 'neutral'
  const bar = Math.max(1, Math.ceil(rated / 3))
  const net = good - hard
  return net >= bar ? 'good' : net <= -bar ? 'hard' : 'mixed'
}

/** Compatibility overall: the bar is a third of all the arts read, rounded up, at least 1. */
export function matchNetTone(good: number, hard: number, total: number): MatchTone {
  const bar = Math.max(1, Math.ceil(total / 3))
  const net = good - hard
  return net >= bar ? 'good' : net <= -bar ? 'hard' : 'mixed'
}

/**
 * Good days and Today for several arts: Excellent when two thirds (rounded up)
 * agree and at most one says avoid; Good when the net reaches a third with no
 * rounding; Fair when it is not below zero; else Avoid.
 */
export function dayNetGrade(agree: number, against: number, n: number): Grade {
  const net = agree - against
  return agree >= Math.ceil((2 * n) / 3) && against <= 1 ? 'Excellent' : net >= n / 3 ? 'Good' : net >= 0 ? 'Fair' : 'Avoid'
}

/** Today's combined hours: the net as a fraction of the arts with hours, good at a third or more, poor at minus a third or less. */
export function slotNetRating(good: number, poor: number, n: number): SlotRating {
  const net = (good - poor) / n
  return net >= 1 / 3 ? 'good' : net <= -1 / 3 ? 'poor' : 'fair'
}
