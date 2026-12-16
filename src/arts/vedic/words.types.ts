// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Dignity, Graha } from './vedic.ts'

export type Strength = 'strong' | 'weak' | 'mixed'

export type DoshaStatus = 'present' | 'cancelled' | 'absent' | 'partial'

export type SaturnKind = 'sade-sati' | 'ashtama' | 'kantaka'

/** Where a planet is counted from in the Mars check. */
export type FromPoint = 'lagna' | 'moon' | 'venus'

/** A Neecha Bhanga rule that rescues a debilitated planet. */
export type RescueRule =
  | { kind: 'dispositor-kendra'; q: Graha; from: 'lagna' | 'moon' }
  | { kind: 'exalted-kendra'; q: Graha; from: 'lagna' | 'moon' }
  | { kind: 'exaltlord-kendra'; q: Graha; p: Graha; from: 'lagna' | 'moon' }
  | { kind: 'dispositor-joins'; q: Graha }
  | { kind: 'exchange'; p: Graha; q: Graha }
  | { kind: 'navamsa'; p: Graha }

/** A reason a planet's yoga is weaker. */
export type WeakNote = { kind: 'debilitated' | 'combust'; p: Graha } | { kind: 'dusthana'; p: Graha; house: number } | { kind: 'rules'; p: Graha; houses: number[] }

/** A reason a dosha is cancelled. */
export type Cancel =
  | { kind: 'with-moon'; ps: Graha[] }
  | { kind: 'kendra-moon'; ps: Graha[] }
  | { kind: 'kendra-lagna'; ps: Graha[] }
  | { kind: 'jupiter-moon' }
  | { kind: 'mars-own' }
  | { kind: 'mars-exalted' }
  | { kind: 'textbook'; house: number }
  | { kind: 'yogakaraka' }
  | { kind: 'mars-joined'; ps: Graha[] }
  | { kind: 'jupiter-mars' }
  | { kind: 'first-protects'; ps: Graha[] }

export interface SignText {
  element: string
  quality: string
  lagna: string
  moon: string
  sun: string
}

export interface NakText {
  deity: string
  symbol: string
  gana: 'Deva' | 'Manushya' | 'Rakshasa'
  text: string
}

export interface GrahaText {
  karaka: string
  strong: string
  weak: string
  dasha: string
  mantra: string
  colour: string
  day: string
  charity: string
}

export interface SignPlain {
  like: string
  heart: string
  purpose: string
  short: string
  heartShort: string
}

export interface PlanetPlain {
  touch: string
  word: string
  strong: string
  weak: string
  period: string
  short: string
  tip: string
  charity: string
}

/** Saturn phase for a sentence: kind, dates and Sade Sati parts. */
export interface PhaseFacts {
  kind: SaturnKind
  start: number
  end: number
  parts: { house: number; start: number }[]
}

export interface VedicWords {
  /** "a, b and c" in this language. */
  list: (xs: string[]) => string
  /** Upper-case the first letter (English only; Thai returns the text as it is). */
  cap: (x: string) => string
  /** "1 Aug 1944". */
  date: (ms: number, tz: string) => string
  /** "August 1944". */
  monthYear: (ms: number, tz: string) => string
  graha: (p: Graha) => string
  /** "Mesha (Aries)" in English. */
  signName: (s: number) => string
  /** The sign's Sanskrit name alone in English ("Mesha"). */
  rashi: (s: number) => string
  /** The sign's everyday name ("Aries"). */
  signEn: (s: number) => string
  nak: (n: number) => string
  /** "12°30′ Aries". */
  pos: (lon: number) => string
  houseName: (h: number) => string
  /** The first part of a nakshatra's text, for the rising degree. */
  nakBrief: (n: number) => string
  /** The first part of a house's themes, for lists of houses. */
  themeBrief: (h: number) => string
  weekday: (d: number) => string
  vara: (d: number) => string
  tithiName: (t: number) => string
  yogaName: (y: number) => string
  karanaName: (k: string) => string
  flag: { retro: string; combust: string; vargottama: string }

