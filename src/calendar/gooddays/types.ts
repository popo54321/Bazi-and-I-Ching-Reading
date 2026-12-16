// Shared types for the Good days finder across every art.
import { getLang, type Lang, type Tr } from '../../i18n/lang.ts'
import type { Purpose } from '../purposes.ts'
import type { Almanac } from '../../core/almanac/almanac.ts'
import type { GdPerson } from './person.ts'
import { WAKING, pad2, type Place, type YMD } from '../../core/time/index.ts'
import { ART_BASE, ORDER } from '../../arts/base.ts'
import type { ArtId } from '../../arts/ids.ts'
import type { Grade, SlotRating } from '../../core/tone/index.ts'

export type { Place, YMD } from '../../core/time/index.ts'

export type { Grade, SlotRating } from '../../core/tone/index.ts'

/** One stretch of the day in an art's own hour system, rated for the purpose. */
export interface TimeSlot {
  /** Minutes after local midnight, 0 to 1440. A stretch that crosses midnight is split in two. */
  from: number
  to: number
  rating: SlotRating
  /** The art's name for the stretch, e.g. "午 Horse hour", "Day watch 3", "Hour of Venus". */
  label: string
  /** Why it is rated so, in a few plain words. */
  note?: string
  /** What this kind of hour is good for, in plain words (hourUse.ts). */
  use?: Tr
  /** All arts together: the traditions split on this stretch (drawn half and half). */
  split?: boolean
}

/** One art's verdict on one day. */
export interface ArtDay {
  art: ArtId
  score: number
  grade: Grade
  reasons: string[]
  warnings: string[]
  /**
   * The warnings the art treats as a ban for this purpose (the day is then Avoid whatever else it
   * says): a firm don't when the arts are combined (core/agree). Among `warnings` too.
   */
  bans?: string[]
  /** Best time of day, where the art has one, in plain words. */
  best?: string
  /**
   * The whole day broken into the art's own time slots, each rated for the
   * purpose, in time order from 00:00 to 24:00. Missing when the art has no
   * hour system; then slotsNote says why.
   */
  slots?: TimeSlot[]
  /** A plain note on the breakdown: what the slots are, or why there are none. */
  slotsNote?: string
  /** The Chinese almanac for the day (Chinese art only), for the detail view. */
  almanac?: Almanac
}

export interface DayCtx {
  date: YMD
  iso: string
  /** 0 Sunday … 6 Saturday. */
  weekday: number
  purpose: Purpose
  person: GdPerson | null
  place: Place
  /** Pick the best time between 07:00 and 21:00 (slots still cover the whole day). */
  daytimeOnly: boolean
  /** The language the reasons, notes and labels are written in (default English). */
  lang?: Lang
  /** Plain words for the Good days screen, with the art's terms kept apart (term.ts). Off for calendar files, Export and Today. */
  plain?: boolean
}

/** Each art's Good days name, native name and method, from the registry. */
export const ART_NAMES = Object.fromEntries(
  ORDER.info.map((id) => [id, { name: ART_BASE[id].names.short.en, native: ART_BASE[id].names.native, method: ART_BASE[id].names.method }]),
) as Record<ArtId, { name: string; native: string; method: string }>

/** The art names above in Thai, for the views (Export keeps the English). */
export const ART_NAMES_TH = Object.fromEntries(ORDER.info.map((id) => [id, ART_BASE[id].names.short.th])) as Record<ArtId, string>

/** An art's short name in the language shown. */
export const artNameIn = (a: ArtId, lang: Lang = getLang()): string => (lang === 'th' ? ART_NAMES_TH[a] : ART_NAMES[a].name)

export const ART_ORDER: ArtId[] = [...ORDER.info]

export const GRADE_POINTS: Record<Grade, number> = { Excellent: 3, Good: 2, Fair: 1, Avoid: -2 }

/** A grade from a score: blocked days are Avoid whatever the score. */
function gradeOf(score: number, blocked: boolean, cut: [number, number, number]): Grade {
  if (blocked) return 'Avoid'
  return score >= cut[0] ? 'Excellent' : score >= cut[1] ? 'Good' : score >= cut[2] ? 'Fair' : 'Avoid'
}

export const round1 = (n: number) => Math.round(n * 10) / 10
export const hm = (minutes: number) => `${pad2(Math.floor((((minutes % 1440) + 1440) % 1440) / 60))}:${pad2(((Math.round(minutes) % 60) + 60) % 60)}`

/** Minimal builder for an ArtDay: collect points, reasons and warnings. */
export class Tally {
  score = 0
  blocked = false
  reasons: string[] = []
  warnings: string[] = []
  bans: string[] = []
  good(points: number, text: string) {
    this.score += points
    this.reasons.push(text)
  }
  bad(points: number, text: string) {
    this.score -= points
    this.warnings.push(text)
  }
  block(text: string) {
    this.blocked = true
    this.warnings.push(text)
    this.bans.push(text)
  }
  done(art: ArtId, cut: [number, number, number], extra: Partial<ArtDay> = {}): ArtDay {
    return { art, score: this.blocked ? -99 : round1(this.score), grade: gradeOf(this.score, this.blocked, cut), reasons: this.reasons, warnings: this.warnings, ...(this.bans.length ? { bans: this.bans } : {}), ...extra }
  }
}

/** The slots that fall in waking hours, clipped to 07:00 to 21:00. */
export function wakingSlots(slots: TimeSlot[]): TimeSlot[] {
  return slots
    .filter((s) => s.to > WAKING.from && s.from < WAKING.to)
    .map((s) => ({ ...s, from: Math.max(s.from, WAKING.from), to: Math.min(s.to, WAKING.to) }))
}
