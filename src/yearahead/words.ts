// Every word of the Year ahead page's month and date texts, kept apart from the
// rules in yearAhead.ts. Each row leads with everyday words and keeps the art's
// own terms for a small grey note (Po's plain-words rule, ROADMAP 8e). The
// plain words come from the arts' own plain sets where they exist (PLAIN_LUCK,
// planetPlain, plainTransit, PERIOD_PLAIN) so the page says what Readings says. English is here; Thai is in
// words.th.ts with the same shape. The rules pick one set with pick(YA_WORDS, lang).
import type { Lang } from '../i18n/lang'
import type { YMD } from '../calendar/gooddays/types'
import type { Verdict } from '../shared/flow'
import type { Branch, Stem } from '../core/ganzhi'
import type { Aspect } from '../systems/western/western'
import type { Palace } from '../systems/ninestar/ninestar'
import type { PalaceName } from '../systems/ziwei/ziwei'
import type { Body } from '../systems/thai/thai'
import { BAZI_WORDS } from '../reading/baziWords'
import { PLAIN_LUCK, type PlainFacts } from '../chart/plainLuck'
import { VEDIC_WORDS } from '../systems/vedic/words'
import type { Graha } from '../systems/vedic/vedic'
import { WESTERN_WORDS } from '../systems/western/words'
import { PALACE_EN } from '../systems/ninestar/ninestar'
import { PERIOD_PLAIN } from '../systems/ninestar/plainTexts'
import { PALACE_TEXT } from '../systems/ziwei/texts'
import { PERSONAL_MONTH, PERSONAL_YEAR } from '../systems/numerology/texts'
import { BODY_EN, SIGN_EN } from '../systems/thai/thai'
import { HOUSE_TEXT as THAI_HOUSE } from '../systems/thai/texts'
import { TH } from './words.th'
import { andList as list } from '../core/text'
import { areasOf } from './areas'
import type { ArtId } from '../arts/types'


export type Strength = 'strong' | 'mixed' | 'weak'
export type Samjae = '들삼재' | '눌삼재' | '날삼재'
export type ThaiPoint = Body | 'ascendant'

/** One Thai trigger: a slow planet's sign change (or the Sun's) setting off birth points. */
export interface ThaiTrigger {
  body: Body
  sign: number
  joins: ThaiPoint[]
  faces: ThaiPoint[]
  houses: number[]
  from: YMD
  to: YMD
}

/**
 * Every month row and date on the page has a title and text in everyday words,
 * and a term: the art's own words for it, shown after them in small grey type.
 */
export interface YaWords {
  /** Month names, January first. */
  months: string[]
  /** "15 Mar 2026". */
  date: (d: YMD) => string
  /** "March 2026". */
  monthLabel: (year: number, month: number) => string
  /** Each art's name and what it reads, for this page. */
  art: Partial<Record<ArtId, { name: string; how: string }>>

