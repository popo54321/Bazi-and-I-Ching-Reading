// The Year ahead page's shapes, as types only, so the arts' readers and the registry's types
// can name them without importing the page's code.
import type { YMD } from '../core/time/index.ts'
import type { Tone } from '../core/tone/index.ts'
import type { ArtId } from '../arts/ids.ts'
import type { DayTopic, Overall, RowResult, TraditionId } from '../core/agree/index.ts'

/** One art's word on a month: a title and text in everyday words, and the art's own term for it. */
export interface ArtMonth {
  art: ArtId
  tone: Tone
  title: string
  text: string
  term: string
  /**
   * The month topic by topic, −2 to +2, for the topics the art's signal speaks to (the art's
   * yearAhead reader works it out; HANDOVER "How the arts are combined"). Missing: no view.
   */
  topics?: Partial<Record<DayTopic, number>>
}

/** A month read topic by topic and combined by tradition (core/agree). */
export interface MonthTogether {
  topics: Partial<Record<DayTopic, RowResult>>
  overall: Overall<DayTopic>
}

export interface YaMonth {
  year: number
  month: number
  label: string
  arts: ArtMonth[]
  tone: Tone
  /** Arts that call the month good, and hard. */
  good: number
  hard: number
  together: MonthTogether
}

export interface YaEvent {
  art: ArtId
  date: YMD
  tone: Tone
  title: string
  text: string
  term: string
}

export interface YearAhead {
  months: YaMonth[]
  events: YaEvent[]
  /** How the months were combined, so a filtered year is combined the same way. */
  opts: { own?: TraditionId | null; timeKnown?: boolean }
  best: YaMonth[]
  hardest: YaMonth[]
}
