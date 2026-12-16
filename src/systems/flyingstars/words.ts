// Every word of the Flying Stars reading, kept apart from the rules in
// reading.ts and home.ts. English is here; Thai is in words.th.ts with the
// same shape. The reading code picks one set with pick(FLYINGSTARS_WORDS, lang).
import type { Lang } from '../../i18n/lang'
import type { Element } from '../ninestar/ninestar'
import { mountainLabel, type FormationId, type MansionStar, type Mountain, type NatalChart, type Palace, type Star, type Timeliness } from './flyingstars'
import { PLAIN_FORMATION, PLAIN_KUA, PLAIN_NOTES } from './plainTexts'
import {
  ELEMENT_CURE,
  FORMATION_TEXT,
  KUA_TEXT,
  MANSION_TEXT,
  MONTHS_EN,
  OFFICER_TEXT,
  PAIR_TEXT,
  PALACE_EN,
  PALACE_ZH,
  ROOM_TEXT,
  SOLAR_MONTH_START,
  STAR_FS,
  TIMELINESS_TEXT,
  type FlyingStarText,
} from './texts'
import { TH } from './words.th'

export type Group = 'East' | 'West'
/** What a part of the home is good for, decided by the rules in reading.ts. */
export type GoodFor = 'both' | 'work' | 'rest' | 'everyday'
export type Activity = 'move' | 'renovate' | 'start'

/** The facts one sector line is written from. */
export interface SectorFacts {
  palace: Palace
  base: Star
  mountain: Star
  facing: Star
  mountainState: Timeliness
  facingState: Timeliness
  /** What the mountain star and the facing star bring, in season or out. */
  mountainText: string
  facingText: string
  pair: string
  /** Both stars are in season and differ, so the good side of the pair shows. */
  bothNote: boolean
  suits: string[]
  cures: string[]
}

export interface AfflictionFacts {
  what: 'year' | 'month'
  branch: string
  /** Index of the branch, 0 for 子. */
  branchIndex: number
  centre: string
  five: Palace
  two: Palace
  taiSui: Mountain
  breaker: Mountain
  sanSha: { palace: Palace; mountains: string }
}

export interface FlyingStarsWords {
  /** "a, b and c" in this language. */
  list: (xs: string[]) => string
  palace: Record<Palace, string>
  starFs: Record<Star, FlyingStarText>
  timeliness: Record<Timeliness, { zh: string; en: string }>
  pairText: Record<string, string>
  formation: Record<FormationId, { zh: string; en: string; text: string; good: boolean | null }>
  mansion: Record<MansionStar, { zh: string; en: string; text: string; use: string }>
  kua: Record<Star, { trigram: string; nature: string }>
  officer: Record<string, { zh: string; en: string; text: string }>
  room: typeof ROOM_TEXT
  elementCure: Record<Element, string>
  plainKua: Record<Star, { image: string; short: string }>
  plainFormation: Record<FormationId, string>
  plainNotes: string[]
  /** The twelve animals, from the Rat. */
  animal: string[]
  monthName: string[]
  /** Start of solar month i (0 = the 寅 month), short: "4 Feb". */
  solarStart: (i: number) => string
  /** The same start written out: "4 February". */
  solarStartFull: (i: number) => string
  group: Record<Group, string>
  /** A day of the month in full: "15 December 2026". */
  date: (day: number, month: number, year: number) => string

  sector: {
    /** Cure for a 5 or a 2 out of season. */
    metal: string
    /** Two stars whose elements clash, with the element that bridges them. */
    clash: (ctrl: Element, controlled: Element, bridge: Element) => string
    quarrel: string
    centre: string
  }
  visit: {
    fiveOnHeavy: string
    five: string
    twoOnFive: string
    two: string
    period: string
    threeOnTwo: string
    sevenOnThree: string
    nineOnEarth: string
    taiSui: (zh: string) => string
    breaker: (kind: 'year' | 'month', zh: string) => string
    sanSha: string
  }