  signText: SignText[]
  nakText: NakText[]
  gana: Record<NakText['gana'], string>
  grahaText: Record<Graha, GrahaText>
  houseText: { sa: string; en: string; themes: string }[]
  placementTone: string[]
  partnerStyle: string[]
  dignity: Record<string, string>
  tithiGroup: string[]
  tithiGroupText: string[]
  varaText: string[]
  yogaGloss: string[]
  karanaGloss: Record<string, string>
  sadeSatiText: Record<number, string>
  special: Record<string, string>
  career: Record<Graha, string>
  /** The first three career fields for a planet. */
  careerBrief: (p: Graha) => string
  bodyDetail: string[]

  signPlain: SignPlain[]
  nakPlain: string[]
  planetPlain: Record<Graha, PlanetPlain>
  areaPlain: string[]
  areaShort: string[]
  bodyPlain: string[]
  mahapurushaPlain: Partial<Record<Graha, string>>
  doshaPlain: Record<string, string>
  careerFields: Record<Graha, string[]>
  tithiPlain: string[]
  karanaPlain: Record<string, string>
  /** A planet's colours as choices for plain mode ("red, copper or gold"). */
  colourChoice: (p: Graha) => string
  /** The two parts of a short heart description joined ("quick and honest"). */
  heartJoin: (s: number) => string

  lordSentence: (o: { lord: Graha; house: number; dignity: Dignity; flags: string[] }) => string
  periodMeaning: (o: { p: Graha; known: boolean; ruled: number[]; sign: number; house: number }) => string
  phaseLine: (p: PhaseFacts, tz: string) => string

