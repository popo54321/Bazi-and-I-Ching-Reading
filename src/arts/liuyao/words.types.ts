// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Element } from '../../core/ganzhi/index.ts'
import type { YaoTone } from './liuyao.types.ts'
import type { Relative, Spirit, YaoTopic } from './terms.ts'

/** How the month treats the key line's element. */
export type Season = '旺' | '相' | '休' | '囚' | '死'

/** The key line as the judgement names it. */
export interface KeyName {
  /** True when the key line is the world line 世 itself. */
  world: boolean
  relative: Relative | '世'
  stem: string
  branch: string
  element: Element
  pos: number
}

export interface LiuyaoWords {
  element: Record<Element, string>
  relative: Record<Relative, { en: string; means: string }>
  spirit: Record<Spirit, string>
  topic: Record<YaoTopic, { label: string; why: string }>
  tone: Record<YaoTone, string>
  season: Record<Season, string>
  point: {
    name: (k: KeyName) => string
    hidden: (rel: Relative | '世', pos: number) => string
    month: (name: string, season: string, month: string) => string
    monthBreak: (month: string, branch: string) => string
    daySame: (day: string) => string
    dayFeeds: (day: string) => string
    dayControls: (day: string) => string
    dayStirs: string
    dayBreaks: string
    void: (voids: string) => string
    turnFeeds: (to: string) => string
    turnControls: (to: string) => string
    turnClashes: (to: string) => string
    turnMoves: (to: string) => string
    lineFeeds: (pos: number, rel: Relative, branch: string) => string
    lineAttacks: (pos: number, rel: Relative, branch: string) => string
    responseFeeds: string
    responseControls: string
    combine: string
    clash: string
    illness: (pos: number) => string
    cure: (pos: number) => string
  }
}