  kuaCore: {
    title: string
    p1: (o: { kua: Star; solarYear: number }) => string
    tie: string
    group: (g: Group) => string
    bullet: (m: MansionStar, p: Palace) => string
    plainTitle: string
    plain1: (kua: Star, best: Palace) => string
    plain2: (d: Record<MansionStar, Palace>) => string
    plainTie: string
  }
  kuaUse: {
    title: string
    paragraphs: (d: Record<MansionStar, Palace>) => string[]
    plainTitle: string
    plain: (d: Record<MansionStar, Palace>) => string[]
  }
  sectorLine: (s: SectorFacts) => string
  overlayLine: (p: Palace, star: string, notes: string[]) => string
  affliction: (a: AfflictionFacts) => string
  chartSummary: (c: NatalChart) => string
  sectorsPlain: (o: { b1: Palace; b2: Palace; use: GoodFor; weakest: Palace; weak: boolean; heavy: boolean }) => string[]
  yearPlain: (o: { year: number; five: Palace; two: Palace; avoid: Palace[]; taiSui: Palace; sanSha: Palace; lift: Palace[] }) => string[]
  monthPlain: (o: { start: number; five: Palace; two: Palace; overlap: Palace[] }) => string[]

  natal: {
    title: (name: string) => string
    plainTitle: (name: string) => string
    facing: (o: { name: string; c: NatalChart; start: number }) => string
    method: (c: NatalChart) => string
    voidLine: (c: NatalChart) => string
    forms: (forms: FormationId[]) => string
    formLine: (f: FormationId) => string
    plain: (o: { name: string; facing: Palace; voidLine: boolean; tone: 'favourable' | 'challenging' | 'mixed' }) => string
  }
  rooms: {
    title: (name: string) => string
    intro: string
    plainTitle: (name: string) => string
  }
  layout: {
    title: (name: string) => string
    plainTitle: (name: string) => string
    money: (period: Star, at: Palace[]) => string
    people: (period: Star, at: Palace[]) => string
    quiet: (at: Palace[]) => string
    overall: (best: Palace[], weakest: Palace[]) => string
    house: (o: { sitting: Palace; houseGroup: Group; houseGua: Star; group: Group; fits: boolean; back: MansionStar; front: MansionStar }) => string
    both: (bed: Palace[], desk: Palace[]) => string
    plain: (o: { money: Palace[]; desk: Palace[]; people: Palace[]; bed: Palace[]; quiet: Palace[]; fits: boolean }) => string[]
  }
  year: {
    title: (name: string, year: number) => string
    intro: string
    plainTitle: (name: string) => string
  }
  month: {
    title: (name: string, start: number) => string
    native: (branch: string) => string
    intro: string
    plainTitle: (name: string) => string
  }
  next: {
    title: (name: string, year: number) => string
    p: (o: { five: Palace; two: Palace; m5: Star; f5: Star; m2: Star; f2: Star; sanSha: Palace }) => string
    plainTitle: (name: string) => string
    plain: (o: { year: number; five: Palace; two: Palace; sanSha: Palace; sanShaCovered: boolean }) => string[]
  }
  none: { title: string; p: string; plainTitle: string; plain: string }
  notes: { title: string; paragraphs: (centre: string) => string[]; plainTitle: string }
  headKua: (o: { kua: Star; group: Group; best: Palace }) => string
  headHome: (o: { name: string; c: NatalChart }) => string
  headJoin: (parts: string[]) => string
  plainHeadline: (o: { kua: Star; best: Palace; home?: { name: string; spot: Palace } }) => string

  calendar: {
    activity: Record<Activity, string>
    activityShort: Record<Activity, string>
    reasonBreaker: string
    reasonNothing: string
    reasonAvoid: (words: string[]) => string
    reasonSuits: (words: string[], close: boolean) => string
    reasonClose: string
    reasonOfficer: string
  }
}

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
/** A bearing to one decimal place, "182.5°". */
export const deg = (n: number) => `${Math.round(n * 10) / 10}°`
const uniq = <T,>(xs: T[]) => [...new Set(xs)]
const P = PALACE_EN
/** "the south and the north-west": parts of a home in plain words. */
const spots = (ps: Palace[]) => list(uniq(ps).map((p) => `the ${P[p]}`))
/** "is the best place" or "are the best places". */
const bestPlace = (ps: Palace[]) => (uniq(ps).length > 1 ? 'are the best places' : 'is the best place')
const MONTH_FULL: Record<string, string> = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' }
const fullDate = (d: string) => d.replace(/[A-Z][a-z]{2}$/, (m) => MONTH_FULL[m] ?? m)
const GOOD_FOR: Record<GoodFor, string> = { both: 'work or a busy living area, and also for sleep', work: 'work or a busy living area', rest: 'sleep or quiet study', everyday: 'everyday living' }
const ANIMAL = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig']
const mz = (m: MansionStar) => `${MANSION_TEXT[m].zh} ${MANSION_TEXT[m].en}`

