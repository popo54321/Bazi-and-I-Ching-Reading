// Shared types for the Good days finder across every art.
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

/** One art's verdict on one day. */
export interface ArtDay {
  art: ArtId
  score: number
  grade: Grade
  reasons: string[]
  warnings: string[]
  /** Best time of day, where the art has one, in plain words. */
  best?: string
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
  /** Only suggest times between 07:00 and 21:00. */
  daytimeOnly: boolean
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
