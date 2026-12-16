// Shared types and helpers for the Compatibility page: two people compared in each art.
import type { GdPerson } from '../calendar/gooddays/person'
import type { NameEntry } from '../arts/numerology/names'
import { EN, type MatchWords } from './words'
import type { MatchTone } from '../core/tone'
import type { ArtId } from '../arts/types'

/**
 * What the two people are to each other. Each art weighs its rules differently for each.
 * love: partner or marriage; business: business partners; coworker: colleague or boss;
 * friend; parent: parent and child; siblings: brothers and sisters.
 */
export type Purpose = 'love' | 'business' | 'coworker' | 'friend' | 'parent' | 'siblings'
export const PURPOSES: Purpose[] = ['love', 'business', 'coworker', 'friend', 'parent', 'siblings']
/** The broad kind of bond: a couple, people who work together, or family and friends. */
export type Bond = 'love' | 'work' | 'kin'
export const bondOf = (p: Purpose): Bond => (p === 'love' ? 'love' : p === 'business' || p === 'coworker' ? 'work' : 'kin')
/** A weight for a couple, for people who work together, and halfway between for family and friends. */
export const byPurpose = (purpose: Purpose, love: number, business: number) => {
  const b = bondOf(purpose)
  return b === 'love' ? love : b === 'work' ? business : (love + business) / 2
}
export const isPurpose = (x: unknown): x is Purpose => PURPOSES.includes(x as Purpose)
export type { MatchTone } from '../core/tone'
/** What a hard point is about, so the advice can group the arts' warnings and say what to do. */
export type Topic = 'talk' | 'money' | 'pressure' | 'temper' | 'change' | 'plans' | 'space' | 'worry' | 'home' | 'luck' | 'health' | 'pace' | 'feelings'

export interface MatchPerson extends GdPerson {
  /** The names saved on the Numerology page, when there are any. */
  names?: NameEntry
}

export interface MatchPoint {
  /** 'note' explains without moving the score. */
  tone: 'good' | 'hard' | 'note'
  text: string
  /** Points added to (or taken from) the art's score of 50. */
  weight: number
  /** For a hard point: what it is about. */
  topic?: Topic
  /** The same point in everyday words, for the screen (plainView.ts). The text stays as it was, for "Copy for Claude". */
  plain?: string
  /** The art's own words for the point, shown after the plain words in small grey type. */
  term?: string
}

export interface ArtMatch {
  art: ArtId
  name: string
  native: string
  /** 0 to 100; 50 is neither helped nor hindered. */
  score: number
  tone: MatchTone
  /** One line: the art's verdict. */
  headline: string
  points: MatchPoint[]
  /** What the art compared, in a few words. */
  method: string
}

export const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const good = (text: string, weight: number): MatchPoint => ({ tone: 'good', text, weight })
export const hard = (text: string, weight: number, topic?: Topic): MatchPoint => ({ tone: 'hard', text, weight: -Math.abs(weight), ...(topic ? { topic } : {}) })
export const note = (text: string): MatchPoint => ({ tone: 'note', text, weight: 0 })
/** Adds the everyday words and the art's term to a point. */
export const say = (p: MatchPoint, plain: string, term = ''): MatchPoint => ({ ...p, plain, ...(term ? { term } : {}) })

/** The usual reading of a score: good from 60, hard at 40 or below. */
export const toneOf = (score: number): MatchTone => (score >= 60 ? 'good' : score <= 40 ? 'hard' : 'mixed')

/** Builds an art's result from its points: 50 plus the weights, kept within 0 to 100. The headline comes from the word set. */
export function finish(art: Omit<ArtMatch, 'score' | 'tone' | 'headline'> & { headline?: string; purpose: Purpose; score?: number; tone?: MatchTone }, w: MatchWords = EN): ArtMatch {
  const score = art.score ?? clamp(50 + art.points.reduce((s, p) => s + p.weight, 0))
  const tone = art.tone ?? toneOf(score)
  const { purpose, ...rest } = art
  return { ...rest, score, tone, headline: art.headline ?? w.headline[tone][purpose] }
}
