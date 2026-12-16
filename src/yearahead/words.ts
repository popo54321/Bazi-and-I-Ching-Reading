// Every word of the Year ahead page's month and date texts, kept apart from the
// rules in yearAhead.ts. Each row leads with everyday words and keeps the art's
// own terms for a small grey note (Po's plain-words rule, ROADMAP 8e). The
// plain words come from the arts' own plain sets where they exist (PLAIN_LUCK,
// planetPlain, plainTransit, PERIOD_PLAIN) so the page says what Readings says. English is here; Thai is in
// words.th.ts with the same shape. The rules pick one set with pick(YA_WORDS, lang).
import type { Lang } from '../i18n/lang.ts'
import type { YMD } from '../calendar/gooddays/types.ts'
import type { Aspect } from '../arts/western/western.ts'
import { WESTERN_WORDS } from '../arts/western/words.ts'
import { NINESTAR_YA_EN } from '../arts/ninestar/yearAheadWords.ts'
import { NUMEROLOGY_YA_EN } from '../arts/numerology/yearAheadWords.ts'
import { THAI_YA_EN } from '../arts/thai/yearAheadWords.ts'
import { VEDIC_YA_EN } from '../arts/vedic/yearAheadWords.ts'
import { ZIWEI_YA_EN } from '../arts/ziwei/yearAheadWords.ts'
import { SAJU_YA_EN } from '../arts/saju/yearAheadWords.ts'
import { TH } from './words.th.ts'
import { andList as list } from '../core/text/index.ts'
import { BAZI_YA_EN } from '../arts/bazi/yearAheadWords.ts'
import type { YaWords } from './words.types.ts'

export type { YaWords } from './words.types.ts'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const SHORT = MONTHS.map((m) => m.slice(0, 3))
const date = (d: YMD) => `${d.day} ${SHORT[d.month - 1]} ${d.year}`
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const pointName = (b: string) => (b === 'Ascendant' ? 'rising sign' : b === 'Midheaven' ? 'Midheaven (career point)' : b)
const hit = (a: Aspect) => `${a.a} ${a.name.toLowerCase()} your ${pointName(a.b)}`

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

  bazi: BAZI_YA_EN,
  vedic: VEDIC_YA_EN,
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
  ninestar: NINESTAR_YA_EN,
  ziwei: ZIWEI_YA_EN,
  numerology: NUMEROLOGY_YA_EN,
  saju: SAJU_YA_EN,
  thai: THAI_YA_EN,
}

export const YA_WORDS: Record<Lang, YaWords> = { en: EN, th: TH }
