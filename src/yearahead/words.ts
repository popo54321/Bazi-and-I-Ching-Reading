// Every word of the Year ahead page's month and date texts, kept apart from the
// rules in yearAhead.ts. English is here; Thai is in words.th.ts with the same
// shape. The rules pick one set with pick(YA_WORDS, lang).
import type { Lang } from '../i18n/lang'
import type { ArtId, YMD } from '../calendar/gooddays/types'
import type { FlowAssessment, Verdict } from '../shared/flow'
import type { StrengthResult } from '../shared/analysis'
import type { Branch, Stem, TenGod } from '../shared/ganzhi'
import type { Aspect } from '../systems/western/western'
import type { Palace } from '../systems/ninestar/ninestar'
import type { PalaceName } from '../systems/ziwei/ziwei'
import type { Body } from '../systems/thai/thai'
import { ROLE_PLAIN } from '../reading/baziPlain'
import { PALACE_EN } from '../systems/ninestar/ninestar'
import { PERIOD_PLAIN } from '../systems/ninestar/plainTexts'
import { PALACE_TEXT } from '../systems/ziwei/texts'
import { PERSONAL_MONTH, PERSONAL_YEAR } from '../systems/numerology/texts'
import { BODY_EN, SIGN_EN } from '../systems/thai/thai'
import { HOUSE_TEXT as THAI_HOUSE } from '../systems/thai/texts'
import { TH } from './words.th'

export type Strength = 'strong' | 'mixed' | 'weak'
export type Samjae = '들삼재' | '눌삼재' | '날삼재'
export type ThaiPoint = Body | 'ascendant'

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
    /** The month's or year's themes and the reasons from the chart. */
    line: (a: FlowAssessment, s: Pick<StrengthResult, 'favourable' | 'unfavourable'>) => string
    monthTitle: (gz: string) => string
    yearTitle: (gz: string) => string
    yearText: (line: string, verdict: Verdict) => string
    luckTitle: (stem: Stem, branch: Branch) => string
    luckText: (god: TenGod, line: string) => string
  }
  vedic: {
    monthTitle: (maha: string, antar: string) => string
    monthText: (o: { maha: string; antar: string; until: YMD; ms: Strength; as: Strength }) => string
    mahaTitle: (lord: string) => string
    mahaText: (lord: string, years: number) => string
    antarTitle: (maha: string, antar: string) => string
    antarText: (lord: string, months: number, s: Strength) => string
  }
  western: {
    /** "Saturn square your Sun". */
    hit: (a: Aspect) => string
    title: (first: string) => string
    text: (names: string[], more: number) => string
    noneTitle: string
    noneText: string
    returnTitle: (body: 'Saturn' | 'Jupiter') => string
    returnText: (body: 'Saturn' | 'Jupiter') => string
    birthdayTitle: string
    birthdayText: string
    retroTitle: string
    retroText: (until: YMD) => string
  }
  ninestar: {
    monthTitle: (p: Palace) => string
    monthText: (p: Palace) => string
    yearTitle: (p: Palace) => string
    yearText: (p: Palace) => string
  }
  ziwei: {
    monthTitle: (name: PalaceName) => string
    monthText: (name: PalaceName, good: number, caution: number) => string
    yearTitle: (name: PalaceName) => string
    yearText: (name: PalaceName) => string
  }
  numerology: {
    monthTitle: (shown: number) => string
    monthText: (n: number) => string
    yearTitle: (shown: number, n: number) => string
    yearText: (n: number) => string
  }
  saju: {
    title: (kind: Samjae) => string
    text: (stem: string, branch: string, kind: Samjae) => string
  }
  thai: {
    title: (n: number) => string
    /** One slow planet's sign change (or the Sun's) setting off birth points. */
    trigger: (o: { body: Body; sign: number; joins: ThaiPoint[]; faces: ThaiPoint[]; houses: number[]; from: YMD; to: YMD }) => string
    /** How the triggers of one month are run together. */
    join: (xs: string[]) => string
  }
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const SHORT = MONTHS.map((m) => m.slice(0, 3))
const date = (d: YMD) => `${d.day} ${SHORT[d.month - 1]} ${d.year}`
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const STRENGTH_WORD: Record<Strength, string> = { strong: 'strong', mixed: 'middling', weak: 'weak' }
const pointName = (b: string) => (b === 'Ascendant' ? 'rising sign' : b === 'Midheaven' ? 'Midheaven (career point)' : b)
const SAMJAE_TEXT: Record<Samjae, string> = {
  들삼재: 'the first of your three hard years (들삼재, coming in)',
  눌삼재: 'the middle of your three hard years (눌삼재, staying)',
  날삼재: 'the last of your three hard years (날삼재, going out)',
}

function baziLine(a: FlowAssessment): string {
  const stem = ROLE_PLAIN[a.stemTenGod].theme
  const branch = ROLE_PLAIN[a.branchTenGod].theme
  const themes = stem === branch ? stem : `${stem}, and underneath it ${branch}`
  const why = a.notes.slice(0, 2).map((n) => n.replace(/^Stem /, 'the stem ').replace(/^Branch /, 'the branch '))
  return `${cap(themes)}.${why.length ? ` For you, ${list(why)}.` : ''}`
}

