// Every word of the Nine Star Ki reading, kept apart from the rules in
// reading.ts. English is here; Thai is in words.th.ts with the same shape.
// The reading code picks one set with pick(NINESTAR_WORDS, lang).
import type { Lang } from '../../i18n/lang.ts'
import type { Star } from './ninestar.ts'
import { PALACE_EN, STARS } from './ninestar.ts'
import { MONTH_FULL, NUMBER_WORD, PERIOD_PLAIN, homeSpot } from './plainTexts.ts'
import { ELEMENT_EN, KEISHA_TEXT, PALACE_THEME, RELATION_TEXT, STAR_TEXT } from './texts.ts'
import { TH } from './words.th.ts'
import { andList as list } from '../../core/text/index.ts'
import type { NineStarWords } from './words.types.ts'

export type { PeriodDirs, NineStarWords } from './words.types.ts'

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const byStar = <T,>(f: (s: Star) => T) => Object.fromEntries(([1, 2, 3, 4, 5, 6, 7, 8, 9] as Star[]).map((s) => [s, f(s)])) as Record<Star, T>

export const EN: NineStarWords = {
  list,
  starEn: byStar((s) => STARS[s].en),
  colour: byStar((s) => STARS[s].colour),
  palace: PALACE_EN,
  element: ELEMENT_EN,
  starText: STAR_TEXT,
  palaceTheme: PALACE_THEME,
  keisha: KEISHA_TEXT,
  relation: RELATION_TEXT,
  periodPlain: PERIOD_PLAIN,
  numberWord: NUMBER_WORD,
  monthStart: (start, year) => {
    const [dd, mon] = start.split(' ')
    return `${dd} ${MONTH_FULL[mon]} ${year}`
  },
  monthStartShort: (start, year) => `${start} ${year}`,
  homeSpot,
  natureBrief: (s) => STAR_TEXT[s].nature.split('.')[0],
  palaceBrief: (p) => PALACE_THEME[p].text.split('.')[0],
  palaceShort: (p) => PALACE_THEME[p].name.split(' (')[0].toLowerCase(),

  core: {
    title: 'Your stars',
    plainTitle: 'Your signs',
    main: (o) => `Your main star (本命星, from your birth year ${o.year}) is ${o.star}, a ${o.element} star linked to the trigram ${o.trigram} and the ${o.home}. Its image is ${o.image}.`,
    month: (o) => `Your month star (月命星) is ${o.star}, a ${o.element} star. The main star shows how you meet the world as an adult; the month star shows your inner temperament and how you were as a child.`,
    day: (star) => `Your day star (日命星) is ${star}. Some Japanese schools use it for finer detail about daily habits.`,
    plainMain: (o) => `In this Japanese tradition everyone has a number from one to nine. Your birth-year number is ${o.number}, called ${o.name}, and its image is ${o.image}.`,
    plainMonth: (o) => `Your birth-month number is ${o.number}, called ${o.name}. It shows your inner side and how you were as a child.`,
  },
  character: {
    title: 'Character',
    plainTitle: 'Your personality',
    as: (ja, nature) => `As ${ja}, you are ${nature}.`,
    strengths: (s) => `Strengths: ${s}.`,
    watch: (s) => `Watch out for ${s}.`,
    inner: (ja, nature) => `Underneath, your month star ${ja} gives an inner side that is ${nature}.`,
    tilt: (o) => `Your tilt palace (傾斜宮), where your main star lands on your month-star board, is the ${o.palace} (${o.ja}). ${cap(o.text)}.`,
    noTilt: 'Your main star is 五黄 and also your month star, so schools disagree about the tilt palace; it is left out here.',
    plainNature: (n) => `You are ${n}.`,
    plainStrengths: (s, w) => `Your strengths are ${s}. Watch out for ${w}.`,
    plainDeep: (t) => `Deep down ${t}.`,
    plainDeepNature: (n) => `Deep down you are ${n}.`,
    keishaPlain: (t) => t.split(': ').slice(1).join(': ').replace(/^inside /, ''),
  },
  life: {
    title: 'Work, love and wellbeing',
    plainTitle: 'Work, love and wellbeing',
    work: (s) => `Work: ${s}.`,
    love: (s) => `Love: ${s}.`,
    body: (ja, body) => `Wellbeing: Nine Star Ki links ${ja} to the ${body}.`,
    plainWork: (s) => `At work you do well in ${s}.`,
    plainLove: (s) => `In love you are ${s}.`,
    plainBody: (b) => `Tradition links your sign with the ${b}. This is a traditional idea, not medical advice.`,
  },
  compat: {
    title: 'Compatibility',
    plainTitle: 'Who you get on with',
    p1: (o) => `Compare your main star with another person's main star. Stars whose element feeds yours (${o.feeds}) are the classic best match (相生). Stars of the same element (${o.same}) feel easy and familiar.`,
    p2: (o) => `Stars you feed (${o.youFeed}) are good too, though you give more. Stars in a controlling relationship (${o.control}) bring friction or lessons; that does not rule a relationship out, but it takes more care.`,
    bullet: (star, text) => `${star}: ${text}.`,
    plain1: (o) => `Compare your birth-year sign with another person's. People born under ${o.feeds} tend to support you best, and those under ${o.same} feel easy and familiar.`,
    plain2: (o) => `You give more to people under ${o.youFeed}, which is good but can tire you. With people under ${o.control}, expect more friction, though it can still work with care.`,
  },
  year: {
    title: (thisYear, y) => `${thisYear ? 'This year' : 'Next year'}: ${y} to ${y + 1}`,
    plainTitle: (thisYear) => `${thisYear ? 'This year' : 'Next year'} for you`,
    p1: (o) => `The Nine Star Ki year runs from 4 February ${o.y} to 3 February ${o.y + 1}, with ${o.centre} in the centre. This year your star sits in the ${o.palaceName}: ${o.palaceText}.`,
    dirs: (d) =>
      d.best.length
        ? `Best directions to move, travel or face: ${list(d.best)}${d.good.length ? `; also good: ${list(d.good)}` : ''}. Avoid moving or long trips towards ${list(d.bad)}.`
        : d.good.length
          ? `Good directions to move, travel or face: ${list(d.good)}. Avoid moving or long trips towards ${list(d.bad)}.`
          : `No direction is fully lucky for you this year, so keep moves small. Avoid ${list(d.bad)} most of all.`,
    plain1: (o) => `From early February ${o.y} to early February ${o.y + 1} is ${o.short} for you. ${o.text}`,
    plain2: (d) =>
      `${d.best.length || d.good.length ? `Good directions for trips or a move: ${list([...d.best, ...d.good])}.` : 'No direction is fully lucky, so keep moves small.'} Avoid moving house or long trips towards the ${list(d.badNames)}.`,
  },
  months: {
    title: 'The next twelve months',
    plainTitle: 'Month by month',
    intro:
      'Each solar month starts on a fixed solar term (about the 4th to 8th of the Western month). The palace your star visits sets the mood of the month, and the best directions are where to go for trips, meetings or a move.',
    bullet: (o) =>
      `From ${o.start} (${o.branch} month, ${o.centre} centre): ${o.palace} palace, ${o.text}. ${o.best.length ? `Best: ${list(o.best)}.` : o.good.length ? `Good: ${list(o.good)}.` : 'No lucky direction, so keep trips short.'}`,
    plainIntro: (bright) =>
      `Each month here begins around the 4th to 8th of the calendar month. ${bright.length ? `Your brighter months start on ${list(bright.slice(0, 4))}${bright.length > 4 ? ', among others' : ''}.` : 'No month in the next year stands out as especially bright, so keep a steady pace.'}`,
    plainLow: (low) => `${low.length > 1 ? 'Quiet, low-energy months start' : 'The quiet, low-energy month starts'} on ${list(low)}, so use ${low.length > 1 ? 'them' : 'it'} to rest and plan.`,
    plainTurn: (turn) => `${turn.length > 1 ? 'Turning points come' : 'A turning point comes'} on ${list(turn)}, so avoid starting big ventures then.`,
  },
  advice: {
    title: 'Practical advice',
    plainTitle: 'Everyday tips',
    colour: (colour, home) => `Your star colour is ${colour}; wearing or placing it in your home palace, the ${home}, is the traditional way to strengthen your luck.`,
    trip: (dir) =>
      dir
        ? `For a lucky trip this year (吉方位旅行), go ${dir} and stay at least one night; the further and longer, the stronger the effect, according to the tradition.`
        : 'This year has no fully lucky direction for you, so keep trips short and avoid moving house if you can.',
    moving: 'Before moving house, check both the year and the month directions on the calendar. A move against the year direction is said to last for years, against the month direction for months.',
    measure: 'Nine Star Ki directions are measured from where you sleep: 30° each for north, south, east and west, and 60° each for the four corners.',
    plainColour: (colour, spot) => `Your lucky colour is ${colour}. Wearing it, or keeping it in ${spot}, is the traditional way to strengthen your luck.`,
    plainTrip: (dir) => (dir ? `For a lucky trip this year, head ${dir} and stay at least one night.` : 'No direction is fully lucky for you this year, so keep trips short and avoid moving house if you can.'),
    plainMoving: 'Before moving house, check the good and bad directions for both the year and the month, measured from where you sleep.',
  },
  headline: (o) => `${o.ja} ${o.en}, month star ${o.month}${o.tilt ? `, ${o.tilt}傾斜` : ''}; this year ${o.palace} palace`,
  plainHeadline: (nature, short) => `At heart you are ${nature}, and this year is ${short} for you.`,
}

export const NINESTAR_WORDS: Record<Lang, NineStarWords> = { en: EN, th: TH }
