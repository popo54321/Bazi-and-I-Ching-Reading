// The shape of one art in the registry (docs/architecture.md, section 8).
// Types only: every file may import this without pulling in any art's code.
import type { ComponentType, ReactNode } from 'react'
import type { ChartResult } from '../chart/engine/chart'
import type { ArtDay, DayCtx, YMD } from '../calendar/gooddays/types'
import type { GdPerson } from '../calendar/gooddays/person'
import type { ArtExport } from '../export/calendar/arts/types'
import type { Lang, Tr } from '../i18n/lang'
import type { Article } from '../learn/types'
import type { ArtLuck } from '../lucky/lucky'
import type { ArtMatch, MatchPerson, Purpose } from '../match/types'
import type { SystemInfo } from '../systems/systems'
import type { SystemText } from '../systems/systems.th'
import type { ArtTheme } from '../systems/themes'
import type { ArtMonth, YaEvent } from '../yearahead/yearAhead'
import type { YaWords } from '../yearahead/words'

/** The nine chart arts. The one name for an art everywhere in the app. */
export type ArtId = 'bazi' | 'thai' | 'western' | 'ninestar' | 'saju' | 'numerology' | 'flyingstars' | 'ziwei' | 'vedic'

/** The six cultures the arts come from (the groups on the Readings page). */
export type CultureId = 'chinese' | 'japanese' | 'korean' | 'thai' | 'indian' | 'western'

/** Names kept per page, so no page's wording changes when it reads the registry. */
export interface ArtNames {
  /** Good days and Today: the short name ("Korean", "Feng shui", "Hindu"), English and Thai. */
  short: Tr
  /** Good days and Today: the native name shown in grey ("택일", "मुहूर्त"). */
  native: string
  /** Good days: the method in a few words, English (the Export and the .ics file use it). */
  method: string
  /** The seal for the art's pages. */
  seal: string
  /** The Calendar tab's button: name and native name. */
  calendar: { name: Tr; native: string }
  /** The Export tab's tick: English label and native name ("Saju", "사주"). */
  exportLabel: [string, string]
  /** The Export tab's tick in Thai ("ซาจู"). */
  exportTh: string
}

/** The light part of an art: what pages show about it, with no art code. */
export interface ArtBase {
  id: ArtId
  culture: CultureId
  names: ArtNames
  /** The art's colours and heading font. */
  theme: ArtTheme
}

/** One art in the registry: its light part plus the art's own code for each page. */
export interface ArtModule extends ArtBase {
  /** The All systems page text: origin, how it works, strengths and limits. */
  info: { en: SystemInfo; th: SystemText }
  /** Good days: the art's verdict on one day, or null outside its date range. */
  goodDays: (ctx: DayCtx) => ArtDay | null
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
}

/** An art's calendar on the Calendar tab (calendars.ts). */
export type ArtCalendar = ComponentType<{ day?: CalendarDayHook }>

/** The four fortune-telling arts (oracles) on the Fortune telling tab, apart from the chart arts' ArtId. */
export type OracleId = 'plum' | 'liuyao' | 'xiaoliuren' | 'daliuren'

/** The light part of a fortune art: its button name and article, with no art code or React. */
export interface OracleBase {
  id: OracleId
  /** The art's button on the Fortune telling tab, English and Thai. */
  name: Tr
  /** About the arts: the article in English and Thai, for an art that has one. */
  article?: { en: Article; th: Article }
}

/** A fortune art's page on the Fortune telling tab (React, so kept out of the light part). */
export type OracleView = ComponentType

/** One fortune art in the registry: its light part plus its page. */
export interface OracleModule extends OracleBase {
  /** The page, imported straight (not lazily), so the app stays one file and the style sheet keeps its order. */
  View: OracleView
}
