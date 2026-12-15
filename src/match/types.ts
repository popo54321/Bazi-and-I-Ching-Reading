// Shared types and helpers for the Compatibility page: two people compared in each art.
import type { GdPerson } from '../calendar/gooddays/person'
import type { ArtId } from '../calendar/gooddays/types'
import type { NameEntry } from '../systems/numerology/names'

/** A partner (love, marriage) or a business match. Each art weighs its rules differently for each. */
export type Purpose = 'love' | 'business'
export type MatchTone = 'good' | 'mixed' | 'hard'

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
export const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const good = (text: string, weight: number): MatchPoint => ({ tone: 'good', text, weight })
export const hard = (text: string, weight: number): MatchPoint => ({ tone: 'hard', text, weight: -Math.abs(weight) })
export const note = (text: string): MatchPoint => ({ tone: 'note', text, weight: 0 })

/** The usual reading of a score: good from 60, hard at 40 or below. */
export const toneOf = (score: number): MatchTone => (score >= 60 ? 'good' : score <= 40 ? 'hard' : 'mixed')

const HEADLINE: Record<MatchTone, Record<Purpose, string>> = {
  good: { love: 'A good match', business: 'A good working match' },
  mixed: { love: 'Some ease, some effort', business: 'Workable with clear roles' },
  hard: { love: 'A demanding match', business: 'A hard working match' },
}

/** Builds an art's result from its points: 50 plus the weights, kept within 0 to 100. */
export function finish(art: Omit<ArtMatch, 'score' | 'tone' | 'headline'> & { headline?: string; purpose: Purpose; score?: number; tone?: MatchTone }): ArtMatch {
  const score = art.score ?? clamp(50 + art.points.reduce((s, p) => s + p.weight, 0))
  const tone = art.tone ?? toneOf(score)
  const { purpose, ...rest } = art
  return { ...rest, score, tone, headline: art.headline ?? HEADLINE[tone][purpose] }
}
