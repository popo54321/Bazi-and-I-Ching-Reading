// The Year ahead page's shapes, as types only, so the arts' readers and the registry's types
// can name them without importing the page's code.
import type { YMD } from '../core/time/index.ts'
import type { Tone } from '../core/tone/index.ts'
import type { ArtId } from '../arts/ids.ts'

/** One art's word on a month: a title and text in everyday words, and the art's own term for it. */
export interface ArtMonth {
  art: ArtId
  tone: Tone
  title: string
  text: string
  term: string
}

export interface YaMonth {
  year: number
  month: number
  label: string
  arts: ArtMonth[]
  tone: Tone
  good: number
  hard: number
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
  best: YaMonth[]
  hardest: YaMonth[]
}
