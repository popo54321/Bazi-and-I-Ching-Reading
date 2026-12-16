// The maths behind the Today page: what day and minute it is at a place, and
// how every art's rated time slots add up across the day.
import type { ArtDay, TimeSlot } from '../../calendar/gooddays/types.ts'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import { artWeight } from '../../calendar/gooddays/agree.ts'
import { combineRow, purposeBoost, slotRatingOf, SLOT_SCORE, type ArtScore, type PurposeLike, type TraditionId } from '../../core/agree/index.ts'
import { ART_BASE } from '../../arts/registry.ts'
import { tr, type Lang } from '../../i18n/lang.ts'

export { nowIn } from '../../core/time/index.ts'

/** The slot a minute of the day falls in. */
export const slotAt = (slots: TimeSlot[] | undefined, minute: number): TimeSlot | undefined => slots?.find((s) => minute >= s.from && minute < s.to)

/** How many arts call a stretch good and poor: the least and most within it. */
export interface Tally {
  good: [number, number]
  poor: [number, number]
  /** The traditions split on this stretch (strong views both ways that cancel out): drawn half and half. */
  split?: boolean
}

/** Who the hours are combined for: the person (for the half weights), the purpose and the user's tradition. */
export interface HourOptions {
  person?: GdPerson | null
  purpose?: PurposeLike | null
  own?: TraditionId | null
}

const range = ([lo, hi]: [number, number], to: string) => (lo === hi ? `${lo}` : `${lo} ${to} ${hi}`)

/** A stretch's count in words: "2 of 8 arts good, 3 poor". */
export const tallyLabel = (t: Tally, n: number, lang: Lang = 'en'): string =>
  tr(
    {
      en: `${range(t.good, 'to')} of ${n} arts good, ${range(t.poor, 'to')} poor`,
      th: `ดี ${range(t.good, 'ถึง')} จาก ${n} ศาสตร์ ไม่ดี ${range(t.poor, 'ถึง')}`,
    },
    lang,
  )

/**
 * Every art's slots laid over each other. The day is cut wherever any art's
 * slot changes, and each piece is combined by the same rule as the day
 * (core/agree): each art's hour counts +2 good, 0 fair, −2 poor, averaged
 * within its tradition, then across traditions (the purpose's traditions and the
 * user's own counting double). Good and Very good make a good stretch, Avoid a
 * poor one, Mixed a fair one; Split is fair, marked split. Neighbouring pieces
 * with the same rating are joined into one stretch.
 */
export function combinedSlots(arts: ArtDay[], lang: Lang = 'en', opts: HourOptions = {}): (TimeSlot & Tally)[] {
  const withSlots = arts.filter((a) => a.slots?.length)
  const n = withSlots.length
  if (!n) return []
  const cuts = new Set<number>([0, 1440])
  for (const a of withSlots) for (const s of a.slots!) cuts.add(Math.max(0, Math.min(1440, s.from))).add(Math.max(0, Math.min(1440, s.to)))
  const points = [...cuts].sort((x, y) => x - y)
  const out: (TimeSlot & Tally)[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i]
    const to = points[i + 1]
    if (to <= from) continue
    let good = 0
    let poor = 0
    const scores: ArtScore[] = []
    for (const a of withSlots) {
      const r = slotAt(a.slots, from)?.rating
      if (r === 'good') good++
      else if (r === 'poor') poor++
      if (r) scores.push({ art: a.art, tradition: ART_BASE[a.art].tradition, score: SLOT_SCORE[r], ...artWeight(a.art, opts.person ?? null) })
    }
    const row = combineRow(scores, { own: opts.own, boost: purposeBoost(opts.purpose) })
    const rating = slotRatingOf(row.verdict)
    const split = row.verdict === 'split'
    const last = out[out.length - 1]
    if (last && last.rating === rating && !!last.split === split) {
      last.to = to
      last.good = [Math.min(last.good[0], good), Math.max(last.good[1], good)]
      last.poor = [Math.min(last.poor[0], poor), Math.max(last.poor[1], poor)]
      continue
    }
    out.push({ from, to, rating, good: [good, good], poor: [poor, poor], label: '', ...(split ? { split } : {}) })
  }
  for (const s of out) {
    s.label = tallyLabel(s, n, lang)
  }
  return out
}

/** The next good stretch that starts at or after a minute (the one running now counts). */
export function nextGood(slots: TimeSlot[], minute: number): TimeSlot | undefined {
  return slots.find((s) => s.rating === 'good' && s.to > minute)
}
