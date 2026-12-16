// The shapes of a 六爻 cast (lines, the cast and its judgement), as types only, so the words can
// name them without importing liuyao.ts, which imports the words.
import type { Branch, Element, Stem } from '../../core/ganzhi/index.ts'
import type { Hexagram, Trigram } from '../plum/data.ts'
import type { OracleTone } from '../../core/tone/index.ts'
import type { YAO_TOPICS, Relative, Spirit } from './terms.ts'

/** A coin throw: how many of the three coins landed heads (heads count 3, tails 2). */
export type Throw = 0 | 1 | 2 | 3

export type PalaceStage = '本宮' | '一世' | '二世' | '三世' | '四世' | '五世' | '游魂' | '歸魂'

export interface YaoLine {
  /** 1 (bottom) to 6 (top). */
  pos: number
  value: 6 | 7 | 8 | 9
  yang: boolean
  moving: boolean
  stem: Stem
  branch: Branch
  element: Element
  relative: Relative
  spirit: Spirit
  world: boolean
  response: boolean
  void: boolean
  /** What a moving line turns into. */
  changed?: { stem: Stem; branch: Branch; element: Element; relative: Relative }
}

export interface Moment {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

export interface YaoCast {
  values: (6 | 7 | 8 | 9)[]
  main: Hexagram
  changed: Hexagram | null
  palace: Trigram
  stage: PalaceStage
  lines: YaoLine[]
  day: { stem: Stem; branch: Branch }
  month: Branch
  voids: [Branch, Branch]
  label: string
}

export type YaoTone = OracleTone

export interface YaoJudgement {
  topic: (typeof YAO_TOPICS)[number]
  /** The line that stands for the question, or a hidden one (伏神) found in the palace's pure hexagram. */
  use: { line: YaoLine; hidden: boolean } | null
  points: { text: string; weight: number }[]
  score: number
  tone: YaoTone
}
