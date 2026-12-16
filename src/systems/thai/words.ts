// Every word of the Thai astrology reading, kept apart from the rules in
// reading.ts. English is here; Thai is in words.th.ts with the same shape.
// The reading code picks one set with pick(THAI_WORDS, lang).
import type { AspectKind, DignityKey, Direction, KalaKey, PairKind, ReukGroup, TaksaPlace } from 'suriyayatra'
import type { Lang } from '../../i18n/lang'
import { BODY_EN, DAY_PLANET_BODY, DAY_PLANET_EN, DAY_PLANET_TH, S, SIGN_EN, THAI_DIGIT, lunarEn, type Body, type DayPlanet, type ThaiChart, type ThaiPlanet, type YMD } from './thai'
import { PLAIN_AREA, PLAIN_BODY, PLAIN_DAY, PLAIN_HOUSE, PLAIN_MAHA, PLAIN_REUK, fromSemi } from './plainTexts'
import { andList } from '../../core/text'
import { hhmm } from '../../core/time'
import { ASPECT_TEXT, DIGNITY_TEXT, DIRECTION_EN, HOUSE_TEXT, KALA_TEXT, LETTERS, MAHA_TEXT, PAIR_TEXT, PLANET_TEXT, REUK_TEXT, SIGN_TEXT, TAKSA_TEXT, WEEKDAY_TEXT } from './texts'
import { TH } from './words.th'

export type Point = Body | 'ascendant'
export interface PlainLink {
  a: string
  b: string
  good: boolean | null
}
export interface TransitHit {
  aspect: string
  point: string
}
export interface WeekdayWords {
  day: string
  colour: string
  profile: string
  strengths: string
  cautions: string
}

export interface ThaiWords {
  /** "a, b and c" in this language. */
  list: (xs: string[]) => string
  /** Items joined as a run of separate phrases ("a; b; c" in English). */
  semi: (xs: string[]) => string
  date: (d: YMD) => string
  ordinal: (n: number) => string
  /** A planet's short name, e.g. "Sun". */
  body: (b: Body) => string
  /** A planet's full name with its Thai number, e.g. "Sun (๑ อาทิตย์)". */
  bodyName: (b: Body) => string
  dayPlanet: (p: DayPlanet) => string
  dayPlanetName: (p: DayPlanet) => string
  sign: (s: number) => string
  /** "Taurus (พฤษภ)" in English; the sign once in Thai. */
  signFull: (s: number) => string
  /** "2nd house, Wealth (กดุมภะ)". */
  houseName: (h: number) => string
  /** A house's short theme in running text, e.g. "wealth". */
  houseLower: (h: number) => string
  /** The Thai lunar date as written in a sentence. */
  lunar: (c: ThaiChart) => string

  planetText: Record<Body, { rules: string; gift: string; risk: string }>
  signText: { element: string; quality: string; lagna: string }[]
  /** The rising sign's text in lower case, to follow a colon. */
  lagnaLower: (s: number) => string
  houseText: { en: string; about: string }[]
  dignity: Record<DignityKey, { en: string; text: string }>
  dignityList: (ds: DignityKey[]) => string
  weekday: Record<DayPlanet, WeekdayWords>
  /** A weekday's strengths or cautions as a list for a sentence. */
  semiList: (x: string) => string
  /** The weekday's name in the calendar's heading, without the day/night split. */
  weekdayShort: (p: DayPlanet) => string
  taksa: Record<TaksaPlace, { en: string; text: string }>
  letters: Record<DayPlanet, string>
  reuk: Record<ReukGroup, string>
  maha: Record<DayPlanet, string>
  aspect: Record<AspectKind | 'special', string>
  pair: Record<PairKind, string>
  direction: Record<Direction, string>
  directionPlain: Record<Direction, string>
  kala: Record<KalaKey, { en: string; text: string }>

