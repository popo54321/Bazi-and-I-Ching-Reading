// The shape of one art in the registry (docs/architecture.md, section 8).
// Types only: every file may import this without pulling in any art's code.
import type { ComponentType, ReactNode } from 'react'
import type { ChartResult } from '../chart/engine/chart.ts'
import type { ArtDay, DayCtx, YMD } from '../calendar/gooddays/types.ts'
import type { Purpose as DayPurpose } from '../calendar/purposes.ts'
import type { GdPerson } from '../calendar/gooddays/person.ts'
import type { ArtExport } from '../export/calendar/arts/types.ts'
import type { Lang } from '../i18n/lang.ts'
import type { Article } from '../learn/types.ts'
import type { ArtLuck } from '../lucky/lucky.ts'
import type { ArtMatch, MatchPerson } from '../match/types.ts'
import type { Purpose } from '../match/kinds.ts'
import type { SystemInfo } from '../systems/systems.types.ts'
import type { SystemText } from '../systems/systems.th.ts'
import type { ArtBase } from './base.types.ts'
import type { DayTopic } from '../core/agree/types.ts'
import type { ArtMonth, YaEvent } from '../yearahead/types.ts'
import type { YaWords } from '../yearahead/words.types.ts'

export type { ArtId } from './ids.ts'

/**
 * How an art reads a day topic by topic when the arts are combined (core/agree, HANDOVER
 * "How the arts are combined"). Kept in the art's own folder (src/arts/<id>/topics.ts).
 */
export interface ArtTopics {
  /**
   * Days and hours: the purpose each topic is read by, so the art judges the topic with its own
   * rules for that purpose (core/agree DAY_TOPIC_PURPOSE, with the art's swaps); or 'mood' for an
   * art that gives one mood for the whole day, which then counts half in every topic.
   */
  day: Record<DayTopic, string> | 'mood'
  /** The art leans on the birth hour, so it counts half when the hour is not known. */
  hour?: boolean
  /** One line on how the topics were mapped, for whoever edits it. */
  why: string
}

/** One art in the registry: its light part plus the art's own code for each page. */
export interface ArtModule extends ArtBase {
  /** The All systems page text: origin, how it works, strengths and limits. */
  info: { en: SystemInfo; th: SystemText }
  /** Good days: the art's verdict on one day, or null outside its date range. */
  goodDays: (ctx: DayCtx) => ArtDay | null
  /**
   * Good days: the parts of the chart a purpose is read from, for the note under the search
   * (Zi Wei only): their own names and the same in everyday words.
   */
  goodDaysFocus?: (purpose: DayPurpose, lang: Lang) => { names: string[]; plain: string[] }
  /** Compatibility: the art's reading of two people, and why it is left out when it cannot read them. */
  match: {
    read: (a: MatchPerson, b: MatchPerson, purpose: Purpose, opts: { today: Date; lang: Lang }) => ArtMatch | null
    skip: 'unread' | 'needsTime'
  }
  /** Export: the art's section of the document, and its rough size for the length estimate. */
  export: ArtExport
  exportSize: { perDay: number; profile: number }
  /** Lucky colours and numbers: for a person, and for a day (with or without a person). */
  lucky?: {
    person?: (p: GdPerson) => ArtLuck | null
    day?: (date: YMD, weekday: number, p: GdPerson | null) => ArtLuck | null
  }
  /**
   * Year ahead: the art's word on one month and its turning dates between two times (Thai's
   * months are still read in yearAhead.ts, which works out its triggers once per window).
   * The page reads them in ORDER.yearAhead. `mid` is noon on the month's 15th, Bangkok time.
   */
  yearAhead?: {
    month?: (p: GdPerson, ym: { year: number; month: number; mid: number }, w: YaWords) => ArtMonth | null
    keyDates?: (p: GdPerson, from: number, to: number, w: YaWords) => YaEvent[]
  }
  /** How the art reads a day topic by topic when the arts are combined. */
  topics: ArtTopics
  /** About the arts: the article in English and Thai. */
  article: { en: Article; th: Article }
}

/** An art's full reading on the Readings page (views.ts; React, so kept out of the registry). */
export type ArtView = ComponentType<{ chart: ChartResult; name?: string; personId: string }>

/**
 * What the Calendar tab adds to a tapped day: `onPick` hears which day (ISO
 * date) was tapped, and `panel` is drawn under the calendar's own day detail
 * (the person's Today-style reading for that day).
 */
export interface CalendarDayHook {
  onPick: (iso: string) => void
  panel: (iso: string) => ReactNode
  /** A class for a day's cell, if any: `agree-split` draws a two-colour corner on a day the traditions disagree on. */
  mark?: (iso: string) => string | undefined
}

/** An art's calendar on the Calendar tab (calendars.ts). */
export type ArtCalendar = ComponentType<{ day?: CalendarDayHook }>