  overview: {
    title: string
    native: string
    p1: (ayanamsa: string) => string
    lagna: (o: { lagna: number; deg: number; lagnaNak: number; moonSign: number; moonNak: number; sunSign: number }) => string
    noLagna: (o: { timeKnown: boolean; moonSign: number; moonNak: number; sunSign: number }) => string
    moonFirst: (now: { maha: Graha; antar: Graha } | null) => string
  }
  lagna: {
    title: (known: boolean) => string
    native: string
    sign: (o: { sign: number; lord: Graha; known: boolean }) => string
    star: (o: { nak: number; pada: number; lord: Graha }) => string
    lord: (o: { lord: Graha; house: number; dignity: Dignity; flags: string[]; strength: Strength }) => string
    inFirst: (ps: Graha[]) => string
    emptyFirst: string
    aspected: (ps: Graha[], jupiter: boolean) => string
  }
  moon: {
    title: string
    native: string
    sign: (o: { sign: number; dignity: Dignity; house: number | null }) => string
    star: (o: { nak: number; pada: number; lord: Graha }) => string
    gana: (o: { nak: number; d9: number }) => string
    paksha: (o: { shukla: boolean; distance: number; strong: boolean }) => string
  }
  sun: {
    title: string
    native: string
    sign: (o: { sign: number; dignity: Dignity; house: number | null }) => string
    star: (o: { nak: number; pada: number; house: number | null; sign: number; western: number | null }) => string
  }
  planets: {
    title: string
    native: string
    intro: string
    bullet: (o: { p: Graha; lon: number; nak: number; pada: number; house: number | null; dignity: Dignity; flags: string[]; strength: Strength }) => string
  }
  houses: {
    title: string
    native: string
    intro: (known: boolean) => string
    bullet: (o: { house: number; sign: number; lordSentence: string; occ: { p: Graha; mark: 'debilitated' | 'strong' | null }[] }) => string
  }
  work: {
    title: string
    native: string
    tenth: (o: { sign: number; lordSentence: string; occ: Graha[] }) => string
    d10: (o: { sign: number; careers: Graha[] }) => string
    noD10: (lord: Graha) => string
    money: (o: { lords: Graha[]; rows: { p: Graha; house: number; dignity: Dignity }[] }) => string
    dhana: (n: number) => string
    noDhana: string
  }
  love: {
    title: string
    native: string
    seventh: (o: { sign: number; lordSentence: string; occ: Graha[] }) => string
    venus: (o: { dignity: Dignity; sign: number; house: number | null; combust: boolean; jupiter: { dignity: Dignity; sign: number } | null }) => string
    d9: (o: { d9: number; same: boolean }) => string
    kuja: (status: DoshaStatus) => string
  }
  health: {
    title: string
    native: string
    vitality: (o: { lagnaLord: Strength; sun: Strength; moon: Strength }) => string
    body: (o: { sign: number; known: boolean }) => string
    strain: (in6: Graha[], in8: Graha[]) => string
    noStrain: string
    doctor: string
  }
  yogas: {
    title: string
    native: string
    intro: string
    none: string
    noLagna: string
    bullet: (y: { name: string; gloss: string; formedBy: string; notes: string[] }) => string
  }
  doshas: {
    title: string
    native: string
    intro: string
    bullet: (d: { id: string; name: string; gloss: string; status: DoshaStatus; detail: string; cancellations: string[] }) => string
  }
  dasha: {
    title: (maha: Graha, antar: Graha) => string
    native: string
    intro: (o: { nak: number; lord: Graha; years: number }) => string
    maha: (o: { lord: Graha; start: number; end: number; tz: string; meaning: string; strength: Strength }) => string
    antar: (o: { maha: Graha; antar: Graha; start: number; end: number; tz: string; meaning: string; angle: number | null; tense: boolean | null }) => string
    praty: (lord: Graha, end: number, tz: string) => string
    next: (lord: Graha, start: number, tz: string) => string
    bullet: (o: { maha: Graha; antar: Graha; start: number; end: number; tz: string; known: boolean; ruled: number[]; signLord: Graha }) => string
  }
  sadesati: {
    title: (running: boolean) => string
    native: string
    intro: string
    now: (o: { sign: number; house: number; curr: PhaseFacts | null; part: number | null; tz: string }) => string
    next: (start: number, tz: string) => string
    help: string
  }
  panchang: {
    title: string
    native: string
    intro: string
    tithi: (o: { shukla: boolean; tithi: number; group: number }) => string
    vara: (o: { vara: number; sunrise: number | null; tz: string }) => string
    nak: (o: { nak: number; lord: Graha }) => string
    yoga: (y: number) => string
    karana: (k: string) => string
  }
  remedies: {
    title: string
    native: string
    intro: string
    gems: string
    bullet: (p: Graha) => string
  }
  headline: (o: { lagna: number; known: boolean; moonSign: number; moonNak: number; now: { maha: Graha; antar: Graha } | null; sadeSati: boolean }) => string