  bazi: {
    monthTitle: (f: PlainFacts) => string
    monthText: (f: PlainFacts) => string
    monthTerm: (gz: string) => string
    yearTitle: (verdict: Verdict) => string
    yearTerm: (gz: string) => string
    luckTitle: string
    luckTerm: (stem: Stem, branch: Branch) => string
  }
  vedic: {
    monthTitle: (maha: string, antar: string) => string
    monthText: (o: { antar: string; until: YMD; as: Strength }) => string
    monthTerm: (maha: string, antar: string) => string
    mahaTitle: (lord: string) => string
    mahaText: (lord: string, years: number) => string
    mahaTerm: (lord: string) => string
    antarTitle: (lord: string) => string
    antarText: (lord: string, months: number, s: Strength) => string
    antarTerm: (maha: string, antar: string) => string
  }
  western: {
    title: (hits: Aspect[]) => string
    text: (hits: Aspect[], more: number) => string
    term: (hits: Aspect[], more: number) => string
    noneTitle: string
    noneText: string
    noneTerm: string
    returnTitle: (body: 'Saturn' | 'Jupiter') => string
    returnText: (body: 'Saturn' | 'Jupiter') => string
    returnTerm: (body: 'Saturn' | 'Jupiter') => string
    birthdayTitle: string
    birthdayText: string
    birthdayTerm: string
    retroTitle: string
    retroText: (until: YMD) => string
    retroTerm: string
  }
  ninestar: {
    monthTitle: (p: Palace) => string
    monthText: (p: Palace) => string
    monthTerm: (p: Palace) => string
    yearTitle: (p: Palace) => string
    yearText: (p: Palace) => string
    yearTerm: (p: Palace) => string
  }
  ziwei: {
    monthTitle: (name: PalaceName) => string
    monthText: (good: number, caution: number) => string
    monthTerm: (name: PalaceName) => string
    yearTitle: (name: PalaceName) => string
    yearText: (name: PalaceName) => string
    yearTerm: (name: PalaceName) => string
  }
  numerology: {
    monthTitle: (n: number) => string
    monthTerm: (shown: number) => string
    yearTitle: (n: number) => string
    yearText: (n: number) => string
    yearTerm: (shown: number) => string
  }
  saju: {
    title: (kind: Samjae) => string
    text: string
    term: (stem: string, branch: string, kind: Samjae) => string
  }
  thai: {
    /** The parts of life the month's triggers touch, most often first. */
    title: (houses: number[]) => string
    /** One trigger in everyday words: when, and which parts of life. */
    trigger: (t: ThaiTrigger) => string
    /** One trigger in the art's words: which planet, in which sign, meets which birth points. */
    term: (t: ThaiTrigger) => string
    /** How the triggers of one month are run together. */
    join: (xs: string[]) => string
    joinTerms: (xs: string[]) => string
  }
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const SHORT = MONTHS.map((m) => m.slice(0, 3))
const date = (d: YMD) => `${d.day} ${SHORT[d.month - 1]} ${d.year}`
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const pointName = (b: string) => (b === 'Ascendant' ? 'rising sign' : b === 'Midheaven' ? 'Midheaven (career point)' : b)
const SAMJAE_WAY: Record<Samjae, string> = { 들삼재: 'coming in', 눌삼재: 'staying', 날삼재: 'going out' }
const SAMJAE_TITLE: Record<Samjae, string> = {
  들삼재: 'The first of three careful years begins',
  눌삼재: 'The second of three careful years begins',
  날삼재: 'The last of three careful years begins',
}
const VERDICT_WORD: Record<Verdict, string> = { favourable: 'a good year', mixed: 'a mixed year', challenging: 'a demanding year' }
const planet = (g: string) => VEDIC_WORDS.en.planetPlain[g as Graha]
/** What a Vedic planet brings, by how strong it is in the chart. */
const brings = (g: string, s: Strength) => (s === 'strong' ? `expect ${planet(g).strong}` : s === 'weak' ? `watch for ${planet(g).weak}` : `the focus is ${planet(g).period}`)
const hit = (a: Aspect) => `${a.a} ${a.name.toLowerCase()} your ${pointName(a.b)}`
const thaiHouse = (h: number) => THAI_HOUSE[h - 1].en.toLowerCase()
const days = (t: { from: YMD; to: YMD }) => (t.from.month === t.to.month ? `${t.from.day} to ${date(t.to)}` : `${date(t.from)} to ${date(t.to)}`)

/** A Bazi month in plain words: what each half brings, whether it helps, and where to take care. */
function baziMonth(f: PlainFacts): string {
  const theme = BAZI_WORDS.en.rolePlain
  const tone = (t: PlainFacts['stemTone']) => (t === 'good' ? ', and it goes your way' : t === 'bad' ? ', and it takes extra effort' : '')
  const a = theme[f.stemGod].theme
  const b = theme[f.branchGod].theme
  const both = f.stemTone && f.stemTone === f.branchTone
  const head =
    a === b
      ? `${cap(a)}${tone(f.stemTone ?? f.branchTone)}.`
      : both
        ? `Early in the month: ${a}. Later: ${b}. ${f.stemTone === 'good' ? 'Both go your way.' : 'Both take extra effort.'}`
        : `Early in the month: ${a}${tone(f.stemTone)}. Later: ${b}${tone(f.branchTone)}.`
  const { care, help } = areasOf(f)
  const area = PLAIN_LUCK.en.area
  return [head, care.length ? `Take care with ${list(care.map((k) => area[k]))}.` : '', help.length ? `Help comes through ${list(help.map((k) => area[k]))}.` : ''].filter(Boolean).join(' ')
}

export const EN: YaWords = {
  months: MONTHS,
  date,
  monthLabel: (y, m) => `${MONTHS[m - 1]} ${y}`,
  art: {
    bazi: { name: 'Bazi', how: 'compares each Chinese month with your birth chart (month pillars, 月柱)' },
    vedic: { name: 'Hindu', how: 'follows the chapter of life you are in and the shorter stretch inside it, each ruled by a planet (Vimshottari dasha)' },
    western: { name: 'Western', how: 'watches the slow planets, Jupiter to Pluto, as they touch the main points of your birth chart (transits)' },
    ninestar: { name: 'Nine Star Ki', how: 'looks at which square of the month’s board your own star sits in' },
    ziwei: { name: 'Zi Wei', how: 'finds the part of your life each lunar month lights up, and counts its good days and days to take care (流月)' },
    numerology: { name: 'Numerology', how: 'works out a number for each month from your birth date (Personal Month)' },
    thai: { name: 'Thai', how: 'looks for spells when the planets in the sky now set off your birth chart (ดาวจร)' },
    saju: { name: 'Korean', how: 'marks the three careful years that come round every twelve years (삼재)' },
  },

  bazi: {
    monthTitle: (f) => {
      const s = PLAIN_LUCK.en.godShort
      return f.stemGod === f.branchGod || s[f.stemGod] === s[f.branchGod] ? `${cap(s[f.stemGod])} all month` : `${cap(s[f.stemGod])} first, then ${s[f.branchGod]}`
    },
    monthText: baziMonth,
    monthTerm: (gz) => `Month pillar ${gz} (月柱). The Chinese month starts about the 6th.`,
    yearTitle: (v) => `The Chinese year turns: on balance ${VERDICT_WORD[v]} for you`,
    yearTerm: (gz) => `${gz} year (流年), counted from 立春, the start of spring in the Chinese solar calendar`,
    luckTitle: 'A new ten-year stretch of your life begins',
    luckTerm: (stem, branch) => `Ten-year luck pillar ${stem}${branch} (大運)`,
  },
  vedic: {
    monthTitle: (maha, antar) => (maha === antar ? cap(planet(maha).short) : `${cap(planet(maha).short)}, with a turn of ${planet(antar).short}`),
    monthText: (o) => `Until ${date(o.until)}, ${brings(o.antar, o.as)}. ${planet(o.antar).tip}`,
    monthTerm: (maha, antar) => `${maha} mahadasha, ${maha === antar ? `opening ${antar}` : antar} antardasha (Vimshottari)`,
    mahaTitle: (lord) => `A new chapter of your life begins: ${planet(lord).short}`,
    mahaText: (lord, years) => `For the next ${years} years the focus is ${planet(lord).period}. ${planet(lord).tip}`,
    mahaTerm: (lord) => `${lord} mahadasha (Vimshottari)`,
    antarTitle: (lord) => `A new stretch inside your chapter: ${planet(lord).short}`,
    antarText: (lord, months, s) => `For about ${plural(months, 'month')}, ${brings(lord, s)}.`,
    antarTerm: (maha, antar) => `${maha}–${antar} antardasha`,
  },
  western: {
    title: (hits) => `Focus on your ${list([...new Set(hits.map((a) => WESTERN_WORDS.en.plainPoint[a.b]))])}`,
    text: (hits, more) => `${hits.map((a) => WESTERN_WORDS.en.now.plainTransit(a)).join(' ')}${more > 0 ? ` Plus ${more} smaller ${more === 1 ? 'one' : 'ones'}.` : ''}`,
    term: (hits, more) => `${cap(list(hits.map(hit)))}${more > 0 ? `, plus ${plural(more, 'lighter contact')}` : ''} (transits)`,
    noneTitle: 'A quiet month',
    noneText: 'Nothing big pushes on you from outside, so the month runs on your own steam.',
    noneTerm: 'No close slow transits to your personal planets',
    returnTitle: (body) => (body === 'Jupiter' ? 'A new round of growth begins' : 'A time to take stock and grow up'),
    returnText: (body) =>
      body === 'Jupiter'
        ? 'This comes round about every 12 years. Say yes to chances to learn, travel and grow.'
        : 'This comes round about every 29 years. Life asks you to take on adult responsibility in a new way, so let go of what no longer works.',
    returnTerm: (body) => `${body} return: ${body} is back where it was when you were born`,
    birthdayTitle: 'Your birthday',
    birthdayText: 'A new year of your life starts. A good day to set your aims for the months ahead.',
    birthdayTerm: 'Solar return: the Sun is back where it was when you were born',
    retroTitle: 'Check messages, travel plans and contracts twice',
    retroText: (until) => `Until ${date(until)}. Mix-ups and delays happen more easily. A good time to review and finish things.`,
    retroTerm: 'Mercury retrograde: Mercury seems to move backwards',
  },
  ninestar: {
    monthTitle: (p) => cap(PERIOD_PLAIN[p].short),
    monthText: (p) => PERIOD_PLAIN[p].text,
    monthTerm: (p) => `Your star sits in the ${PALACE_EN[p]} square of the month’s board`,
    yearTitle: (p) => `For the year: ${PERIOD_PLAIN[p].short}`,
    yearText: (p) => PERIOD_PLAIN[p].text,
    yearTerm: (p) => `New Nine Star year from 立春: your star moves to the ${PALACE_EN[p]} square`,
  },
  ziwei: {
    monthTitle: (name) => `The month ${PALACE_TEXT[name].period}`,
    monthText: (good, caution) => `${good ? cap(plural(good, 'good day')) : 'No good days'} and ${caution ? plural(caution, 'day') : 'no days'} to take care.`,
    monthTerm: (name) => `Month palace (流月) ${name}, ${PALACE_TEXT[name].en}, by the lunar month`,
    yearTitle: (name) => `Lunar New Year: the year ${PALACE_TEXT[name].period}`,
    yearText: (name) => `This part of your life covers ${PALACE_TEXT[name].theme}.`,
    yearTerm: (name) => `Year palace (流年) ${name}, ${PALACE_TEXT[name].en}`,
  },
  numerology: {
    monthTitle: (n) => `A month to ${PERSONAL_MONTH[n]}`,
    monthTerm: (shown) => `Personal Month ${shown}`,
    yearTitle: (n) => `From today: ${PERSONAL_YEAR[n].theme.toLowerCase()}`,
    yearText: (n) => PERSONAL_YEAR[n].text,
    yearTerm: (shown) => `Personal Year ${shown}`,
  },
  saju: {
    title: (kind) => SAMJAE_TITLE[kind],
    text: 'Korean folk belief gives everyone three careful years in every twelve. Keep big starts modest and well prepared, and take extra care with risky deals, contracts and travel.',
    term: (stem, branch, kind) => `삼재 (三災), ${kind} (${SAMJAE_WAY[kind]}): the ${stem}${branch} year, from 입춘`,
  },
  thai: {
    title: (houses) => `Changes around ${list(houses.slice(0, 3).map(thaiHouse))}`,
    trigger: (t) => `${cap(days(t))}: news or changes around ${list(t.houses.map(thaiHouse))}.`,
    term: (t) => {
      const point = (x: ThaiPoint) => (x === 'ascendant' ? 'rising sign' : BODY_EN[x])
      const hits = [
        { verb: 'joins (กุม)', pts: t.joins.map(point) },
        { verb: 'faces (เล็ง)', pts: t.faces.map(point) },
      ]
        .filter((g) => g.pts.length)
        .map((g) => `${g.verb} your ${list(g.pts)}`)
      return `${BODY_EN[t.body]} in ${SIGN_EN[t.sign]} ${list(hits)}`
    },
    join: (xs) => [...new Set(xs)].join(' '),
    joinTerms: (xs) => `${xs.join('. ')} (ดาวจร)`,
  },
}

export const YA_WORDS: Record<Lang, YaWords> = { en: EN, th: TH }
