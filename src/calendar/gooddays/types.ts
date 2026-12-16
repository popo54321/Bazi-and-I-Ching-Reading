// Shared types for the Good days finder across every art.
import { getLang, type Lang, type Tr } from '../../i18n/lang'
import type { Purpose } from '../goodDays'
import type { Almanac } from '../almanac'
import type { GdPerson } from './person'

export type ArtId = 'bazi' | 'thai' | 'western' | 'ninestar' | 'saju' | 'numerology' | 'flyingstars' | 'ziwei' | 'vedic'
export type Grade = 'Excellent' | 'Good' | 'Fair' | 'Avoid'
export type YMD = { year: number; month: number; day: number }

export interface Place {
  name: string
  latitude: number
  longitude: number
  timeZone: string
}

export type SlotRating = 'good' | 'fair' | 'poor'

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
}

/** One art's verdict on one day. */
export interface ArtDay {
  art: ArtId
  score: number
  grade: Grade
  reasons: string[]
  warnings: string[]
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
}

export const ART_NAMES: Record<ArtId, { name: string; native: string; method: string }> = {
  bazi: { name: 'Chinese', native: '擇日', method: 'Chinese almanac and your Bazi chart' },
  thai: { name: 'Thai', native: 'ฤกษ์', method: 'Thai day rules and your ทักษา' },
  western: { name: 'Western', native: '☉ ☽', method: 'electional astrology' },
  ninestar: { name: 'Japanese', native: '六曜 九星', method: 'Japanese almanac days and Nine Star Ki' },
  saju: { name: 'Korean', native: '택일', method: 'Korean almanac and your Saju' },
  numerology: { name: 'Numerology', native: '1–9', method: 'Personal and Universal Day numbers' },
  flyingstars: { name: 'Feng shui', native: '玄空飛星', method: 'daily Flying Star, officer and afflicted directions' },
  ziwei: { name: 'Zi Wei', native: '紫微', method: 'day palace and day-stem 四化 in your chart' },
  vedic: { name: 'Hindu', native: 'मुहूर्त', method: 'muhurta from the panchang' },
}

/** The art names above in Thai, for the views (Export keeps the English). */
export const ART_NAMES_TH: Record<ArtId, string> = {
  bazi: 'จีน',
  thai: 'ไทย',
  western: 'ตะวันตก',
  ninestar: 'ญี่ปุ่น',
  saju: 'เกาหลี',
  numerology: 'เลขศาสตร์',
  flyingstars: 'ฮวงจุ้ย',
  ziwei: 'จื่อเวย',
  vedic: 'ฮินดู',
}

/** An art's short name in the language shown. */
export const artNameIn = (a: ArtId, lang: Lang = getLang()): string => (lang === 'th' ? ART_NAMES_TH[a] : ART_NAMES[a].name)

export const ART_ORDER: ArtId[] = ['bazi', 'thai', 'western', 'ninestar', 'saju', 'numerology', 'flyingstars', 'ziwei', 'vedic']

export const GRADE_POINTS: Record<Grade, number> = { Excellent: 3, Good: 2, Fair: 1, Avoid: -2 }

/** A grade from a score: blocked days are Avoid whatever the score. */
export function gradeOf(score: number, blocked: boolean, cut: [number, number, number]): Grade {
  if (blocked) return 'Avoid'
  return score >= cut[0] ? 'Excellent' : score >= cut[1] ? 'Good' : score >= cut[2] ? 'Fair' : 'Avoid'
}

export const round1 = (n: number) => Math.round(n * 10) / 10
export const pad2 = (n: number) => String(n).padStart(2, '0')
export const hm = (minutes: number) => `${pad2(Math.floor((((minutes % 1440) + 1440) % 1440) / 60))}:${pad2(((Math.round(minutes) % 60) + 60) % 60)}`

/** Minimal builder for an ArtDay: collect points, reasons and warnings. */
export class Tally {
  score = 0
  blocked = false
  reasons: string[] = []
  warnings: string[] = []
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
  }
  done(art: ArtId, cut: [number, number, number], extra: Partial<ArtDay> = {}): ArtDay {
    return { art, score: this.blocked ? -99 : round1(this.score), grade: gradeOf(this.score, this.blocked, cut), reasons: this.reasons, warnings: this.warnings, ...extra }
  }
}

export const DAY_FROM = 7 * 60
export const DAY_TO = 21 * 60

/** The slots that fall in waking hours, clipped to 07:00 to 21:00. */
export function wakingSlots(slots: TimeSlot[]): TimeSlot[] {
  return slots
    .filter((s) => s.to > DAY_FROM && s.from < DAY_TO)
    .map((s) => ({ ...s, from: Math.max(s.from, DAY_FROM), to: Math.min(s.to, DAY_TO) }))
}
