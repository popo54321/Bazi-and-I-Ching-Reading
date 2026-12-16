// Every word of the Hindu astrology (Jyotish) reading, kept apart from the
// rules in reading.ts, plainTexts.ts and yogas.ts. English is here; Thai is in
// words.th.ts with the same shape. The code picks one set with
// pick(VEDIC_WORDS, lang). The English tables stay in texts.ts and
// plainTexts.ts, so other code that imports them keeps working.
import type { Lang } from '../../i18n/lang'
import { GRAHA_SA, NAKSHATRAS, RASHI, SIGN_EN, SIGN_LORD, VARA, WEEKDAY_EN, YOGAS, fmtDate, fmtDm, fmtTime, ordinal, signName, tithiName, type Dignity, type Graha } from './vedic'
import {
  DIGNITY_EN,
  GANA_TEXT,
  GRAHA_TEXT,
  HOUSE_TEXT,
  KARANA_GLOSS,
  NAK_TEXT,
  PARTNER_STYLE,
  PLACEMENT_TONE,
  SADE_SATI_TEXT,
  SIGN_TEXT,
  SPECIAL_TEXT,
  TITHI_GROUP,
  TITHI_GROUP_TEXT,
  VARA_TEXT,
  YOGA_GLOSS,
} from './texts'
import {
  AREA_PLAIN,
  AREA_SHORT,
  BODY_PLAIN,
  CAREER_FIELDS,
  DOSHA_PLAIN,
  KARANA_PLAIN,
  MAHAPURUSHA_PLAIN,
  NAK_PLAIN,
  PLANET_PLAIN,
  SIGN_PLAIN,
  TITHI_PLAIN,
  monthYear,
} from './plainTexts'
import { TH } from './words.th'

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

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const num = (n: number) => NUM[n] ?? String(n)
const verdict = (s: Strength, good: string, bad: string, mid: string) => (s === 'strong' ? good : s === 'weak' ? bad : mid)
const norm = (x: number) => ((x % 360) + 360) % 360
const fmtPos = (lon: number) => `${fmtDm(norm(lon) % 30)} ${SIGN_EN[Math.floor(norm(lon) / 30)]}`
export const houseName = (h: number) => `${ordinal(h)} house (${HOUSE_TEXT[h - 1].sa}, ${HOUSE_TEXT[h - 1].en})`
const dig = (d: Dignity) => DIGNITY_EN[d]
const ord = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`
const fromWord: Record<FromPoint, string> = { lagna: 'the lagna', moon: 'the Moon', venus: 'Venus' }
const kendraFrom = (f: 'lagna' | 'moon') => (f === 'lagna' ? 'a kendra from the lagna' : 'a kendra from the Moon')

const CAREER: Record<Graha, string> = {
  Sun: 'government, management, medicine and any role with authority',
  Moon: 'caring work, hospitality, food, nursing, public-facing roles and trade in liquids',
  Mars: 'engineering, the forces, police, surgery, sport, property and technical trades',
  Mercury: 'writing, media, IT, accounting, trade, teaching skills and consulting',
  Jupiter: 'teaching, law, finance, advising, religion and counselling',
  Venus: 'the arts, design, fashion, beauty, luxury goods, entertainment and hospitality',
  Saturn: 'administration, manufacturing, mining, labour, long-term projects and public service',
  Rahu: 'technology, foreign trade, aviation, research into new things and mass media',
  Ketu: 'research, programming, spirituality, alternative healing and precise technical work',
}
const BODY_DETAIL = ['the head and energy levels', 'the throat and neck', 'the lungs, arms and nerves', 'the chest and digestion', 'the heart and spine', 'the gut and digestion', 'the kidneys and lower back', 'the reproductive and eliminative organs', 'the hips and liver', 'the knees, bones and joints', 'the ankles and circulation', 'the feet, sleep and immunity']

const lordSentence: VedicWords['lordSentence'] = (o) => `Its lord ${o.lord} sits ${PLACEMENT_TONE[o.house - 1]}. ${o.lord} is ${DIGNITY_EN[o.dignity]}${o.flags.length ? `, ${list(o.flags)}` : ''}.`

const periodMeaning: VedicWords['periodMeaning'] = (o) => {
  const { p } = o
  const rule = p === 'Rahu' || p === 'Ketu' ? `${p} owns no sign, so it acts like the lord of the sign it sits in (${SIGN_LORD[o.sign]})` : `${p} rules your ${list(o.ruled.map((h) => `${ordinal(h)} (${HOUSE_TEXT[h - 1].themes.split(',')[0]})`))}`
  return o.known ? `${rule} and sits in your ${ordinal(o.house)} house (${HOUSE_TEXT[o.house - 1].themes}), so these matters come forward.` : `${rule}.`
}

const phaseLine: VedicWords['phaseLine'] = (p, tz) => {
  if (p.kind === 'sade-sati') return `Sade Sati from ${fmtDate(p.start, tz)} to ${fmtDate(p.end, tz)} (${p.parts.map((x) => `${x.house === 12 ? 'rising' : x.house === 1 ? 'peak' : 'setting'} from ${fmtDate(x.start, tz)}`).join(', ')})`
  return `${p.kind === 'ashtama' ? 'Ashtama Shani (Saturn 8th from the Moon)' : 'Kantaka Shani (Saturn 4th from the Moon)'} from ${fmtDate(p.start, tz)} to ${fmtDate(p.end, tz)}`
}

export const EN: VedicWords = {
  list,
  cap,
  date: fmtDate,
  monthYear,
  graha: (p) => p,
  signName,
  rashi: (s) => RASHI[s],
  signEn: (s) => SIGN_EN[s],
  nak: (n) => NAKSHATRAS[n],
  pos: fmtPos,
  houseName,
  nakBrief: (n) => NAK_TEXT[n].text.split('.')[0],
  themeBrief: (h) => HOUSE_TEXT[h - 1].themes.split(',')[0],
  weekday: (d) => WEEKDAY_EN[d],
  vara: (d) => VARA[d],
  tithiName,
  yogaName: (y) => YOGAS[y],
  karanaName: (k) => k,
  flag: { retro: 'retrograde (vakri)', combust: 'combust (asta, hidden by the Sun)', vargottama: 'vargottama (same sign in the navamsa, which strengthens it)' },

  signText: SIGN_TEXT,
  nakText: NAK_TEXT,
  gana: GANA_TEXT,
  grahaText: GRAHA_TEXT,
  houseText: HOUSE_TEXT,
  placementTone: PLACEMENT_TONE,
  partnerStyle: PARTNER_STYLE,
  dignity: DIGNITY_EN,
  tithiGroup: TITHI_GROUP,
  tithiGroupText: TITHI_GROUP_TEXT,
  varaText: VARA_TEXT,
  yogaGloss: YOGA_GLOSS,
  karanaGloss: KARANA_GLOSS,
  sadeSatiText: SADE_SATI_TEXT,
  special: SPECIAL_TEXT,
  career: CAREER,
  careerBrief: (p) => CAREER[p].split(', ').slice(0, 3).join(', '),
  bodyDetail: BODY_DETAIL,

  signPlain: SIGN_PLAIN,
  nakPlain: NAK_PLAIN,
  planetPlain: PLANET_PLAIN,
  areaPlain: AREA_PLAIN,
  areaShort: AREA_SHORT,
  bodyPlain: BODY_PLAIN,
  mahapurushaPlain: MAHAPURUSHA_PLAIN,
  doshaPlain: DOSHA_PLAIN,
  careerFields: CAREER_FIELDS,
  tithiPlain: TITHI_PLAIN,
  karanaPlain: KARANA_PLAIN,
  colourChoice: (p) => GRAHA_TEXT[p].colour.replace(' and ', ' or '),
  heartJoin: (s) => SIGN_PLAIN[s].heartShort.replace(', ', ' and '),

  lordSentence,
  periodMeaning,
  phaseLine,

  overview: {
    title: 'Your chart at a glance',
    native: 'जन्म कुण्डली · Janma Kundali',
    p1: (ay) =>
      `Vedic astrology (Jyotish, "the science of light") measures the planets against the fixed stars, the sidereal zodiac. The gap between that and the Western zodiac, the ayanamsa, was ${ay} at your birth by the Lahiri (Chitrapaksha) value that the Indian government's calendar and most Indian astrologers use. So most planets fall one sign earlier than in a Western chart.`,
    lagna: (o) =>
      `Your lagna (the rising sign, the first house) is ${signName(o.lagna)} at ${fmtDm(o.deg)}, in the nakshatra ${NAKSHATRAS[o.lagnaNak]}. Your Moon is in ${signName(o.moonSign)}, in ${NAKSHATRAS[o.moonNak]}, and your Sun in ${signName(o.sunSign)}.`,
    noLagna: (o) =>
      `Without ${o.timeKnown ? 'a birth latitude' : 'a birth time'} the lagna cannot be found, so this reading uses the Moon's sign as the first house (Chandra lagna), an old and respected method. Your Moon is in ${signName(o.moonSign)}, in ${NAKSHATRAS[o.moonNak]}, and your Sun in ${signName(o.sunSign)}.`,
    moonFirst: (now) =>
      `Indian astrologers read the Moon first: its sign (your rashi) and its nakshatra (lunar mansion) describe your mind and set the clock of your life periods (dashas).${now ? ` You are now in the ${now.maha} mahadasha (major period) and the ${now.antar} antardasha (sub-period).` : ''}`,
  },
  lagna: {
    title: (known) => (known ? 'Lagna: your rising sign and its lord' : 'Chandra lagna: the Moon as your first house'),
    native: 'लग्न · Lagna',
    sign: (o) => `${RASHI[o.sign]} (${SIGN_EN[o.sign]}) is a ${SIGN_TEXT[o.sign].quality} ${SIGN_TEXT[o.sign].element} sign ruled by ${o.lord}. As your ${o.known ? 'lagna' : 'Chandra lagna'} it makes you ${SIGN_TEXT[o.sign].lagna}.`,
    star: (o) => `The rising degree falls in ${NAKSHATRAS[o.nak]} (pada ${o.pada}), ruled by ${o.lord}, which adds its own note: ${NAK_TEXT[o.nak].text.split('.')[0]}.`,
    lord: (o) =>
      `Your lagna lord (lagnesha), ${o.lord}, is the planet that steers your life. It sits ${PLACEMENT_TONE[o.house - 1]}, and is ${dig(o.dignity)}${o.flags.length ? `, ${list(o.flags)}` : ''}. ${o.strength === 'strong' ? 'A strong lagna lord is one of the best signs in a chart: health, confidence and the ability to recover.' : o.strength === 'weak' ? 'A weaker lagna lord asks you to look after your health and self-belief on purpose; routines and the remedies below help.' : 'It is of middling strength: steady effort brings results.'}`,
    inFirst: (ps) => `${list(ps)} ${ps.length > 1 ? 'sit' : 'sits'} in your first house, colouring your looks and manner with ${list(ps.map((p) => GRAHA_TEXT[p].karaka.split(',')[0]))}.`,
    emptyFirst: 'No planet sits in your first house, so the lagna lord and the sign itself speak loudest.',
    aspected: (ps, jupiter) => `${list(ps)} ${ps.length > 1 ? 'aspect' : 'aspects'} (cast a glance, drishti, on) your first house.${jupiter ? ' Jupiter’s glance is a classic protection.' : ''}`,
  },
  moon: {
    title: 'Moon sign and nakshatra',
    native: 'चन्द्र राशि · नक्षत्र',
    sign: (o) => `Your Moon sign (Janma rashi) is ${signName(o.sign)}: ${SIGN_TEXT[o.sign].moon}. The Moon is ${dig(o.dignity)}${o.house !== null ? ` in your ${houseName(o.house)}` : ''}.`,
    star: (o) => {
      const nt = NAK_TEXT[o.nak]
      return `Your birth star (Janma nakshatra) is ${NAKSHATRAS[o.nak]}, pada ${o.pada}, ruled by ${o.lord}. Its deity is ${nt.deity} and its symbol ${nt.symbol}. People born under it are ${nt.text}.`
    },
    gana: (o) => `${NAKSHATRAS[o.nak]} belongs to the ${GANA_TEXT[NAK_TEXT[o.nak].gana]}; gana is one of the points checked when matching charts for marriage. Your Moon's navamsa (ninth-part) sign is ${signName(o.d9)}, which refines how feelings show in close relationships.`,
    paksha: (o) =>
      `You were born in the ${o.shukla ? 'bright half (Shukla paksha), with the Moon waxing' : 'dark half (Krishna paksha), with the Moon waning'} and ${Math.round(o.distance)}° from the Sun. ${o.strong ? 'A Moon this far from the Sun is counted strong (paksha bala): emotional resilience is good.' : 'A Moon this close to the Sun is counted weaker (paksha bala), so rest, routine and kind company matter more for your peace of mind.'}`,
  },
  sun: {
    title: 'Sun: soul and purpose',
    native: 'सूर्य · Surya',
    sign: (o) => `Your Sun is in ${signName(o.sign)}, ${dig(o.dignity)}${o.house !== null ? `, in your ${houseName(o.house)}` : ''}. In Jyotish the Sun is the atma karaka of the natural order, the soul: ${SIGN_TEXT[o.sign].sun}.`,
    star: (o) =>
      `It sits in ${NAKSHATRAS[o.nak]} pada ${o.pada}. ${o.house !== null ? `The Sun in the ${ordinal(o.house)} puts your sense of purpose into ${HOUSE_TEXT[o.house - 1].themes}.` : ''} ${o.western !== null ? `In a Western chart your Sun would be in ${SIGN_EN[o.western]}; the difference is the ayanamsa.` : `In a Western chart your Sun is also in ${SIGN_EN[o.sign]}, late in the sign.`}`,
  },
  planets: {
    title: 'The nine planets',
    native: 'नवग्रह · Navagraha',
    intro:
      'Each graha (planet) is judged by its sign dignity, its house and whether it is combust or retrograde. Rahu and Ketu, the Moon’s nodes, always move backwards; this app uses the mean nodes, as most Indian software does by default, and the common view that Rahu is exalted in Taurus and Ketu in Scorpio (schools differ on the nodes).',
    bullet: (o) => {
      const { p } = o
      const line = `${p}${GRAHA_SA[p] !== p ? ` (${GRAHA_SA[p]})` : ''} at ${fmtPos(o.lon)}, ${NAKSHATRAS[o.nak]} pada ${o.pada}`
      const t = GRAHA_TEXT[p]
      return `${line}${o.house !== null ? `, ${ordinal(o.house)} house` : ''}: ${dig(o.dignity)}${o.flags.length ? `; ${list(o.flags)}` : ''}. ${p} signifies ${t.karaka}. ${o.strength === 'strong' ? `Well placed, it gives ${t.strong}.` : o.strength === 'weak' ? `Under strain, it can show as ${t.weak}.` : `Mixed: both ${t.strong.split(',')[0]} and some ${t.weak.split(',')[0]}.`}`
    },
  },
  houses: {
    title: 'The twelve houses',
    native: 'भाव · Bhava',
    intro: (known) =>
      `Houses are counted whole sign by whole sign from your ${known ? 'lagna' : 'Chandra lagna'}, as in classical Parashari practice. Each house is read from its lord (the planet ruling its sign) and from the planets in it. Kendras (1st, 4th, 7th, 10th) are the pillars, trikonas (1st, 5th, 9th) bring fortune, and dusthanas (6th, 8th, 12th) bring struggle that builds strength.`,
    bullet: (o) =>
      `${cap(houseName(o.house))} in ${RASHI[o.sign]} (${SIGN_EN[o.sign]}), about ${HOUSE_TEXT[o.house - 1].themes}. ${o.lordSentence}${o.occ.length ? ` Planets here: ${list(o.occ.map((x) => `${x.p}${x.mark === 'debilitated' ? ' (debilitated)' : x.mark === 'strong' ? ' (strong)' : ''}`))}.` : ''}`,
  },
  work: {
    title: 'Work and money',
    native: 'कर्म · धन',
    tenth: (o) => `The 10th house (Karma bhava) shows your work. Yours is ${signName(o.sign)}. ${o.lordSentence}${o.occ.length ? ` ${list(o.occ)} in the 10th ${o.occ.length > 1 ? 'shape' : 'shapes'} your public role directly.` : ''}`,
    d10: (o) => `The Dasamsa (D10), the divisional chart for career, rises in ${signName(o.sign)}, ruled by ${SIGN_LORD[o.sign]}. Together these point to fields such as ${o.careers.map((p) => `${CAREER[p].split(', ').slice(0, 3).join(', ')} (${p})`).join('; ')}.`,
    noD10: (lord) => `Without a birth time the D10 career chart is not reliable; from the Moon, fields such as ${CAREER[lord]} suit you.`,
    money: (o) => `Money is read from the 2nd house (savings, Dhana bhava) and the 11th (income, Labha bhava), ruled by ${list(o.lords)}. ${o.rows.map((r, i) => `The ${i === 0 ? '2nd' : '11th'} lord ${r.p} is in the ${ordinal(r.house)}, ${dig(r.dignity)}.`).join(' ')}`,
    dhana: (n) => `You have ${n} dhana yoga${n > 1 ? 's (wealth combinations)' : ' (a wealth combination)'}, listed under Yogas below; ${n > 1 ? 'they work' : 'it works'} best in the dashas of the planets that form them.`,
    noDhana: 'No classic dhana yoga is formed, so income tends to follow steady work rather than windfalls; the 11th lord’s dasha is the time to build.',
  },
  love: {
    title: 'Love and marriage',
    native: 'कलत्र · विवाह',
    seventh: (o) => `The 7th house (Kalatra bhava) shows your partner and marriage. Yours is ${signName(o.sign)}, so you are drawn to someone ${PARTNER_STYLE[o.sign]}. ${o.lordSentence}${o.occ.length ? ` ${list(o.occ)} in the 7th ${o.occ.length > 1 ? 'colour' : 'colours'} the partner and the way you relate.` : ''}`,
    venus: (o) =>
      `Venus (Shukra), the planet of love, is ${dig(o.dignity)} in ${SIGN_EN[o.sign]}${o.house !== null ? `, in your ${ordinal(o.house)} house` : ''}${o.combust ? ', and combust, so affection may be felt more than shown' : ''}.${o.jupiter ? ` Classical texts also read the husband from Jupiter, which is ${dig(o.jupiter.dignity)} in ${SIGN_EN[o.jupiter.sign]}.` : ''}`,
    d9: (o) => `The Navamsa (D9), the chart of marriage and of your inner strength, rises in ${signName(o.d9)}; its 7th sign, ${SIGN_EN[(o.d9 + 6) % 12]}, ruled by ${SIGN_LORD[(o.d9 + 6) % 12]}, is a second view of the spouse.${o.same ? ' Both charts give the same 7th lord, which makes the picture clear.' : ''}`,
    kuja: (s) => `Kuja dosha (the Mars check made before marriage): ${s === 'present' ? 'present, see Doshas below' : s === 'cancelled' ? 'formed but cancelled, see Doshas below' : 'not present'}.`,
  },
  health: {
    title: 'Wellbeing',
    native: 'आरोग्य · Arogya',
    vitality: (o) => `Jyotish reads vitality from the lagna, its lord and the Sun, and the mind from the Moon. Your lagna lord is ${o.lagnaLord}, the Sun ${o.sun} and the Moon ${o.moon}.`,
    body: (o) => `${RASHI[o.sign]} as ${o.known ? 'lagna' : 'Chandra lagna'} links your constitution with ${BODY_DETAIL[o.sign]} in traditional teaching; treat this as a gentle prompt for good habits, not a diagnosis.`,
    strain: (in6, in8) => `${[in6.length ? `${list(in6)} in the 6th` : '', in8.length ? `${list(in8)} in the 8th` : ''].filter(Boolean).join(' and ')} ${in6.length + in8.length > 1 ? 'ask' : 'asks'} for regular rest and care, above all during the ${list([...in6, ...in8])} dasha.`,
    noStrain: 'No planet occupies the 6th or 8th house, a calm sign for health.',
    doctor: 'For any health concern, see a doctor; astrology is for reflection only.',
  },
  yogas: {
    title: 'Yogas: special combinations',
    native: 'योग · Yoga',
    intro: `A yoga is a combination of planets with a known result. Only those whose conditions are fully met in your chart are listed. A yoga gives most in the dasha of the planets that form it.`,
    none: 'None of the major yogas checked here (Gajakesari, Budhaditya, the five Mahapurusha yogas, Raja, Dhana and Neecha Bhanga) is fully formed. That is common and not a bad sign: the planets’ dignity and the dashas carry the chart.',
    noLagna: 'Raja, Dhana and Mahapurusha yogas need the lagna, so they are not checked without a birth time.',
    bullet: (y) => `${y.name} (${y.gloss}): ${y.formedBy}. ${y.notes.join(' ')}`,
  },
  doshas: {
    title: 'Doshas: afflictions and their cancellations',
    native: 'दोष · Dosha',
    intro: 'Doshas are patterns that astrologers check for, above all before marriage. Most are cancelled or softened by other factors, and none decides a life. They are shown with their status so you can read them calmly.',
    bullet: (d) => {
      const st = d.status === 'present' ? 'present' : d.status === 'cancelled' ? 'formed but cancelled' : d.status === 'partial' ? 'partial, so not counted' : 'not present'
      const extra =
        d.id === 'kaalsarp' && d.status === 'present'
          ? ' Note that Kaal Sarp is a modern idea not found in the classical texts such as Brihat Parashara Hora Shastra; many astrologers give it little weight.'
          : d.id === 'kuja' && d.status === 'present'
            ? ' It is traditionally matched with a partner who has the same dosha, and many say it softens after age 28.'
            : ''
      return `${d.name} (${d.gloss}): ${st}. ${d.detail}${d.cancellations.length ? ` Cancelled because ${list(d.cancellations)}.` : ''}${extra}`
    },
  },
  dasha: {
    title: (maha, antar) => `Life periods: ${maha} and ${antar}`,
    native: 'विंशोत्तरी दशा · Vimshottari',
    intro: (o) => `Vimshottari dasha divides a 120-year life into nine planetary periods in a fixed order. You were born in ${NAKSHATRAS[o.nak]}, ruled by ${o.lord}, with ${o.years.toFixed(1)} years of the ${o.lord} period left. Each period's planet acts through the houses it rules and occupies in your chart.`,
    maha: (o) =>
      `Mahadasha (major period): ${o.lord}, from ${fmtDate(o.start, o.tz)} to ${fmtDate(o.end, o.tz)}. ${cap(GRAHA_TEXT[o.lord].dasha)}. ${o.meaning} ${o.strength === 'strong' ? `${o.lord} is strong in your chart, so this is one of your better periods.` : o.strength === 'weak' ? `${o.lord} is under strain in your chart, so results come with effort; the remedies below are aimed at it.` : ''}`,
    antar: (o) =>
      `Antardasha (sub-period): ${o.antar}, from ${fmtDate(o.start, o.tz)} to ${fmtDate(o.end, o.tz)}. ${o.maha === o.antar ? `The first sub-period repeats the major lord, so its themes are at their purest.` : `${cap(GRAHA_TEXT[o.antar].dasha.split(';')[0])}, coloured by ${o.maha}. ${o.meaning}`} ${o.angle === null || o.tense === null ? '' : o.tense ? `${o.antar} sits ${ordinal(o.angle)} from ${o.maha}, a tense angle, so expect some friction between the two agendas.` : `${o.antar} sits ${ordinal(o.angle)} from ${o.maha}, a helpful angle, so the two work together.`}`,
    praty: (lord, end, tz) => `Pratyantardasha (sub-sub-period): ${lord}, until ${fmtDate(end, tz)}.`,
    next: (lord, start, tz) => `Next major period: ${lord} from ${fmtDate(start, tz)}: ${GRAHA_TEXT[lord].dasha.split(';')[0]}.`,
    bullet: (o) =>
      `${o.maha}–${o.antar} from ${fmtDate(o.start, o.tz)} to ${fmtDate(o.end, o.tz)}: ${GRAHA_TEXT[o.antar].dasha.split(';')[0]}${!o.known ? '' : o.ruled.length ? `; ${o.antar} rules your ${list(o.ruled.map(ordinal))} house${o.ruled.length > 1 ? 's' : ''}` : `; ${o.antar} acts for ${o.signLord}, the lord of its sign`}.`,
  },
  sadesati: {
    title: (running) => (running ? 'Sade Sati: now running' : 'Saturn and Sade Sati'),
    native: 'साढ़े साती · Sade Sati',
    intro: `Sade Sati ("seven and a half") is Saturn's passage through the sign before your Moon, your Moon sign and the sign after it, about seven and a half years in all. It comes roughly every thirty years and is a time of pressure that builds maturity.`,
    now: (o) => {
      const { curr, tz } = o
      return `Saturn is now in ${signName(o.sign)}, the ${ordinal(o.house)} sign from your Moon. ${curr?.kind === 'sade-sati' ? `Your Sade Sati runs from ${fmtDate(curr.start, tz)} to ${fmtDate(curr.end, tz)}${o.part !== null ? `, and you are in ${SADE_SATI_TEXT[o.part]}` : ''}.` : curr?.kind === 'ashtama' ? `This is Ashtama Shani (Saturn 8th from the Moon, often called small panoti, until ${fmtDate(curr.end, tz)}): a testing two and a half years for health and plans; go carefully.` : curr?.kind === 'kantaka' ? `This is Kantaka Shani (Saturn 4th from the Moon, until ${fmtDate(curr.end, tz)}): home and peace of mind need extra care.` : 'You are not in Sade Sati now.'}`
    },
    next: (start, tz) => `Your next Sade Sati begins on ${fmtDate(start, tz)}.`,
    help: 'Saturn rewards honest work, patience and service. The traditional help is the Hanuman Chalisa or Shani mantra on Saturdays, and charity to the elderly and to working people.',
  },
  panchang: {
    title: 'Birth panchang: the five limbs of your birth day',
    native: 'जन्म पञ्चाङ्ग · Panchang',
    intro: 'The panchang (five limbs) is the Hindu almanac of the moment. Each limb of your birth time adds a quality.',
    tithi: (o) => `Tithi (lunar day): ${o.shukla ? 'Shukla' : 'Krishna'} ${EN.tithiName(o.tithi)}, the ${ordinal(((o.tithi - 1) % 15) + 1)} day of the ${o.shukla ? 'waxing' : 'waning'} Moon, a ${TITHI_GROUP[o.group]} tithi, ${TITHI_GROUP_TEXT[o.group]}.`,
    vara: (o) => `Vara (weekday, from sunrise): ${VARA[o.vara]} (${WEEKDAY_EN[o.vara]}), ${VARA_TEXT[o.vara]}.${o.sunrise ? ` Sunrise that day was at ${fmtTime(o.sunrise, o.tz)}.` : ''}`,
    nak: (o) => `Nakshatra: ${NAKSHATRAS[o.nak]}, ruled by ${o.lord}.`,
    yoga: (y) => `Yoga (Sun plus Moon): ${YOGAS[y]} (${YOGA_GLOSS[y]}).`,
    karana: (k) => `Karana (half a tithi): ${k}, ${KARANA_GLOSS[k]}.`,
  },
  remedies: {
    title: 'Gentle remedies',
    native: 'उपाय · Upaya',
    intro: 'Remedies in Jyotish aim to steady the mind and align habits with a planet’s good side. The simple ones below are mantra (a short prayer to repeat, often 108 times), the planet’s day, its colour and charity. They are chosen for your current period lords, your lagna lord and any weak planet.',
    gems: 'Gemstones are often sold as remedies; this app does not recommend buying any. The classics put mantra, charity and right action first, and a wrong stone is said to do harm.',
    bullet: (p) => `${p} (${GRAHA_SA[p]}): ${GRAHA_TEXT[p].mantra}; on ${GRAHA_TEXT[p].day}s; wear or keep ${GRAHA_TEXT[p].colour}; give ${GRAHA_TEXT[p].charity}.`,
  },
  headline: (o) => `${RASHI[o.lagna]} ${o.known ? 'lagna' : 'Moon (no lagna)'}, Moon in ${RASHI[o.moonSign]} in ${NAKSHATRAS[o.moonNak]}${o.now ? `; ${o.now.maha}–${o.now.antar} period now` : ''}${o.sadeSati ? '; Sade Sati running' : ''}`,

  plain: {
    headline: (o) => {
      const lifeNow = o.now ? `, and right now life is about ${PLANET_PLAIN[o.now].short}` : ''
      return o.known ? `You come across as ${SIGN_PLAIN[o.lagna].short}, with a ${SIGN_PLAIN[o.moonSign].heartShort} heart${lifeNow}.` : `At heart you’re ${SIGN_PLAIN[o.moonSign].short}${lifeNow}.`
    },
    overview: {
      title: 'Your chart at a glance',
      intro: 'This reading comes from Indian astrology, which maps where the Sun, Moon and planets stood against the stars when you were born.',
      known: (o) => `In short, you come across as ${SIGN_PLAIN[o.lagna].short}, and inside you’re ${SIGN_PLAIN[o.moonSign].heartShort.replace(', ', ' and ')}.`,
      unknown: (o) => `Without ${o.timeKnown ? 'a birth place' : 'a birth time'}, this reading starts from your Moon, which shows your feelings. Inside, you’re ${SIGN_PLAIN[o.moonSign].heartShort.replace(', ', ' and ')}.`,
      chapter: (lord, end, tz) => `Indian astrology splits life into long chapters, each with its own focus. You’re in a chapter about ${PLANET_PLAIN[lord].period}, which runs until ${monthYear(end, tz)}.`,
    },
    lagna: {
      title: (known) => (known ? 'How you come across' : 'Who you are inside'),
      unknown: (s) => `Without a birth time, your Moon stands in for how you meet the world. ${SIGN_PLAIN[s].like}`,
      lord: (s, house) =>
        `${verdict(s, 'The planet that steers your life is in good shape, a classic sign of stamina, confidence and the knack of bouncing back.', 'The planet that steers your life is under some strain, so look after your energy and self-belief on purpose. Regular routines help.', 'The planet that steers your life is of middling strength, so steady effort is what brings results.')} It points your life towards ${AREA_PLAIN[house - 1]}.`,
      touch: (ps, jupiter) => `You also carry a touch of ${list(ps.map((p) => PLANET_PLAIN[p].touch))} in how you come across.${jupiter ? ' There’s a classic sign of protection here too: life tends to catch you when you fall.' : ''}`,
      protection: 'There’s a classic sign of protection here: life tends to catch you when you fall.',
    },
    moon: {
      title: 'Your feelings and inner world',
      heart: (o) => `${SIGN_PLAIN[o.sign].heart}${o.firm ? ' Your Moon is in one of its best spots, so your feelings rest on firm ground.' : o.debilitated ? ' Your Moon is in its hardest spot, so feelings can turn inward. Talking to someone you trust helps.' : ''}`,
      star: (n) => `When you were born, the Moon sat in a patch of sky that marks you as ${NAK_PLAIN[n]}`,
      phase: (o) =>
        o.far
          ? `The Moon was ${o.growing ? 'growing' : 'shrinking'} and bright, well away from the Sun. That points to good emotional bounce-back.`
          : `The Moon was ${o.growing ? 'growing' : 'shrinking'} but still close to the Sun, so your peace of mind needs looking after. Rest, routine and kind company help.`,
    },
    sun: {
      title: 'Your sense of purpose',
      purpose: (o) => `${SIGN_PLAIN[o.sign].purpose}${o.dignity === 'exalted' ? ' Your Sun is at its strongest, so confidence and willpower come easily.' : o.dignity === 'debilitated' ? ' Your Sun is at its weakest here, so confidence is something you build, often with others beside you.' : ''}`,
      area: (h) => `You’ll feel most on purpose through ${AREA_PLAIN[h - 1]}.`,
      western: (o) =>
        o.western !== o.sign
          ? `Star-sign columns would call you ${SIGN_EN[o.western]}. Indian astrology measures against the stars themselves, which puts your Sun in ${SIGN_EN[o.sign]}.`
          : `Your Sun is in ${SIGN_EN[o.sign]} in both Indian astrology and everyday star-sign columns.`,
    },
    planets: {
      title: 'Your strengths and soft spots',
      strong: (ps) => `Where you’re strongest: ${list(ps.map((p) => PLANET_PLAIN[p].word))}. You can count on ${PLANET_PLAIN[ps[0]].strong}.`,
      noStrong: 'No single force in your chart stands out as especially strong, so your gifts grow through steady practice rather than arriving ready-made.',
      weak: (ps) => `Where you need more care: ${list(ps.map((p) => PLANET_PLAIN[p].word))}. Watch for ${PLANET_PLAIN[ps[0]].weak}.`,
      noWeak: 'Nothing in your chart is under real strain, which is a quietly good sign.',
      mixed: (ps) => `${cap(list(ps.map((p) => PLANET_PLAIN[p].word)))} ${ps.length > 1 ? 'sit' : 'sits'} in the middle, with good days and harder ones.`,
    },
    houses: {
      title: 'The areas of your life',
      intro: (known) => `Your chart splits life into twelve areas${known ? '' : ', counted here from your Moon'}.`,
      best: (hs) => `Life feels most supported around ${list(hs.map((h) => AREA_SHORT[h - 1]))}. Put your energy there first.`,
      noBest: 'No area stands far above the rest, so life is fairly evenly balanced.',
      hard: (hs) => `${cap(list(hs.map((h) => AREA_SHORT[h - 1])))} ${hs.length > 1 ? 'ask' : 'asks'} more effort. That effort builds real strength, so don’t give up on them.`,
      noHard: 'No area of life stands out as a struggle.',
    },
    work: {
      title: 'Work and money',
      fields: (fields, s) =>
        `Work that tends to suit you includes ${list(fields)}. ${verdict(s, 'Your career signs are well placed, so steady work tends to get noticed and rewarded.', 'Your career signs are under some strain, so progress comes through persistence. Pick a path and stick with it.', 'Your career signs are mixed, so progress comes through steady, patient effort.')}`,
      dhana: (n) => `Your chart has ${num(n)} classic sign${n > 1 ? 's' : ''} of building wealth. ${n > 1 ? 'They tend' : 'It tends'} to pay off in certain chapters of life rather than all at once.`,
      noDhana: 'There’s no classic sign of sudden wealth, so money tends to come from steady work rather than windfalls.',
      income: (s) => (s === 'weak' ? 'Income can feel uneven at times, so a simple budget and a cushion of savings help.' : s === 'strong' ? 'Income and helpful contacts are well supported, so keep your network warm.' : 'A steady saving habit suits you better than big gambles.'),
    },
    love: {
      title: 'Love and partnership',
      partner: (sign, s) => `You’re drawn to someone ${PARTNER_STYLE[sign]}. ${verdict(s, 'Partnership is well supported in your chart.', 'Close partnership asks for patience and clear talking from both sides.', 'Partnership grows with care and honest talk.')}`,
      venus: (o) =>
        `${verdict(o.venus, 'Love and affection are a strong point for you.', 'Love asks for a little more care, so watch for overspending or taking people for granted.', 'Love and affection are steady, with ups and downs like anyone’s.')}${o.combust ? ' You may feel affection more than you show it, so say it out loud now and then.' : ''}${o.jupiter ? ` Traditional texts also read a woman’s partner from Jupiter, which is ${verdict(o.jupiter, 'well placed', 'under some strain', 'of middling strength')} in your chart.` : ''}`,
      kuja: (s) =>
        s === 'present'
          ? 'Traditional matchmakers would flag a fiery streak for marriage. It’s usually matched with a partner who has the same streak, and many say it softens after your late twenties.'
          : s === 'cancelled'
            ? 'The fiery streak that traditional matchmakers check for is there, but cancelled out, so it’s no concern.'
            : 'The fiery streak that traditional matchmakers check for is not in your chart.',
    },
    health: {
      title: 'Health and energy',
      energy: (o) =>
        `${o.nWeak >= 2 ? 'Your energy needs looking after on purpose: good sleep, regular meals and movement.' : o.nStrong >= 2 ? 'Your chart points to good basic stamina and the ability to recover.' : 'Your energy looks steady overall, and good habits keep it that way.'} Traditionally your chart links you with ${BODY_PLAIN[o.sign]}, so treat that as a nudge towards good habits, not a diagnosis.`,
      rest: (ps) => `Some signs ask for regular rest, especially during life chapters about ${list(ps.map((p) => PLANET_PLAIN[p].short))}.`,
      calm: 'Nothing in your chart points to special strain, which is a calm sign.',
      doctor: 'For any health worry, see a doctor. This reading is for reflection only.',
    },
    yogas: {
      title: 'Special strengths in your chart',
      count: (n, meanings) => `Your chart has ${num(n)} special pattern${n > 1 ? 's' : ''}. ${n > 1 ? 'Together they point' : 'It points'} to ${list(meanings)}.`,
      allWeak: 'Other factors weaken them, so expect them to show gently rather than dramatically.',
      someWeak: 'Some are weakened by other factors, so those show more gently.',
      full: 'They are fully formed, so they’re a real asset.',
      when: (known) => `They tend to show most during the chapters of life linked to the planets behind them.${known ? '' : ' A few patterns need a birth time, so they weren’t checked.'}`,
      none: 'None of the big special patterns is fully formed in your chart. That’s common and nothing to worry about.',
      rest: (known) => `The rest of the chart carries the story.${known ? '' : ' A few patterns need a birth time, so they weren’t checked.'}`,
      meaning: (id) => {
        if (id === 'gajakesari') return 'a good name that protects you'
        if (id === 'budhaditya') return 'a sharp mind'
        if (id.startsWith('mahapurusha-')) return MAHAPURUSHA_PLAIN[id.slice(12) as Graha] ?? 'a gift that stands out'
        if (id.startsWith('yogakaraka-') || id.startsWith('raja-')) return 'rising in status'
        if (id.startsWith('dhana-')) return 'building wealth'
        if (id.startsWith('neecha-')) return 'turning weakness into strength'
        return 'a special gift'
      },
    },
    doshas: {
      title: 'Warning signs, checked calmly',
      present: (ids) => {
        const tips = ids.map((id) => (id === 'kuja' ? 'Matchmakers usually pair a fiery streak with a partner who has the same.' : id === 'kaalsarp' ? 'The bunched-planets idea is modern, and many astrologers give it little weight.' : 'A lonely Moon means feelings can feel unsupported, so keep good company and talk things through.'))
        return `Of the three warning signs astrologers check for, your chart shows ${list(ids.map((id) => DOSHA_PLAIN[id]))}. ${tips.join(' ')}`
      },
      none: 'None of the three warning signs astrologers check for is active in your chart.',
      cancelled: (ids) => `${cap(list(ids.map((id) => DOSHA_PLAIN[id])))} ${ids.length > 1 ? 'are' : 'is'} only there in part or cancelled out, so ${ids.length > 1 ? 'they don’t count' : 'it doesn’t count'}.`,
      calm: 'None of these decides a life. They’re simply things to be aware of.',
    },
    dasha: {
      title: 'This chapter of your life',
      chapter: (o) =>
        `Indian astrology divides life into long chapters. From ${monthYear(o.start, o.tz)} to ${monthYear(o.end, o.tz)} yours is about ${PLANET_PLAIN[o.lord].period}. ${verdict(o.strength, 'The planet behind it is strong in your chart, so it’s one of your better chapters.', 'The planet behind it is under strain in your chart, so results come with effort.', 'The planet behind it is of middling strength, so steady effort pays.')}`,
      opening: (lord, end, tz) => `Until ${monthYear(end, tz)} you’re in its opening part, where these themes are at their purest. ${PLANET_PLAIN[lord].tip}`,
      within: (o) => `Until ${monthYear(o.end, o.tz)} the focus within it is ${PLANET_PLAIN[o.lord].period}.${o.tense === true ? ' The two pull in slightly different directions, so expect some friction.' : o.tense === false ? ' The two work well together.' : ''} ${PLANET_PLAIN[o.lord].tip}`,
      next: (lord, start, tz) => `From ${monthYear(start, tz)}, a new chapter about ${PLANET_PLAIN[lord].period} begins.`,
    },
    sadesati: {
      title: (running) => (running ? 'Saturn’s testing years: happening now' : 'Saturn’s testing years'),
      now: (o) => {
        const phaseTip = o.part === 12 ? ' It’s in the build-up phase now, so clear clutter and prepare.' : o.part === 1 ? ' You’re at its peak, so be patient with yourself and look after your health.' : o.part === 2 ? ' It’s winding down, and money and family get tested, but earlier effort starts to pay off.' : ''
        return o.kind === 'sade-sati'
          ? `About every thirty years, Saturn brings a stretch of pressure lasting seven and a half years. Yours runs until ${monthYear(o.end, o.tz)}, and it builds maturity.${phaseTip}`
          : o.kind === 'ashtama'
            ? `Saturn is in a testing spot for you until ${monthYear(o.end, o.tz)}. Go carefully with health and big plans.`
            : o.kind === 'kantaka'
              ? `Until ${monthYear(o.end, o.tz)}, Saturn puts pressure on home and peace of mind, so give both extra care.`
              : 'You’re not in one of Saturn’s testing stretches right now.'
      },
      next: (start, tz) => `Your next seven-and-a-half-year testing stretch begins in ${monthYear(start, tz)}.`,
      help: 'Saturn rewards honest work, patience and helping others, so lean on those when things feel heavy.',
    },
    panchang: {
      title: 'The day you were born',
      day: (o) =>
        o.beforeSunrise
          ? `You were born before sunrise, so the Indian calendar counts your birth as ${WEEKDAY_EN[o.vara]}, traditionally ${VARA_TEXT[o.vara]}.`
          : `You were born on a ${WEEKDAY_EN[o.vara]}, traditionally ${VARA_TEXT[o.vara]}.`,
      moon: (o) =>
        `The Moon was ${o.growing ? 'growing' : 'shrinking'}, on a day ${TITHI_PLAIN[o.group]}. ${o.karana === 'Vishti' ? 'The smaller time slot you were born in is traditionally avoided for new starts, so you may do best finishing things.' : `The smaller time slot you were born in is traditionally ${KARANA_PLAIN[o.karana] ?? 'a neutral one'}.`}`,
    },
    remedies: {
      title: 'Simple things that may help',
      intro: (ps) => `Traditional remedies are simple: a short prayer, a weekly day, a colour and giving to others. Yours are picked to support ${list(ps.map((p) => PLANET_PLAIN[p].word))}.`,
      example: (p) => `For example, on ${GRAHA_TEXT[p].day}s you could wear ${GRAHA_TEXT[p].colour.replace(' and ', ' or ')}, and give ${PLANET_PLAIN[p].charity}.`,
      gems: 'This app doesn’t recommend buying gemstones. Kindness, steady habits and giving come first.',
    },
  },

  yoga: {
    link: { together: 'together in one sign', exchange: 'exchanging signs (parivartana)', mutual: 'in mutual aspect' },
    weak: (n) => {
      switch (n.kind) {
        case 'debilitated':
          return `${n.p} is debilitated`
        case 'combust':
          return `${n.p} is combust (too close to the Sun)`
        case 'dusthana':
          return `${n.p} sits in the ${ord(n.house)} house, a house of struggle`
        case 'rules':
          return `${n.p} also rules the ${list(n.houses.map(ord))}`
      }
    },
    gajakesari: {
      name: 'Gajakesari yoga',
      gloss: 'the elephant and the lion',
      formedBy: 'Jupiter in a kendra (1st, 4th, 7th or 10th) from the Moon',
      from: (h) => `Jupiter is in the ${ord(h)} sign from the Moon.`,
      weak: 'Jupiter is weak (debilitated, combust or in an enemy sign), so the classics say the yoga gives less.',
    },
    budhaditya: {
      name: 'Budhaditya yoga',
      gloss: 'Mercury with the Sun',
      formedBy: (h) => `the Sun and Mercury together in ${h !== null ? `the ${ord(h)} house` : 'one sign'}`,
      combust: (d) => `Mercury is ${d.toFixed(0)}° from the Sun, inside its combustion orb, so this common yoga works quietly; it is fullest when Mercury is further away.`,
      clear: (d) => `Mercury is ${d.toFixed(0)}° from the Sun, clear of combustion, so the yoga is effective.`,
    },
    mahapurusha: {
      name: (nm) => `${nm} yoga`,
      gloss: (gift) => `one of the five great-person yogas (Pancha Mahapurusha), for ${gift}`,
      formedBy: (p) => `${p} in its own or exaltation sign in a kendra`,
      at: (p, d, h) => `${p} is ${d} in the ${ord(h)} house.`,
      combust: (p) => `${p} is combust, which the texts say dims the yoga.`,
      names: {
        Mars: ['Ruchaka', 'courage, drive and command'],
        Mercury: ['Bhadra', 'intellect, speech and skill in trade'],
        Jupiter: ['Hamsa', 'wisdom, ethics and respect'],
        Venus: ['Malavya', 'grace, comfort and artistic taste'],
        Saturn: ['Sasa', 'authority, endurance and leadership of many'],
      },
    },
    yogakaraka: {
      name: 'Yogakaraka',
      gloss: 'a single planet that rules both a kendra and a trikona, the best planet for this lagna',
      formedBy: (p, hs) => `${p}, lord of the ${list(hs.map(ord))} houses`,
      reduced: (ns) => `Its results are reduced because ${list(ns)}.`,
      good: (p, h) => `${p} is well placed in the ${ord(h)} house, so it can deliver, above all in its dasha.`,
    },
    raja: {
      name: 'Raja yoga',
      gloss: 'a royal combination: a lord of action (kendra) joined to a lord of fortune (trikona)',
      formedBy: (o) => `${o.a} (lord of the ${list(o.ar.map(ord))}) and ${o.b} (lord of the ${list(o.br.map(ord))}), ${o.link}`,
      mixed: (ns) => `Its strength is mixed because ${list(ns)}.`,
      good: 'Both planets are free of the main weaknesses, so the yoga is strong, above all in their dashas.',
    },
    dhana: {
      name: 'Dhana yoga',
      gloss: 'a wealth combination: the lords of income and savings joined to lords of fortune',
      weaker: (ns) => `Weaker because ${list(ns)}.`,
      good: 'Both planets are reasonably strong.',
    },
    neecha: {
      name: 'Neecha Bhanga',
      gloss: 'cancellation of debilitation',
      rule: (r) => {
        switch (r.kind) {
          case 'dispositor-kendra':
            return `${r.q}, lord of the sign it falls in, is in ${kendraFrom(r.from)}`
          case 'exalted-kendra':
            return `${r.q}, which is exalted in that sign, is in ${kendraFrom(r.from)}`
          case 'exaltlord-kendra':
            return `${r.q}, lord of ${r.p}'s exaltation sign, is in ${kendraFrom(r.from)}`
          case 'dispositor-joins':
            return `${r.q} joins or aspects it`
          case 'exchange':
            return `${r.p} and ${r.q} exchange signs`
          case 'navamsa':
            return `${r.p} is exalted in the navamsa`
        }
      },
      formedBy: (p, rules) => `${p}, debilitated, is rescued because ${list(rules)}`,
      note: (n) => `The classics (Phaladeepika, Brihat Parashara Hora Shastra) say a rescued planet gives rise after early struggle, sometimes more than an ordinary one. ${n >= 2 ? 'Two or more rules are met, which counts as strong.' : 'One rule is met.'}`,
    },
  },
  dosha: {
    kemadruma: {
      name: 'Kemadruma',
      gloss: 'the lonely Moon',
      absent: (ps) => `Not formed: ${list(ps)} ${ps.length > 1 ? 'are' : 'is'} next to the Moon (2nd or 12th sign from it).`,
      detail: 'No planet (other than the Sun and the nodes) stands in the sign before or after the Moon.',
    },
    kuja: {
      name: 'Kuja (Mangal) dosha',
      gloss: 'the Mars affliction checked before marriage',
      absent: (o) => `Mars is not in the 1st, 2nd, 4th, 7th, 8th or 12th house from ${o.known ? 'the lagna' : 'the Moon'}.${o.where.length ? ` It is in one of those places counted from ${list(o.where.map((w) => fromWord[w]))}, which most astrologers treat as mild.` : ''}`,
      detail: (o) => `Mars is in the ${ord(o.house)} house from ${o.known ? 'the lagna' : 'the Moon'}${o.also.length ? ` (and also counted from ${list(o.also.map((w) => fromWord[w]))})` : ''}.`,
    },
    kaalSarp: {
      name: 'Kaal Sarp',
      gloss: 'the serpent of time: every planet on one side of the Rahu–Ketu axis',
      type: (h, known) => `${['Anant', 'Kulik', 'Vasuki', 'Shankhpal', 'Padma', 'Mahapadma', 'Takshak', 'Karkotak', 'Shankhachood', 'Ghatak', 'Vishdhar', 'Sheshnag'][h - 1]}${known ? '' : ' (counted from the Moon)'}`,
      present: (o) => `All seven planets lie between ${o.rahuFirst ? 'Rahu and Ketu' : 'Ketu and Rahu'}. By Rahu's house it is the ${o.type} type${o.rahuFirst ? '' : '; with the planets hemmed from Ketu to Rahu some call it Kaal Amrit, a milder form'}.`,
      partial: (out) => `Six planets lie on one side of the nodes and only ${out} is outside, so it is not formed; some astrologers call this a partial Kaal Sarp.`,
      absent: (a, b) => `Planets lie on both sides of the Rahu–Ketu axis (${a} on one side, ${b} on the other).`,
    },
    cancel: (c) => {
      switch (c.kind) {
        case 'with-moon':
          return `${list(c.ps)} ${c.ps.length > 1 ? 'are' : 'is'} with the Moon`
        case 'kendra-moon':
          return `${list(c.ps)} in a kendra from the Moon`
        case 'kendra-lagna':
          return `${list(c.ps)} in a kendra from the lagna`
        case 'jupiter-moon':
          return 'Jupiter aspects the Moon'
        case 'mars-own':
          return 'Mars is in its own sign'
        case 'mars-exalted':
          return 'Mars is exalted'
        case 'textbook':
          return `Mars in the ${ord(c.house)} house in this sign is one of the textbook exceptions`
        case 'yogakaraka':
          return 'for a Cancer or Leo lagna Mars is the yogakaraka, so it does not harm'
        case 'mars-joined':
          return `Mars is joined by ${list(c.ps)}`
        case 'jupiter-mars':
          return 'Jupiter aspects Mars'
        case 'first-protects':
          return `${list(c.ps)} in the 1st house protects`
      }
    },
  },
}

export const VEDIC_WORDS: Record<Lang, VedicWords> = { en: EN, th: TH }