  plainBody: Record<Body, { label: string; gift: string; watch: string }>
  plainHouse: string[]
  plainArea: string[]
  plainDay: Record<DayPlanet, { name: string; short: string; traits: string }>
  plainMaha: Record<DayPlanet, { theme: string; tip: string }>
  plainReuk: Record<ReukGroup, string>

  /** When the birth day starts: the textbook 06:00 or the sunrise time used. */
  start: (c: ThaiChart) => string

  planet: {
    head: (p: ThaiPlanet) => string
    inHouse: (h: number) => string
    good: (gift: string) => string
    weak: (risk: string) => string
    mixed: (gift: string, risk: string) => string
    retro: string
    lordOf: (houses: number[]) => string
  }
  core: {
    title: string
    native?: string
    plainTitle: string
    born: (c: ThaiChart) => string
    previousDay: (start: string) => string
    lagna: (s: number) => string
    lagnaStar: (c: ThaiChart) => string
    noPlace: string
    noTime: string
    plainBorn: (p: DayPlanet) => string
    plainStrengths: (o: { previous: string | null; p: DayPlanet }) => string
    plainLagna: (s: number) => string
    plainAdd: (timeKnown: boolean) => string
  }
  lord: {
    title: string
    native?: string
    plainTitle: string
    p1: (o: { lord: DayPlanet; sign: number; house: number }) => string
    strong: (ds: DignityKey[]) => string
    weak: (ds: DignityKey[]) => string
    even: string
    plain1: (house: number) => string
    plainStrong: string
    plainWeak: string
    plainEven: string
  }
  planets: {
    title: string
    native?: string
    plainTitle: string
    intro: string
    plainBusy: (areas: number[]) => string
    plainNoTime: string
    plainBack: (bodies: Body[]) => string
    plainNoBack: string
  }
  strength: {
    title: string
    native?: string
    plainTitle: string
    strong: (ps: ThaiPlanet[], top: ThaiPlanet[]) => string
    weak: (ps: ThaiPlanet[]) => string
    kendra: (ps: ThaiPlanet[], gentle: ThaiPlanet[]) => string
    plainStrong: (labels: Body[], first: Body) => string
    plainWeak: (labels: Body[], last: Body) => string
    plainGentle: string
    plainEffort: string
  }
  relations: {
    title: string
    native?: string
    plainTitle: string
    intro: string
    bullet: (o: { from: Point; to: Point; kind: AspectKind | 'special'; pairs: PairKind[] }) => string
    label: (x: Point) => string
    plainFirst: (l: PlainLink) => string
    plainGood: (l: PlainLink) => string
    plainBad: (l: PlainLink) => string
    plainNeutral: string
  }
  houses: {
    title: string
    native?: string
    plainTitle: string
    intro: string
    bullet: (o: { house: number; sign: number; lord: DayPlanet; lordHouse: number; score: number; bodies: Body[] }) => string
    plainIntro: string
    plainEasy: (areas: string[]) => string
    plainHard: (areas: string[]) => string
    plainNone: string
  }
  tanusesh: {
    title: string
    native?: string
    plainTitle: string
    p: (o: { planet: DayPlanet; sign: number; house?: number }) => string
    plain1: (body: Body) => string
    plain2: (house: number) => string
  }
  moon: {
    title: string
    native?: string
    plainTitle: string
    p: (n: { th: string; index: number; quarter: number; reuk: ReukGroup }) => string
    plain1: string
    plain2: (r: ReukGroup) => string
  }
  taksaSection: {
    title: string
    native?: string
    plainTitle: string
    p1: (birth: DayPlanet) => string
    names: (good: DayPlanet[], bad: DayPlanet) => string
    colours: (o: { sri: DayPlanet; det: DayPlanet; montri: DayPlanet; bad: DayPlanet }) => string
    bullet: (place: TaksaPlace, p: DayPlanet) => string
    plain1: (birth: DayPlanet) => string
    plain2: (o: { sri: DayPlanet; det: DayPlanet; montri: DayPlanet; bad: DayPlanet }) => string
    plain3: (sri: DayPlanet, bad: DayPlanet) => string
  }
  periods: {
    title: string
    native?: string
    plainTitle: string
    p1: (o: { planet: DayPlanet; start: YMD; end: YMD }) => string
    p2: (o: { planet: DayPlanet; start: YMD; end: YMD }) => string
    p3: (age: number, planet: DayPlanet) => string
    plain1: (planet: DayPlanet, end: YMD) => string
    plain2: (planet: DayPlanet, end: YMD) => string
    plain3: (planet: DayPlanet) => string
    bullet: (r: { lord: DayPlanet; start: YMD; end: YMD; startAge: number }) => string
    next: (r: { lord: DayPlanet; start: YMD; end: YMD; startAge: number }) => string
    plainNext: (r: { lord: DayPlanet; start: YMD; startAge: number }) => string
  }
  transits: {
    title: string
    native?: string
    plainTitle: string
    intro: string
    bullet: (o: { from: YMD; to: YMD; body: Body; sign: number; hits: TransitHit[]; houses: number[] }) => string
    plainTop: (areas: number[]) => string
    plainFirst: (o: { from: YMD; to: YMD; areas: number[] }) => string
    plainCare: string
  }
  advice: {
    title: string
    native?: string
    plainTitle: string
    dirs: (dir: (h: number) => Direction) => string
    colour: (o: { birth: DayPlanet; sri: DayPlanet; det: DayPlanet }) => string
    lagnaLord: (lord: DayPlanet) => string
    plainDirs: (money: Direction, career: Direction) => string
    plainColour: (o: { birth: DayPlanet; sri: DayPlanet; det: DayPlanet }) => string
    plainLagnaLord: (lord: DayPlanet) => string
  }
  headline: (o: { birth: DayPlanet; lagna?: number; period: DayPlanet }) => string
  plainHeadline: (o: { birth: DayPlanet; period: DayPlanet }) => string
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const fmtDate = (d: YMD) => `${d.day} ${MONTHS[d.month - 1]} ${d.year}`
const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`
const list = andList
const semi = (xs: string[]) => xs.join('; ')
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const bodyName = (b: Body) => `${BODY_EN[b]} (${THAI_DIGIT[S.BODY_NUMBER[b]]} ${S.BODY_TH[b]})`
const dayPlanetName = (p: DayPlanet) => `${DAY_PLANET_EN[p]} (${THAI_DIGIT[p]} ${DAY_PLANET_TH[p]})`
const houseName = (h: number) => `${ordinal(h)} house, ${HOUSE_TEXT[h - 1].en} (${S.HOUSE_TH[h - 1]})`
const houseLower = (h: number) => HOUSE_TEXT[h - 1].en.toLowerCase()
const dignityList = (ds: DignityKey[]) => ds.map((d) => DIGNITY_TEXT[d].en).join(', ')
const pointEn = (x: Point) => (x === 'ascendant' ? 'your rising sign' : BODY_EN[x])
const pairEn = (l: { a: string; b: string }) => `your ${l.a} and your ${l.b}`

export const EN: ThaiWords = {
  list,
  semi,
  date: fmtDate,
  ordinal,
  body: (b) => BODY_EN[b],
  bodyName,
  dayPlanet: (p) => DAY_PLANET_EN[p],
  dayPlanetName,
  sign: (s) => SIGN_EN[s],
  signFull: (s) => `${SIGN_EN[s]} (${S.SIGN_TH[s]})`,
  houseName,
  houseLower,
  lunar: (c) => lunarEn(c.lunar),

  planetText: PLANET_TEXT,
  signText: SIGN_TEXT,
  lagnaLower: (s) => `${SIGN_TEXT[s].lagna.charAt(0).toLowerCase()}${SIGN_TEXT[s].lagna.slice(1)}`,
  houseText: HOUSE_TEXT,
  dignity: DIGNITY_TEXT,
  dignityList,
  weekday: WEEKDAY_TEXT,
  semiList: fromSemi,
  weekdayShort: (p) => (WEEKDAY_TEXT[p].day === 'Wednesday (day)' ? 'Wednesday' : WEEKDAY_TEXT[p].day),
  taksa: TAKSA_TEXT,
  letters: LETTERS,
  reuk: REUK_TEXT,
  maha: MAHA_TEXT,
  aspect: ASPECT_TEXT,
  pair: PAIR_TEXT,
  direction: DIRECTION_EN,
  directionPlain: DIRECTION_EN,
  kala: KALA_TEXT,

  plainBody: PLAIN_BODY,
  plainHouse: PLAIN_HOUSE,
  plainArea: PLAIN_AREA,
  plainDay: PLAIN_DAY,
  plainMaha: PLAIN_MAHA,
  plainReuk: PLAIN_REUK,

  start: (c) => (c.dayStart.rule === 'sunrise' ? `sunrise (${hhmm(c.dayStart.minute)} that day)` : '06:00'),

  planet: {
    head: (p) => `${bodyName(p.key)} in ${SIGN_EN[p.sign]} (${S.SIGN_TH[p.sign]}), ${p.degree}°: it rules ${PLANET_TEXT[p.key].rules}.`,
    inHouse: (h) => `In the ${houseName(h)}, it works through ${HOUSE_TEXT[h - 1].about}.`,
    good: (gift) => `Expect its good side: ${gift}.`,
    weak: (risk) => `Watch its weak side: ${risk}.`,
    mixed: (gift, risk) => `It can give ${gift}, or ${risk}, depending on the planets around it.`,
    retro: 'It was moving backwards (พักร์) at your birth, which Thai astrologers read as power that arrives late or in an unusual way.',
    lordOf: (ruled) => `As lord of the ${list(ruled.map(ordinal))} house${ruled.length > 1 ? 's' : ''}, it carries ${list(ruled.map(houseLower))} into this house.`,
  },
  core: {
    title: 'Birth day and rising sign',
    native: 'วันเกิดและลัคนา',
    plainTitle: 'Your birth day and nature',
    born: (c) => {
      const wd = WEEKDAY_TEXT[c.weekday.planet]
      return `You were born on a ${wd.day} (${c.weekday.dayTh}), on the ${lunarEn(c.lunar)} of the Thai calendar (${c.lunar.label}), in the year of the ${c.animalEn} (ปี${c.animal}), Buddhist Era ${c.be}. ${wd.profile} Strengths: ${wd.strengths}. Cautions: ${wd.cautions}.`
    },
    previousDay: (start) => `You were born before ${start}, so by Thai custom your birth day is the day before the calendar date.`,
    lagna: (s) => {
      const t = SIGN_TEXT[s]
      return `Your rising sign (ลัคนา) is ${SIGN_EN[s]} (${S.SIGN_TH[s]}), ${t.element === 'earth' || t.element === 'air' ? 'an' : 'a'} ${t.element} sign of the ${t.quality} kind. ${t.lagna}`
    },
    lagnaStar: (c) => `The rising degree sits in the lunar mansion ${c.lagna!.nakshatra.th}, ${REUK_TEXT[c.lagna!.nakshatra.reuk]}.`,
    noPlace: 'The rising sign needs a birth place with latitude, so it is left out.',
    noTime: 'Without a birth time the rising sign and the houses are left out; the planets by sign still hold.',
    plainBorn: (p) => `You were born on a ${PLAIN_DAY[p].name}. Thai tradition sees ${PLAIN_DAY[p].name} people as ${PLAIN_DAY[p].traits}.`,
    plainStrengths: (o) =>
      `${o.previous ? `You were born before ${o.previous}, so by Thai custom your birth day counts as the day before. ` : ''}Your strengths are ${fromSemi(WEEKDAY_TEXT[o.p].strengths)}. Watch out for ${fromSemi(WEEKDAY_TEXT[o.p].cautions)}.`,
    plainLagna: (s) => `How you come across to others: ${SIGN_TEXT[s].lagna.charAt(0).toLowerCase()}${SIGN_TEXT[s].lagna.slice(1)}`,
    plainAdd: (timeKnown) => `Add your birth ${timeKnown ? 'place' : 'time'} to see how you come across to others.`,
  },
  lord: {
    title: 'Lord of the rising sign',
    native: 'เจ้าเรือนลัคนา',
    plainTitle: 'Where your life energy goes',
    p1: (o) => `${dayPlanetName(o.lord)} rules your rising sign, so it looks after your life as a whole. It sits in ${SIGN_EN[o.sign]} in the ${houseName(o.house)}: your energy flows towards ${HOUSE_TEXT[o.house - 1].about}.`,
    strong: (ds) => `It is strong where it stands (${dignityList(ds)}), which Thai textbooks read as a life that stands on firm ground.`,
    weak: (ds) => `It is weak where it stands (${dignityList(ds)}), so you gain most by building patiently and choosing your company with care.`,
    even: 'It holds no special strength or weakness in that sign, so the planets that touch it decide much of its tone.',
    plain1: (h) => `Much of your life energy goes into ${PLAIN_HOUSE[h - 1]}, so that part of life shapes you more than most.`,
    plainStrong: 'This part of your chart is strong, so you tend to stand on firm ground in life.',
    plainWeak: 'This part of your chart is weaker, so you do best by building patiently and choosing your company with care.',
    plainEven: 'This part of your chart is neither strong nor weak, so the people and events around you shape much of how it plays out.',
  },
  planets: {
    title: 'The planets in your chart',
    native: 'ดาวในดวง',
    plainTitle: 'Your different sides',
    intro: 'Thai astrology uses the star-fixed zodiac, so signs here sit about 24° behind Western ones. Planets are numbered 1 to 9, with 0 for Uranus.',
    plainBusy: (areas) =>
      `Thai astrology reads ten forces in your chart, each one a side of you. Many of them gather around ${andList(areas.map((h) => PLAIN_AREA[h - 1]))}, so ${areas.length > 1 ? 'these take' : 'this takes'} up much of your life.`,
    plainNoTime: 'Thai astrology reads ten forces in your chart, each one a side of you. Add your birth time to see which parts of life each one works through.',
    plainBack: (bodies) =>
      `Your ${andList(bodies.map((b) => PLAIN_BODY[b].label))} ${bodies.length > 1 ? 'were' : 'was'} moving backwards in the sky at your birth. Thai astrologers read this as gifts that arrive late or in unusual ways, so be patient with them.`,
    plainNoBack: 'None of them was moving backwards at your birth, so their gifts tend to show up on time.',
  },
  strength: {
    title: 'Strengths and weak points',
    native: 'กำลังดาว',
    plainTitle: 'What comes easily and what needs care',
    strong: (ps, top) => `Your strongest planets are ${list(ps.map((p) => `${BODY_EN[p.key]} (${dignityList(p.dignities)})`))}. Lean on what they rule: ${semi(top.map((p) => PLANET_TEXT[p.key].gift))}.`,
    weak: (ps) => `Your weaker planets are ${list(ps.map((p) => `${BODY_EN[p.key]} (${dignityList(p.dignities)})`))}. Take extra care with ${semi(ps.map((p) => PLANET_TEXT[p.key].risk))}.`,
    kendra: (ps, ben) =>
      `In the four pillar houses (1st, 4th, 7th and 10th, called เกณฑ์) you have ${list(ps.map((p) => BODY_EN[p.key]))}. ${ben.length ? `Gentle planets there (${list(ben.map((p) => BODY_EN[p.key]))}) give a protected life.` : 'With no gentle planet there, you earn your security by effort.'}`,
    plainStrong: (labels, first) => `Your strongest sides are your ${andList(labels.map((b) => PLAIN_BODY[b].label))}. Lean on them: they bring ${PLAIN_BODY[first].gift}.`,
    plainWeak: (labels, last) => `Go gently with your ${andList(labels.map((b) => PLAIN_BODY[b].label))}. Watch for ${PLAIN_BODY[last].watch}.`,
    plainGentle: 'Gentle forces sit in the four main corners of your chart, which Thai tradition reads as a protected life.',
    plainEffort: 'Your security comes mainly through your own effort, so steady work pays off.',
  },
  relations: {
    title: 'How the planets meet',
    native: 'กุม เล็ง และกระแสพิเศษ',
    plainTitle: 'How your sides work together',
    intro: 'Thai astrology reads planets that share a sign (กุม) or face each other (เล็ง) as the strongest links in a chart.',
    bullet: (o) => `${cap(pointEn(o.from))} and ${pointEn(o.to)}: ${ASPECT_TEXT[o.kind]}.${o.pairs.length ? ` They are ${list(o.pairs.map((k) => PAIR_TEXT[k]))}.` : ''}`,
    label: (x) => (x === 'ascendant' ? 'first impression' : PLAIN_BODY[x].label),
    plainFirst: (l) =>
      `The closest link in your chart ties ${pairEn(l)} together${l.good === true ? ', and the two help each other' : l.good === false ? ', though the two pull against each other' : ''}. These two sides of you rarely act alone.`,
    plainGood: (l) => `${cap(pairEn(l))} help each other, so lean on that pairing.`,
    plainBad: (l) => `${cap(pairEn(l))} pull against each other, so give each its own time and space.`,
    plainNeutral: 'None of these links is clearly friendly or unfriendly, so how they play out depends on what you make of them.',
  },
  houses: {
    title: 'The twelve houses',
    native: 'ภพทั้ง ๑๒',
    plainTitle: 'The areas of your life',
    intro: 'Each house is a whole sign counted from the rising sign. A house is coloured by the planets inside it and by where its lord stands.',
    bullet: (o) =>
      `${ordinal(o.house)} ${HOUSE_TEXT[o.house - 1].en} (${S.HOUSE_TH[o.house - 1]}), ${SIGN_EN[o.sign]}: ${HOUSE_TEXT[o.house - 1].about}. Its lord ${DAY_PLANET_EN[o.lord]} sits in the ${ordinal(o.lordHouse)} house${o.score > 0 ? ' and is strong' : o.score < 0 ? ' and is weak' : ''}, linking it to ${houseLower(o.lordHouse)}.${o.bodies.length ? ` Inside: ${list(o.bodies.map((b) => BODY_EN[b]))}.` : ''}`,
    plainIntro: 'Your chart splits life into twelve areas, from money to marriage, and shows which ones run smoothly for you.',
    plainEasy: (areas) => `Areas that are well supported: ${andList(areas)}. Things here tend to work out with less struggle.`,
    plainHard: (areas) => `Areas that need more patience: ${andList(areas)}. These are not bad, just places to take your time.`,
    plainNone: 'No area stands out as especially easy or hard, so your own effort decides most.',
  },
  tanusesh: {
    title: 'The body remainder',
    native: 'ตนุเศษ',
    plainTitle: 'What keeps you well',
    p: (o) =>
      `Your ตนุเศษ is ${dayPlanetName(o.planet)}. Thai textbooks treat it as a second marker of the self, showing how your body and luck respond. It sits in ${SIGN_EN[o.sign]}${o.house ? ` in the ${houseName(o.house)}` : ''}, so ${HOUSE_TEXT[(o.house ?? 1) - 1].about} matter more to your wellbeing than they first seem.`,
    plain1: (b) => `Thai astrologers look at one more marker to see what keeps your body and luck in good shape. For you it is tied to your ${PLAIN_BODY[b].label}.`,
    plain2: (h) => `It points to ${PLAIN_HOUSE[h - 1]}, so this part of life matters more to your wellbeing than it seems. Keeping it in good order tends to help you feel well.`,
  },
  moon: {
    title: 'Your birth star',
    native: 'ฤกษ์ประจำตัว',
    plainTitle: 'Your instincts and luck',
    p: (n) =>
      `At your birth the Moon stood in ${n.th} (lunar mansion ${n.index + 1} of 27, quarter ${n.quarter}). It belongs to ${S.REUK_TH[n.reuk]}, ${REUK_TEXT[n.reuk]}. This colours your instincts and the kind of luck you attract.`,
    plain1: 'Where the moon stood when you were born shapes your gut instincts and the kind of luck you attract.',
    plain2: (r) => `${PLAIN_REUK[r]}.`,
  },
  taksaSection: {
    title: 'Your eight-planet wheel',
    native: 'ทักษา',
    plainTitle: 'Your lucky colours and names',
    p1: (p) => `ทักษา places the eight weekday planets around you, starting from your birth planet ${dayPlanetName(p)}. Thais use it to choose names, colours and lucky days.`,
    names: (good, bad) => `For names, letters of Fortune, Power and Support help: ${semi(good.map((p) => `${DAY_PLANET_EN[p]} ${LETTERS[p]}`))}. Avoid the Misfortune letters of ${DAY_PLANET_EN[bad]}: ${LETTERS[bad]}.`,
    colours: (o) =>
      `For colours, ${WEEKDAY_TEXT[o.sri].colour} (Fortune), ${WEEKDAY_TEXT[o.det].colour} (Power) and ${WEEKDAY_TEXT[o.montri].colour} (Support) suit you; Thai custom avoids ${WEEKDAY_TEXT[o.bad].colour}, your Misfortune colour.`,
    bullet: (k, p) => `${TAKSA_TEXT[k].en} (${k}): ${dayPlanetName(p)}, ${TAKSA_TEXT[k].text}.`,
    plain1: (p) => `Thai custom uses a wheel based on your ${PLAIN_DAY[p].name} birth to choose lucky colours, days and names.`,
    plain2: (o) =>
      `Colours that suit you are ${WEEKDAY_TEXT[o.sri].colour}, ${WEEKDAY_TEXT[o.det].colour} and ${WEEKDAY_TEXT[o.montri].colour}. Thai custom avoids ${WEEKDAY_TEXT[o.bad].colour} for you, so wear it less on important days.`,
    plain3: (sri, bad) => `If you ever choose a Thai name or nickname, favour the letters linked to ${PLAIN_DAY[sri].name} and avoid those linked to ${PLAIN_DAY[bad].name}. The detail lists them.`,
  },
  periods: {
    title: 'Life periods',
    native: 'มหาทักษา',
    plainTitle: 'Your current life chapter',
    p1: (o) =>
      `Thai astrology divides a 108-year life into eight periods, each ruled by one planet, starting from your birth planet. You are now in the period of ${dayPlanetName(o.planet)}, ${fmtDate(o.start)} to ${fmtDate(o.end)}: ${MAHA_TEXT[o.planet]}.`,
    p2: (o) => `Within it, the sub-period of ${dayPlanetName(o.planet)} runs from ${fmtDate(o.start)} to ${fmtDate(o.end)}, adding ${MAHA_TEXT[o.planet]}.`,
    p3: (age, p) => `This year (running age ${age}), the yearly wheel (ทักษาจร) lands on ${dayPlanetName(p)}: expect ${MAHA_TEXT[p]}.`,
    plain1: (p, end) => `Thai astrology splits life into eight long chapters. You are now in one about ${PLAIN_MAHA[p].theme}, which runs until ${fmtDate(end)}. ${PLAIN_MAHA[p].tip}`,
    plain2: (p, end) => `Inside it, a shorter stretch until ${fmtDate(end)} adds ${PLAIN_MAHA[p].theme}.`,
    plain3: (p) => `This year leans towards ${PLAIN_MAHA[p].theme}. ${PLAIN_MAHA[p].tip}`,
    bullet: (r) => `${dayPlanetName(r.lord)}: age ${r.startAge} (${fmtDate(r.start)} to ${fmtDate(r.end)}), ${MAHA_TEXT[r.lord]}.`,
    next: (r) => `Next comes the period of ${dayPlanetName(r.lord)}, from ${fmtDate(r.start)} (age ${r.startAge}) to ${fmtDate(r.end)}: ${MAHA_TEXT[r.lord]}.`,
    plainNext: (r) => `The next chapter starts on ${fmtDate(r.start)}, when you are ${r.startAge}, and is about ${PLAIN_MAHA[r.lord].theme}.`,
  },
  transits: {
    title: 'The coming six months',
    native: 'ดาวจร',
    plainTitle: 'The next six months',
    intro: 'Thai astrologers watch the slow planets as they move into a new sign or as the Sun lights them up, and check which of your birth planets they meet.',
    bullet: (o) => {
      const hits = o.hits.map((x) => `${x.aspect === 'kum' ? 'joins' : 'faces'} your ${x.point === 'ascendant' ? 'rising sign' : BODY_EN[x.point as Body]}`)
      return `${fmtDate(o.from)} to ${fmtDate(o.to)}: ${BODY_EN[o.body]} in ${SIGN_EN[o.sign]} ${list(hits)}, touching ${list(o.houses.map(houseLower))}.`
    },
    plainTop: (areas) => `Over the next six months, the parts of your life getting the most attention are ${andList(areas.map((h) => PLAIN_AREA[h - 1]))}.`,
    plainFirst: (o) => `The first stretch to watch runs from ${fmtDate(o.from)} to ${fmtDate(o.to)}${o.areas.length ? `, touching ${andList(o.areas.map((h) => PLAIN_AREA[h - 1]))}` : ''}.`,
    plainCare: 'Plan a little more carefully in these areas while they are in focus.',
  },
  advice: {
    title: 'Practical advice',
    native: 'คำแนะนำ',
    plainTitle: 'Practical tips',
    dirs: (d) =>
      `Directions by the houses of your chart: money (2nd) ${DIRECTION_EN[d(2)]}, career (10th) ${DIRECTION_EN[d(10)]}, gains (11th) ${DIRECTION_EN[d(11)]}, home (4th) ${DIRECTION_EN[d(4)]}. Thai custom uses these when placing a desk, a door or a shop.`,
    colour: (o) =>
      `Your birth colour is ${WEEKDAY_TEXT[o.birth].colour}. Your Fortune planet is ${DAY_PLANET_EN[o.sri]}, so its day (${WEEKDAY_TEXT[o.sri].day}) favours asking for money or luck; your Power planet ${DAY_PLANET_EN[o.det]} rules ${WEEKDAY_TEXT[o.det].day}, a good day to negotiate.`,
    lagnaLord: (l) => `Strengthen your rising-sign lord ${DAY_PLANET_EN[l]} by growing its qualities: ${PLANET_TEXT[DAY_PLANET_BODY[l]].gift}.`,
    plainDirs: (m, c) =>
      `Thai custom says ${m === c ? `facing ${DIRECTION_EN[m]} helps with both money and career` : `facing ${DIRECTION_EN[m]} helps with money and facing ${DIRECTION_EN[c]} helps your career`}. Try it when you place a desk or choose a seat.`,
    plainColour: (o) =>
      `Your birth colour is ${WEEKDAY_TEXT[o.birth].colour}. ${PLAIN_DAY[o.sri].name} is a good day to ask for money or a favour, and ${PLAIN_DAY[o.det].name} is good for negotiating.`,
    plainLagnaLord: (l) => `Qualities worth growing: ${PLAIN_BODY[DAY_PLANET_BODY[l]].gift}.`,
  },
  headline: (o) => `${WEEKDAY_TEXT[o.birth].day}-born${o.lagna != null ? `, ${SIGN_EN[o.lagna]} rising (ลัคนา${S.SIGN_TH[o.lagna]})` : ''}, now in the ${DAY_PLANET_EN[o.period]} period`,
  plainHeadline: (o) => `You are a ${PLAIN_DAY[o.birth].name} person, ${PLAIN_DAY[o.birth].short}, now in a life chapter about ${PLAIN_MAHA[o.period].theme}.`,
}

export const THAI_WORDS: Record<Lang, ThaiWords> = { en: EN, th: TH }