  plain: {
    headline: (o: { known: boolean; lagna: number; moonSign: number; now: Graha | null }) => string
    overview: {
      title: string
      intro: string
      known: (o: { lagna: number; moonSign: number }) => string
      unknown: (o: { timeKnown: boolean; moonSign: number }) => string
      chapter: (lord: Graha, end: number, tz: string) => string
    }
    lagna: {
      title: (known: boolean) => string
      unknown: (sign: number) => string
      lord: (s: Strength, house: number) => string
      touch: (ps: Graha[], jupiter: boolean) => string
      protection: string
    }
    moon: {
      title: string
      heart: (o: { sign: number; firm: boolean; debilitated: boolean }) => string
      star: (nak: number) => string
      phase: (o: { growing: boolean; far: boolean }) => string
    }
    sun: {
      title: string
      purpose: (o: { sign: number; dignity: Dignity }) => string
      area: (house: number) => string
      western: (o: { sign: number; western: number }) => string
    }
    planets: {
      title: string
      strong: (ps: Graha[]) => string
      noStrong: string
      weak: (ps: Graha[]) => string
      noWeak: string
      mixed: (ps: Graha[]) => string
    }
    houses: {
      title: string
      intro: (known: boolean) => string
      best: (hs: number[]) => string
      noBest: string
      hard: (hs: number[]) => string
      noHard: string
    }
    work: {
      title: string
      fields: (fields: string[], s: Strength) => string
      dhana: (n: number) => string
      noDhana: string
      income: (s: Strength) => string
    }
    love: {
      title: string
      partner: (sign: number, s: Strength) => string
      venus: (o: { venus: Strength; combust: boolean; jupiter: Strength | null }) => string
      kuja: (status: DoshaStatus) => string
    }
    health: {
      title: string
      energy: (o: { nWeak: number; nStrong: number; sign: number }) => string
      rest: (ps: Graha[]) => string
      calm: string
      doctor: string
    }
    yogas: {
      title: string
      count: (n: number, meanings: string[]) => string
      allWeak: string
      someWeak: string
      full: string
      when: (known: boolean) => string
      none: string
      rest: (known: boolean) => string
      meaning: (id: string) => string
    }
    doshas: {
      title: string
      present: (ids: string[]) => string
      none: string
      cancelled: (ids: string[]) => string
      calm: string
    }
    dasha: {
      title: string
      chapter: (o: { lord: Graha; start: number; end: number; tz: string; strength: Strength }) => string
      opening: (lord: Graha, end: number, tz: string) => string
      within: (o: { lord: Graha; end: number; tz: string; tense: boolean | null }) => string
      next: (lord: Graha, start: number, tz: string) => string
    }
    sadesati: {
      title: (running: boolean) => string
      now: (o: { kind: SaturnKind | null; end: number; part: number | null; tz: string }) => string
      next: (start: number, tz: string) => string
      help: string
    }
    panchang: {
      title: string
      day: (o: { vara: number; beforeSunrise: boolean }) => string
      moon: (o: { growing: boolean; group: number; karana: string }) => string
    }
    remedies: {
      title: string
      intro: (ps: Graha[]) => string
      example: (p: Graha) => string
      gems: string
    }
  }

  yoga: {
    link: { together: string; exchange: string; mutual: string }
    weak: (n: WeakNote) => string
    gajakesari: { name: string; gloss: string; formedBy: string; from: (h: number) => string; weak: string }
    budhaditya: { name: string; gloss: string; formedBy: (house: number | null) => string; combust: (deg: number) => string; clear: (deg: number) => string }
    mahapurusha: { name: (nm: string) => string; gloss: (gift: string) => string; formedBy: (p: Graha) => string; at: (p: Graha, dignity: Dignity, house: number) => string; combust: (p: Graha) => string; names: Partial<Record<Graha, [string, string]>> }
    yogakaraka: { name: string; gloss: string; formedBy: (p: Graha, houses: number[]) => string; reduced: (notes: string[]) => string; good: (p: Graha, house: number) => string }
    raja: { name: string; gloss: string; formedBy: (o: { a: Graha; ar: number[]; b: Graha; br: number[]; link: string }) => string; mixed: (notes: string[]) => string; good: string }
    dhana: { name: string; gloss: string; weaker: (notes: string[]) => string; good: string }
    neecha: { name: string; gloss: string; rule: (r: RescueRule) => string; formedBy: (p: Graha, rules: string[]) => string; note: (n: number) => string }
  }
  dosha: {
    kemadruma: { name: string; gloss: string; absent: (ps: Graha[]) => string; detail: string }
    kuja: { name: string; gloss: string; absent: (o: { known: boolean; where: FromPoint[] }) => string; detail: (o: { house: number; known: boolean; also: FromPoint[] }) => string }
    kaalSarp: { name: string; gloss: string; type: (house: number, known: boolean) => string; present: (o: { rahuFirst: boolean; type: string }) => string; partial: (out: Graha) => string; absent: (ahead: number, behind: number) => string }
    cancel: (c: Cancel) => string
  }
}
