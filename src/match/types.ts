// Shared types and helpers for the Compatibility page: two people compared in each art.
import type { GdPerson } from '../calendar/gooddays/person.ts'
import type { NameEntry } from '../arts/numerology/names.ts'
import { EN } from './words.ts'
import type { MatchWords } from './words.types.ts'
import type { MatchTone } from '../core/tone/index.ts'
import type { ArtId } from '../arts/ids.ts'
import type { Bond, Purpose, Topic } from './kinds.ts'
import type { MatchTopic } from '../core/agree/types.ts'

export type { Bond, Purpose, Topic } from './kinds.ts'

export const PURPOSES: Purpose[] = ['love', 'business', 'coworker', 'friend', 'parent', 'siblings']
export const bondOf = (p: Purpose): Bond => (p === 'love' ? 'love' : p === 'business' || p === 'coworker' ? 'work' : 'kin')
/** A weight for a couple, for people who work together, and halfway between for family and friends. */
export const byPurpose = (purpose: Purpose, love: number, business: number) => {
  const b = bondOf(purpose)
  return b === 'love' ? love : b === 'work' ? business : (love + business) / 2
}
export const isPurpose = (x: unknown): x is Purpose => PURPOSES.includes(x as Purpose)
export type { MatchTone } from '../core/tone/index.ts'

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
  /** What the point is about when the arts are combined by topic (talking, money, family, passion). */
  about?: MatchTopic[]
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
  /**
   * The match topic by topic, −2 to +2, from the points tagged with each topic (their weights
   * added up, every 6 points one step); missing: no view. A one-mood art (`mood`) gives its
   * whole verdict to every topic and counts half.
   */
  topics?: Partial<Record<MatchTopic, number>>
  mood?: boolean
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))

export const good = (text: string, weight: number): MatchPoint => ({ tone: 'good', text, weight })
export const hard = (text: string, weight: number, topic?: Topic): MatchPoint => ({ tone: 'hard', text, weight: -Math.abs(weight), ...(topic ? { topic } : {}) })
export const note = (text: string): MatchPoint => ({ tone: 'note', text, weight: 0 })
/** Tags a point with the match topics it is about. */
export const on = (p: MatchPoint, ...about: MatchTopic[]): MatchPoint => ({ ...p, about })

/** An art's overall score (0 to 100) on the −2 to +2 scale: 50 is 0, every 10 points one step. */
export const overallScore = (score: number) => Math.max(-2, Math.min(2, Math.round((score - 50) / 5) / 2))

/** The topics from the tagged points: their weights added up, every 6 points one step, within ±2. */
export function topicsOf(points: MatchPoint[]): Partial<Record<MatchTopic, number>> {
  const sum: Partial<Record<MatchTopic, number>> = {}
  for (const p of points) if (p.tone !== 'note') for (const t of p.about ?? []) sum[t] = (sum[t] ?? 0) + p.weight
  return Object.fromEntries(Object.entries(sum).map(([t, v]) => [t, Math.max(-2, Math.min(2, Math.round(((v as number) / 6) * 2) / 2))]))
}

/** Adds the everyday words and the art's term to a point. */
export const say = (p: MatchPoint, plain: string, term = ''): MatchPoint => ({ ...p, plain, ...(term ? { term } : {}) })

/** The usual reading of a score: good from 60, hard at 40 or below. */
const toneOf = (score: number): MatchTone => (score >= 60 ? 'good' : score <= 40 ? 'hard' : 'mixed')

/** Builds an art's result from its points: 50 plus the weights, kept within 0 to 100. The headline comes from the word set. */
export function finish(art: Omit<ArtMatch, 'score' | 'tone' | 'headline'> & { headline?: string; purpose: Purpose; score?: number; tone?: MatchTone }, w: MatchWords = EN): ArtMatch {
  const score = art.score ?? clamp(50 + art.points.reduce((s, p) => s + p.weight, 0))
  const tone = art.tone ?? toneOf(score)
  const { purpose, ...rest } = art
  const topics = art.topics ?? (art.mood ? undefined : topicsOf(art.points))
  return { ...rest, score, tone, headline: art.headline ?? w.headline[tone][purpose], ...(topics ? { topics } : {}) }
}