export const EN: YaWords = {
  months: MONTHS,
  date,
  monthLabel: (y, m) => `${MONTHS[m - 1]} ${y}`,
  art: {
    bazi: { name: 'Bazi', how: 'each Chinese month pillar against your chart' },
    vedic: { name: 'Hindu', how: 'your Vimshottari dasha period and sub-period' },
    western: { name: 'Western', how: 'Jupiter to Pluto touching your Sun, Moon, inner planets and angles' },
    ninestar: { name: 'Nine Star Ki', how: 'where your main star sits on the month’s board' },
    ziwei: { name: 'Zi Wei', how: 'the month palace of your chart and its good and careful days' },
    numerology: { name: 'Numerology', how: 'your Personal Month number' },
    thai: { name: 'Thai', how: 'moving planets setting off your birth chart (ดาวจร)' },
    saju: { name: 'Korean', how: '삼재 three-disaster years' },
  },

  bazi: {
    line: (a) => baziLine(a),
    monthTitle: (gz) => `${gz} month, from about the 6th`,
    yearTitle: (gz) => `The ${gz} year begins (立春)`,
    yearText: (line, verdict) => `${line} The year counts as ${verdict} for you.`,
    luckTitle: (stem, branch) => `A new ten-year luck pillar, ${stem}${branch}`,
    luckText: (god, line) => `The next ten years bring ${ROLE_PLAIN[god].theme}. ${line}`,
  },
  vedic: {
    monthTitle: (maha, antar) => (maha === antar ? `${maha} period` : `${maha}–${antar} period`),
    monthText: (o) =>
      o.maha === o.antar
        ? `The opening sub-period of your ${o.maha} major period, until ${date(o.until)}. ${o.maha} is ${STRENGTH_WORD[o.ms]} in your chart.`
        : `The ${o.antar} sub-period of your ${o.maha} major period, until ${date(o.until)}. ${o.antar} is ${STRENGTH_WORD[o.as]} in your chart and ${o.maha} is ${STRENGTH_WORD[o.ms]}.`,
    mahaTitle: (lord) => `${lord} major period begins (mahadasha)`,
    mahaText: (lord, years) => `${lord} rules the next ${years} years of your life by the Vimshottari count.`,
    antarTitle: (maha, antar) => `${maha}–${antar} sub-period begins`,
    antarText: (lord, months, s) => `${lord} colours the next ${months} months; it is ${STRENGTH_WORD[s]} in your chart.`,
  },
  western: {
    hit: (a) => `${a.a} ${a.name.toLowerCase()} your ${pointName(a.b)}`,
    title: (first) => cap(first),
    text: (names, more) => `${cap(list(names))}.${more > 0 ? ` Also ${plural(more, 'lighter contact')}.` : ''}`,
    noneTitle: 'No major slow transits',
    noneText: 'The slow planets make no close contact with your personal planets this month, so it runs on your own steam.',
    returnTitle: (body) => `${body} return`,
    returnText: (body) =>
      body === 'Jupiter'
        ? 'Jupiter comes back to where it was at your birth, about every 12 years: a new round of growth and opportunity.'
        : 'Saturn comes back to where it was at your birth, about every 29 years: a time of reckoning, when you take on adult responsibility in a new way.',
    birthdayTitle: 'Your birthday (solar return)',
    birthdayText: 'The Sun returns to its birth place and your astrological year starts again.',
    retroTitle: 'Mercury retrograde',
    retroText: (until) => `Until ${date(until)}. Double-check contracts, travel plans and messages; good for reviewing and finishing.`,
  },
  ninestar: {
    monthTitle: (p) => `Your star in the ${PALACE_EN[p]}: ${PERIOD_PLAIN[p].short}`,
    monthText: (p) => PERIOD_PLAIN[p].text,
    yearTitle: (p) => `New Nine Star year: your star moves to the ${PALACE_EN[p]}`,
    yearText: (p) => `For the year, ${PERIOD_PLAIN[p].short}. ${PERIOD_PLAIN[p].text}`,
  },
  ziwei: {
    monthTitle: (name) => `Month palace: ${name} (${PALACE_TEXT[name].en})`,
    monthText: (name, good, caution) => `The lunar month ${PALACE_TEXT[name].period}. ${plural(good, 'good day')} and ${plural(caution, 'day')} to take care.`,
    yearTitle: (name) => `Lunar New Year: the year falls in your ${name} (${PALACE_TEXT[name].en}) palace`,
    yearText: (name) => `The year ${PALACE_TEXT[name].period}.`,
  },
  numerology: {
    monthTitle: (shown) => `Personal Month ${shown}`,
    monthText: (n) => `A month to ${PERSONAL_MONTH[n]}.`,
    yearTitle: (shown, n) => `Personal Year ${shown}: ${PERSONAL_YEAR[n].theme.toLowerCase()}`,
    yearText: (n) => PERSONAL_YEAR[n].text,
  },
  saju: {
    title: (kind) => `삼재 year: ${kind}`,
    text: (stem, branch, kind) => `From 입춘 the ${stem}${branch} year is ${SAMJAE_TEXT[kind]}. Korean custom keeps big starts modest and well prepared.`,
  },
  thai: {
    title: (n) => `${plural(n, 'trigger')} from the moving planets (ดาวจร)`,
    trigger: (o) => {
      const point = (x: ThaiPoint) => (x === 'ascendant' ? 'rising sign' : BODY_EN[x])
      const hits = [
        { verb: 'joins', pts: o.joins.map(point) },
        { verb: 'faces', pts: o.faces.map(point) },
      ]
        .filter((g) => g.pts.length)
        .map((g) => `${g.verb} your ${list(g.pts)}`)
      const days = o.from.month === o.to.month ? `${o.from.day} to ${date(o.to)}` : `${date(o.from)} to ${date(o.to)}`
      return `${BODY_EN[o.body]} in ${SIGN_EN[o.sign]} ${list(hits)} (${days}), touching ${list(o.houses.map((x) => THAI_HOUSE[x - 1].en.toLowerCase()))}.`
    },
    join: (xs) => xs.join(' '),
  },
}

export const YA_WORDS: Record<Lang, YaWords> = { en: EN, th: TH }
