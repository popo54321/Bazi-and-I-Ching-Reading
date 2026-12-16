// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Palace, Relation, Star } from './ninestar.ts'
import type { StarText } from './texts.ts'

export interface PeriodDirs {
  best: string[]
  good: string[]
  bad: string[]
  /** Bad directions by name only, without the reasons. */
  badNames: string[]
}

export interface NineStarWords {
  /** "a, b and c" in this language. */
  list: (xs: string[]) => string
  /** The star's name as shown beside the Japanese, e.g. "One White Water". */
  starEn: Record<Star, string>
  colour: Record<Star, string>
  palace: Record<Palace, string>
  element: Record<string, string>
  starText: Record<Star, StarText>
  palaceTheme: Record<Palace, { name: string; text: string }>
  keisha: Record<Palace, string>
  relation: Record<Relation, string>
  periodPlain: Record<Palace, { short: string; text: string }>
  numberWord: Record<Star, string>
  /** Start of a solar month, "4 February 2027", from the table's "4 Feb" and the year. */
  monthStart: (start: string, year: number) => string
  /** The same start in short form, "4 Feb 2027", for the detailed month list. */
  monthStartShort: (start: string, year: number) => string
  homeSpot: (dir: string) => string
  /** The first part of a star's nature text, for the inner side and the headline. */
  natureBrief: (s: Star) => string
  /** A palace's mood in a few words, for the month list. */
  palaceBrief: (p: Palace) => string
  /** The palace's name without its Japanese, in lower case, e.g. "north-west". */
  palaceShort: (p: Palace) => string

  core: {
    title: string
    plainTitle: string
    main: (o: { year: number; star: string; element: string; trigram: string; home: string; image: string }) => string
    month: (o: { star: string; element: string }) => string
    day: (star: string) => string
    plainMain: (o: { number: string; name: string; image: string }) => string
    plainMonth: (o: { number: string; name: string }) => string
  }
  character: {
    title: string
    plainTitle: string
    as: (ja: string, nature: string) => string
    strengths: (s: string) => string
    watch: (s: string) => string
    inner: (ja: string, nature: string) => string
    tilt: (o: { palace: string; ja: string; text: string }) => string
    noTilt: string
    plainNature: (nature: string) => string
    plainStrengths: (strengths: string, watch: string) => string
    plainDeep: (text: string) => string
    plainDeepNature: (nature: string) => string
    /** Strip the tilt text down to the part after its Japanese label, for plain mode. */
    keishaPlain: (text: string) => string
  }
  life: {
    title: string
    plainTitle: string
    work: (s: string) => string
    love: (s: string) => string
    body: (ja: string, body: string) => string
    plainWork: (s: string) => string
    plainLove: (s: string) => string
    plainBody: (body: string) => string
  }
  compat: {
    title: string
    plainTitle: string
    p1: (o: { feeds: string; same: string }) => string
    p2: (o: { youFeed: string; control: string }) => string
    bullet: (star: string, text: string) => string
    plain1: (o: { feeds: string; same: string }) => string
    plain2: (o: { youFeed: string; control: string }) => string
  }
  year: {
    title: (thisYear: boolean, y: number) => string
    plainTitle: (thisYear: boolean) => string
    p1: (o: { y: number; centre: string; palaceName: string; palaceText: string }) => string
    dirs: (d: PeriodDirs) => string
    plain1: (o: { y: number; short: string; text: string }) => string
    plain2: (d: PeriodDirs) => string
  }
  months: {
    title: string
    plainTitle: string
    intro: string
    bullet: (o: { start: string; branch: string; centre: string; palace: string; text: string; best: string[]; good: string[] }) => string
    plainIntro: (bright: string[]) => string
    plainLow: (low: string[]) => string
    plainTurn: (turn: string[]) => string
  }
  advice: {
    title: string
    plainTitle: string
    colour: (colour: string, home: string) => string
    trip: (dir: string | null) => string
    moving: string
    measure: string
    plainColour: (colour: string, spot: string) => string
    plainTrip: (dir: string | null) => string
    plainMoving: string
  }
  headline: (o: { ja: string; en: string; month: string; tilt: string | null; palace: string }) => string
  plainHeadline: (nature: string, short: string) => string
}