export const EN: FlyingStarsWords = {
  list,
  palace: PALACE_EN,
  starFs: STAR_FS,
  timeliness: TIMELINESS_TEXT,
  pairText: PAIR_TEXT,
  formation: FORMATION_TEXT,
  mansion: MANSION_TEXT,
  kua: KUA_TEXT,
  officer: OFFICER_TEXT,
  room: ROOM_TEXT,
  elementCure: ELEMENT_CURE,
  plainKua: PLAIN_KUA,
  plainFormation: PLAIN_FORMATION,
  plainNotes: PLAIN_NOTES,
  animal: ANIMAL,
  monthName: MONTHS_EN,
  solarStart: (i) => SOLAR_MONTH_START[i],
  solarStartFull: (i) => fullDate(SOLAR_MONTH_START[i]),
  group: { East: 'East', West: 'West' },
  date: (d, m, y) => `${d} ${MONTHS_EN[m - 1]} ${y}`,

  sector: {
    metal: `Calm the earth stars with ${ELEMENT_CURE.metal}. Avoid red, candles and heavy noise or drilling here.`,
    clash: (ctrl, controlled, bridge) => `The stars clash (${ctrl} controls ${controlled}). The classic bridge (通關) is ${ELEMENT_CURE[bridge]}.`,
    quarrel: `Quarrel energy: soften it with ${ELEMENT_CURE.fire}.`,
    centre: 'Keep the centre of the home open, tidy and uncluttered.',
  },
  visit: {
    fiveOnHeavy: 'the visiting Five Yellow meets a 5 or 2 already here: the heaviest spot of the period, keep it still and use metal',
    five: 'the visiting Five Yellow arrives: no renovation or drilling here, keep it quiet and use metal',
    twoOnFive: 'the visiting Sickness Star meets the natal 5: look after health, keep the area calm and use metal',
    two: 'the visiting Sickness Star arrives: keep the area bright, airy and calm, and use metal',
    period: 'the period star visits: a good time to use this area more',
    threeOnTwo: 'the visiting 3 meets a 2: quarrels; calm it with fire colours',
    sevenOnThree: 'the visiting 7 meets a 3: watch for theft',
    nineOnEarth: 'the visiting 9 feeds the earth stars here: avoid red and heat',
    taiSui: (zh) => `the Grand Duke (太歲) sits at ${zh}: do not dig there, and do not face it at work; having it behind you is fine (太歲可坐不可向)`,
    breaker: (kind, zh) => `the ${kind === 'year' ? 'Year Breaker (歲破)' : 'Month Breaker (月破)'} sits at ${zh}: no renovation there`,
    sanSha: 'the Three Killings (三煞) sit here: avoid starting building work here, and do not sit with your back to it; facing it is fine (三煞可向不可坐)',
  },

  kuaCore: {
    title: 'Your Gua number',
    p1: ({ kua, solarYear }) =>
      `Your Gua (命卦, life trigram) is ${kua}, ${KUA_TEXT[kua].trigram}, worked out from your solar birth year ${solarYear} (the Chinese solar year starts at 立春, about 4 February) and your sex. ${cap(KUA_TEXT[kua].nature)}.`,
    tie: `Your number first came out as 5, which has no trigram. By the usual rule a man with 5 takes 2 (坤) and a woman takes 8 (艮); a few schools use 2 for both or 8 for both, so treat this as the common choice, not the only one.`,
    group: (g) =>
      `You belong to the ${g} group (${g === 'East' ? '東四命: Gua 1, 3, 4 and 9' : '西四命: Gua 2, 6, 7 and 8'}). In the Eight Mansions school (八宅) your four good directions are the four ${g === 'East' ? 'east-group directions, north, south, east and south-east' : 'west-group directions, north-west, west, north-east and south-west'}; the other four are your bad directions.`,
    bullet: (m, p) => `${mz(m)}: ${P[p]}, ${MANSION_TEXT[m].text}.`,
    plainTitle: 'Your lucky directions',
    plain1: (kua, best) => `${PLAIN_KUA[kua].image} Worked out from your birth year, your luckiest direction is ${P[best]}, for success and money.`,
    plain2: (d) => `${cap(P[d.tianYi])} helps health and rest, ${P[d.yanNian]} helps relationships, and ${P[d.fuWei]} helps calm focus. Try to avoid ${P[d.jueMing]}, your least lucky direction.`,
    plainTie: 'Your birth year needs a tie-break rule that teachers disagree on, so treat these as the most common answer rather than the only one.',
  },
  kuaUse: {
    title: 'How to use your directions',
    paragraphs: (d) => [
      `Desk: sit so that you face ${P[d.shengQi]} (生氣) for work and money, or ${P[d.fuWei]} (伏位) for calm study. Facing ${P[d.tianYi]} (天醫) helps when you need support from others.`,
      `Bed: point the head of the bed towards ${P[d.tianYi]} (天醫) for rest and health or ${P[d.yanNian]} (延年) for harmony with a partner. Avoid the head towards ${P[d.jueMing]} (絕命) or ${P[d.wuGui]} (五鬼).`,
      `Front door: a door that faces ${P[d.shengQi]}, ${P[d.tianYi]} or ${P[d.yanNian]} suits you best. If yours faces a bad direction, you do not need to move: use a good direction for the desk and bed, and keep the entrance bright and tidy.`,
      `Meetings and travel: when you can choose where you sit, face ${P[d.shengQi]}. On a long day, a chair facing ${P[d.yanNian]} keeps talks friendly.`,
      'Directions are measured with a compass from where you sit or lie, not from the street. Use the direction your face (or the top of your head in bed) points to.',
      'This is the Eight Mansions part. It is personal and does not change with time. The Flying Star part below is about the home and changes with every year and month; when the two disagree, most teachers let Flying Stars decide which room to use and Eight Mansions decide which way to face inside it.',
    ],
    plainTitle: 'Putting your directions to work',
    plain: (d) => [
      `At a desk, sit facing ${P[d.shengQi]} for work and money, or ${P[d.fuWei]} for calm study.`,
      `In bed, point the top of your head towards ${P[d.tianYi]} for rest, or ${P[d.yanNian]} for harmony with a partner. Avoid pointing it towards the ${P[d.jueMing]} or the ${P[d.wuGui]}.`,
      'Check with a phone compass from where you sit or lie. If your front door faces a less lucky way, there is no need to move: the desk and bed matter more.',
    ],
  },
  sectorLine: (s) => {
    const where = s.palace === 'C' ? 'Centre' : `${cap(P[s.palace])} (${PALACE_ZH[s.palace]})`
    const head = `${where}: mountain ${s.mountain}, facing ${s.facing} (base ${s.base}).`
    const people = `People star ${s.mountain} is ${TIMELINESS_TEXT[s.mountainState].en}: ${s.mountainText}.`
    const money = `Money star ${s.facing} is ${TIMELINESS_TEXT[s.facingState].en}: ${s.facingText}.`
    const suits = s.suits.length ? ` Suits: ${list(s.suits)}.` : ''
    const cure = s.cures.length ? ` ${s.cures.join(' ')}` : ''
    return `${head} ${s.pair}${s.bothNote ? ' (both stars are in season now, so the good side of the pair shows more than the warning)' : ''}. ${people} ${money}${suits}${cure}`
  },
  overlayLine: (p, star, notes) => `${cap(P[p])}: visiting star ${star}${notes.length ? `; ${notes.join('; ')}` : ''}.`,
  affliction: (a) =>
    `${a.what === 'year' ? `Year of the ${ANIMAL[a.branchIndex]} (${a.branch})` : `${a.branch} month`}: ${a.centre} in the centre. Five Yellow (五黃) is in the ${P[a.five]}, the Sickness Star (二黑) in the ${P[a.two]}. ${a.what === 'year' ? `Grand Duke 太歲 at ${a.taiSui.zh} (${mountainLabel(a.taiSui)}, ${deg(a.taiSui.centre)}), ` : ''}${a.what === 'year' ? '歲破 Year Breaker' : '月破 Month Breaker'} at ${a.breaker.zh} (${mountainLabel(a.breaker)}), Three Killings 三煞 in the ${P[a.sanSha.palace]} (${a.sanSha.mountains}).`,
  chartSummary: (c) => {
    const f = c.facing
    const s = c.sitting
    return `${s.zh}山${f.zh}向 (sitting ${mountainLabel(s)} ${s.pinyin}, facing ${mountainLabel(f)} ${f.pinyin}), Period ${c.period}, ${c.method === 'replacement' ? '替卦 replacement chart' : '下卦 normal chart'}`
  },
  sectorsPlain: (o) => [
    `The luckiest parts of this home are the ${P[o.b1]} and the ${P[o.b2]}. The ${P[o.b1]} is good for ${GOOD_FOR[o.use]}.`,
    o.weak
      ? `The ${P[o.weakest]} is the weakest spot, so it suits storage, a bathroom or a room you rarely use. ${o.heavy ? 'Metal things you already own, like a brass bowl or a metal lamp, help calm it; avoid red, candles and drilling there.' : 'Keep it tidy and calm; the detail gives a simple traditional fix.'}`
      : `The ${P[o.weakest]} is the least lucky spot, though nothing there is serious.`,
    'Keep the middle of the home open, tidy and uncluttered.',
  ],
  yearPlain: (o) => [
    `From 4 February ${o.year}, the ${P[o.five]} of the home carries the year’s heaviest bad luck, so avoid building work or drilling there. The ${P[o.two]} has low energy this year, so keep it bright, airy and calm.`,
    [
      o.avoid.length ? `Also avoid starting building work in ${spots(o.avoid)}.` : '',
      `At a desk, sit with your back to the ${P[o.taiSui]} rather than facing it, and face the ${P[o.sanSha]} rather than having it behind you.`,
    ].filter(Boolean).join(' '),
    ...(o.lift.length ? [`${cap(spots(o.lift))} gets a lift this year, so it is a good time to use it more.`] : []),
  ],
  monthPlain: (o) => [
    `From ${fullDate(SOLAR_MONTH_START[o.start])}, this month’s touchiest spot is the ${P[o.five]}, and the ${P[o.two]} is low on energy. Monthly effects are light compared with the year’s.`,
    o.overlap.length ? `They land on this year’s touchy spots in ${spots(o.overlap)}, so take extra care to keep things calm there.` : 'They do not land on this year’s touchy spots, so this is an easy month for the home.',
  ],

  natal: {
    title: (name) => `${name}: the natal chart`,
    plainTitle: (name) => `${name}: the big picture`,
    facing: ({ name, c, start }) =>
      `${name} faces ${deg(c.facingDeg)}, in the mountain ${c.facing.zh} (${c.facing.pinyin}, ${mountainLabel(c.facing)}), so it sits ${c.sitting.zh} (${c.sitting.pinyin}, ${mountainLabel(c.sitting)}) at the back. The chart is for Period ${c.period} (${start} to ${start + 19}), when the home was built or moved into.`,
    method: (c) =>
      c.method === 'replacement'
        ? `The facing is ${deg(Math.abs(c.offset))} from the middle of ${c.facing.zh}, leaning towards ${c.leansTo.zh}, so the replacement chart (替卦) is used: the stars that enter the centre are swapped by the replacement verse.${c.replacementSame ? ' For this facing the swap changes nothing, so it matches the normal chart.' : ` The normal chart would put ${c.mountainFlight.original} and ${c.facingFlight.original} in the centre; the replacement chart uses ${c.mountainFlight.center} and ${c.facingFlight.center}.`}`
        : `The facing is ${deg(Math.abs(c.offset))} from the middle of ${c.facing.zh}, inside the middle 9°, so the normal chart (下卦) applies.`,
    voidLine: (c) =>
      `The facing is on the line between ${c.facing.zh} and ${c.leansTo.zh} (${c.voidLine === 'major' ? '大空亡, between two palaces' : '小空亡, between two mountains of one palace'}). Teachers read this as mixed, unsettled qi. Check the compass again from a few spots; if it really sits on the line, read both charts and favour the quieter one.`,
    forms: (forms) => (forms.length ? `Formations: ${forms.map((f) => `${FORMATION_TEXT[f].zh} (${FORMATION_TEXT[f].en})`).join(', ')}.` : 'No special formation, so read the sectors one by one.'),
    formLine: (f) => `${FORMATION_TEXT[f].zh}: ${FORMATION_TEXT[f].text}`,
    plain: (o) =>
      [
        `${o.name} faces ${P[o.facing]}.`,
        o.voidLine ? 'Its front sits right on a boundary line, so check the compass again from a few spots.' : '',
        o.tone === 'favourable' ? 'Overall it is a supportive home.' : o.tone === 'challenging' ? 'Its layout has some weak spots, but simple changes help.' : 'It is an ordinary, workable home, so the room-by-room notes matter most.',
      ].filter(Boolean).join(' '),
  },
  rooms: {
    title: (name) => `${name}: room by room`,
    intro:
      'Each sector carries three stars: the base (運星) shows the period, the mountain star (山星) rules people, health and relationships, and the facing star (向星) rules money and activity. A star in season helps; one out of season shows the risks. Rooms are read from the centre of the home, on a compass grid.',
    plainTitle: (name) => `${name}: room by room`,
  },
  layout: {
    title: (name) => `${name}: how to use the rooms`,
    plainTitle: (name) => `${name}: how to use the rooms`,
    money: (period, at) =>
      `Money and activity: the period's facing star ${period} sits in the ${list(at.map((p) => P[p])) || 'centre'}. ${at.length ? 'A door, a busy living room, a desk or anything that moves (people walking through, a fan, running water) there wakes it up.' : 'It is locked in the centre, so keep the centre open and use the next best sector.'}`,
    people: (period, at) =>
      `Health and relationships: the period's mountain star ${period} sits in the ${list(at.map((p) => P[p])) || 'centre'}. ${at.length ? 'A bedroom there, or something solid and still (a tall cupboard, a wall, a bookcase), supports it.' : 'It is locked in the centre, so use the next best sector for sleep.'}`,
    quiet: (at) => `Keep quiet: ${list(at.map((p) => P[p])) || 'no sector'} ${at.length > 1 ? 'hold' : 'holds'} the natal Five Yellow. Avoid noisy work there and keep it tidy and calm.`,
    overall: (best, weakest) => `Overall the strongest sectors are ${list(best.map((p) => P[p]))}; the weakest are ${list(weakest.map((p) => P[p]))}.`,
    house: (o) =>
      `Eight Mansions check: the house sits in ${P[o.sitting]}, so it is ${o.houseGroup === 'East' ? 'an' : 'a'} ${o.houseGroup} house (宅卦 ${o.houseGua}). You are ${o.group} group, so it ${o.fits ? 'suits you' : 'is not your group; it still works, but lean on your good directions inside it'}. Its back is your ${mz(o.back)} side and its front your ${mz(o.front)} side.`,
    both: (bed, desk) =>
      `Rooms that suit both your Gua and the stars: for sleep, ${list(bed.map((p) => P[p])) || 'none fully, so pick the best mountain star and point the bed head to your 天醫'}; for work, ${list(desk.map((p) => P[p])) || 'none fully, so pick the best facing star and face your 生氣'}.`,
    plain: (o) => [
      [
        o.money.length ? `For money and activity, keep ${spots(o.money)} busy: a door, a desk or people passing through all help.` : 'The best money luck sits in the middle of the home, so keep the middle open and work in the next best spot.',
        o.desk.length ? `For you personally, ${spots(o.desk)} ${bestPlace(o.desk)} to work.` : '',
      ].filter(Boolean).join(' '),
      [
        o.people.length ? `For rest and relationships, ${spots(o.people)} is best for a bedroom, or for something solid and still like a tall bookcase.` : 'The best luck for rest sits in the middle of the home, so sleep in the next best spot.',
        o.bed.length ? `For you personally, ${spots(o.bed)} ${bestPlace(o.bed)} to sleep.` : '',
      ].filter(Boolean).join(' '),
      [
        o.quiet.length ? `Keep ${spots(o.quiet)} calm and quiet, with no noisy work there.` : '',
        o.fits ? 'This home also suits your personal directions.' : 'This home is not a natural match for your personal directions, but it still works if you face your good directions inside it.',
      ].filter(Boolean).join(' '),
    ],
  },
  year: {
    title: (name, year) => `${name}: this year (from 4 February ${year})`,
    intro:
      'The yearly stars visit each sector and change what it brings for the year. Do not start renovation in the sectors of the Five Yellow, the Year Breaker or the Three Killings, and at work do not face the Grand Duke (sit with it behind you) and do not sit with your back to the Three Killings (face them instead).',
    plainTitle: (name) => `${name}: this year`,
  },
  month: {
    title: (name, start) => `${name}: this month (from ${SOLAR_MONTH_START[start]})`,
    native: (branch) => `${branch}月 流月`,
    intro: 'Monthly stars are lighter than yearly ones. They matter most where they land on top of the yearly Five Yellow or Sickness Star.',
    plainTitle: (name) => `${name}: this month`,
  },
  next: {
    title: (name, year) => `${name}: next year (from 4 February ${year})`,
    p: (o) =>
      `In the home that means the Five Yellow moves to the ${P[o.five]} sector (natal stars ${o.m5} and ${o.f5}) and the Sickness Star to the ${P[o.two]} (natal ${o.m2} and ${o.f2}). Plan any building work for sectors clear of both, and of the ${P[o.sanSha]} (三煞).`,
    plainTitle: (name) => `${name}: next year`,
    plain: (o) => [
      `From 4 February ${o.year}, the heaviest bad luck moves to the ${P[o.five]} of the home, and a low-energy influence to the ${P[o.two]}.`,
      `Plan any building work for other parts of the home${o.sanShaCovered ? '' : `, and away from the ${P[o.sanSha]} too`}.`,
    ],
  },
  none: {
    title: 'Your home',
    p: 'Add a home above (its facing direction and when it was built or moved into) to see its Flying Star chart, what each room suits, and this year\'s and month\'s changes.',
    plainTitle: 'Your home',
    plain: 'Add your home above, with the direction its front faces and when you built it or moved in. You will then see which rooms suit what, and what changes this year.',
  },
  notes: {
    title: 'How this was worked out',
    paragraphs: (centre) => [
      'Natal charts follow the Shen school (沈氏玄空), the most widely used method today: the period star goes to the centre, the base stars at the sitting and facing go to the centre of their own charts, and the yin or yang of their mountain (same 元龍) decides whether they fly forwards or backwards. Five borrows the period\'s palace.',
      `When the facing is more than 4.5° from the middle of its mountain, the replacement chart (替卦) is used, with the replacement verse 子癸並甲申，貪狼一路行… The replacement star keeps the flight direction of the original mountain, and Five is not replaced. Some schools only use 替卦 past 3° or only across palace lines; this app uses the 9° middle band.`,
      `Yearly stars change at 立春 (about 4 February) and monthly stars at each solar month (about the 4th to 8th). This year ${centre} is in the centre.`,
      'Cures here use the five elements with things most homes already have. Nothing needs to be bought: moving a bed, a desk or a noisy appliance usually does more than any object.',
    ],
    plainTitle: 'How this was worked out',
  },
  headKua: (o) => `Gua ${o.kua} (${o.group} group), best direction ${P[o.best]}`,
  headHome: ({ name, c }) => `${name}: ${c.sitting.zh}山${c.facing.zh}向, Period ${c.period}${c.formations.length ? `, ${c.formations.map((f) => FORMATION_TEXT[f].zh).join(' ')}` : ''}`,
  headJoin: (parts) => parts.join('; '),
  plainHeadline: (o) => `You are ${PLAIN_KUA[o.kua].short}, and your luckiest direction is ${P[o.best]}${o.home ? `; in ${o.home.name}, the ${P[o.home.spot]} is the luckiest spot` : ''}.`,

  calendar: {
    activity: { move: 'Moving house', renovate: 'Renovating or breaking ground', start: 'Starting work or opening' },
    activityShort: { move: 'Move', renovate: 'Build', start: 'Start' },
    reasonBreaker: '破 Destruction day (月破): avoid important starts',
    reasonNothing: 'the almanac says nothing is suitable today',
    reasonAvoid: (ws) => `the almanac says avoid ${ws.join(', ')}`,
    reasonSuits: (ws, close) => `the almanac lists ${ws.join(', ')} as suitable${close ? ', though it is a 閉 Close day, so keep it simple' : ''}`,
    reasonClose: '閉 Close day: poor for new starts',
    reasonOfficer: 'a good officer, but the almanac does not list it',
  },
}

export const FLYINGSTARS_WORDS: Record<Lang, FlyingStarsWords> = { en: EN, th: TH }
