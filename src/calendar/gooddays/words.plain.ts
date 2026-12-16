// Plain English for the Good days screen (ROADMAP 8e). Same shape as EN in words.ts: every
// reason, note and label leads with everyday words (why the day or hour is good or bad for
// this, and what to do), and the art's own term follows after the TERM mark (term.ts), for the
// screen to show in small grey type. Entries left as EN were plain already. Calendar files,
// Export and Today keep using EN, so their text does not change.
import { enActivity } from '../almanac'
import { BRANCH_INFO, type Branch, type Element, type PillarName } from '../../core/ganzhi'
import type { Role } from '../purposes'
import { THAI_GD_PLAIN_EN } from '../../arts/thai/goodDaysWords'
import { NINESTAR_GD_PLAIN_EN } from '../../arts/ninestar/goodDaysWords'
import { FLYINGSTARS_GD_PLAIN_EN } from '../../arts/flyingstars/goodDaysWords'
import { NUMEROLOGY_GD_PLAIN_EN } from '../../arts/numerology/goodDaysWords'
import { EN, HOUR_GOD_EN, type GoodDaysWords } from './words'
import { joinTermed, pt, termOf, textOf, withTerm } from './term'
import { WESTERN_GD_PLAIN_EN } from '../../arts/western/goodDaysWords.plain'
import { VEDIC_GD_PLAIN_EN } from '../../arts/vedic/goodDaysWords.plain'
import { ZIWEI_GD_PLAIN_EN } from '../../arts/ziwei/goodDaysWords.plain'
import { SAJU_GD_PLAIN_EN } from '../../arts/saju/goodDaysWords.plain'

const animal = (b: Branch) => BRANCH_INFO[b].animal
const lowerActs = (terms: string[]) => terms.map(enActivity).join(', ').toLowerCase()
const godTerm = (lucky: boolean, god: string) => `${lucky ? '黃道 Yellow Path' : '黑道 Black Path'}, ${god} ${HOUR_GOD_EN[god] ?? ''}`.trim()
/** The 子 hour's two halves, in words. */
const ziPart = (branch: Branch, part: -1 | 0 | 1, late: string) => (part === 1 ? `, ${late}` : branch === '子' ? ', early part' : '')

/** What each Ten Gods role brings, in everyday words. */
const ROLE: Record<Role, string> = { Wealth: 'money', Output: 'ideas and results', Influence: 'standing and authority', Resource: 'support and learning', Companion: 'friends and allies' }
const PILLAR: Record<PillarName, string> = { year: 'birth year', month: 'birth month', day: 'birth day', hour: 'birth hour' }
const elWord = (el: Element) => el.toLowerCase()

export const PLAIN_EN: GoodDaysWords = {
  ...EN,
  comma: (xs) => joinTermed(xs, ', '),
  semi: (xs) => joinTermed(xs, '; '),

  chinese: {
    ...EN.chinese,
    pathHour: (lucky, god) => withTerm(lucky ? 'a lucky hour in the Chinese almanac' : 'an unlucky hour in the Chinese almanac', godTerm(lucky, god)),
    clashDay: withTerm('clashes with the day itself', '日破'),
    nothing: 'the almanac rates this hour bad for everything',
    clashMyDay: (b) => withTerm('clashes with your birth chart', `冲 day branch ${b}`),
    elHelps: (el) => `the hour's ${elWord(el)} element is good for you`,
    elWeak: (el) => `the hour's ${elWord(el)} element works against you`,
    clashMyYear: (b) => withTerm('clashes with your birth year', `冲 year branch ${b}`),
    hourLabel: (stem, branch, part) => withTerm(`${animal(branch)} hour${ziPart(branch, part, 'late part, counted with the next day')}`, `${stem}${branch}`),
    bestWhy: (f) => [
      ...(f.lucky ? [withTerm('a lucky hour', `黃道 ${f.god}`)] : []),
      ...(f.fits.length ? [`good for ${f.fits.map(enActivity).join(', ').toLowerCase()}`] : []),
      ...(f.el ? [`its ${elWord(f.el)} element is good for you`] : []),
    ],
    best: (range, gz, why) => withTerm(`${range}${why.length ? `: ${why.map(textOf).join(', ')}` : ''}`, `${gz} hour`, ...why.map(termOf)),
    slotsNote: (chart) =>
      withTerm(`The day in two-hour blocks. Each block is rated by the Chinese almanac's lucky and unlucky hours${chart ? ' and by your birth chart' : ''}.`, '時辰, 黃道 and 黑道 hours'),
    dayPillar: () => '',
    day: (f) => {
      const reasons: string[] = []
      const warnings: string[] = []
      if (f.nothing) warnings.push(withTerm('The Chinese almanac says today is good for nothing important.', '诸事不宜'))
      if (f.suits.length) reasons.push(withTerm(`The almanac marks today good for ${lowerActs(f.suits)}.`, `宜 ${f.suits.join(' ')}`))
      if (f.avoid.length) warnings.push(withTerm(`The almanac says avoid ${lowerActs(f.avoid)} today.`, `忌 ${f.avoid.join(' ')}`))
      if (f.yellow) reasons.push(withTerm('A lucky day in the Chinese almanac.', godTerm(true, f.god)))
      else warnings.push(withTerm('An unlucky day in the Chinese almanac.', godTerm(false, f.god)))
      const off = `建除 ${f.officer} ${f.officerEn}`
      if (f.officerGood === true) reasons.push(withTerm('Today is a good day in the almanac’s 12-day cycle.', off))
      else if (f.officerGood === false) warnings.push(withTerm('Today is a weak day in the almanac’s 12-day cycle: poor for new starts.', off))
      if (f.mansion) reasons.push(withTerm('The star group that rules today is a lucky one.', `二十八宿 ${f.mansion}`))
      const p = f.person
      if (p) {
        if (p.clashDay) warnings.push(withTerm('Today clashes with your own birth day: a poor day for you personally.', `冲 day branch ${p.day}, your 破日`))
        if (p.clashYear) warnings.push(withTerm('Today clashes with your birth year (your Chinese zodiac animal).', `冲 year branch ${p.year}`))
        const note = (n: (typeof p.notes)[number]) =>
          n.kind === 'el'
            ? withTerm(`the day's ${elWord(n.el)} element ${n.good ? 'helps you' : 'works against you'}`, `day ${n.what}`)
            : withTerm(`it clashes with your ${n.with.map((x) => PILLAR[x]).join(' and ')}`, n.zh)
        if (p.verdict === 'favourable') reasons.push(pt`Today suits your birth chart: ${joinTermed(p.notes.filter((n) => n.kind === 'el' && n.good).map(note), ', ')}.`)
        if (p.verdict === 'challenging') warnings.push(pt`Today does not sit well with your birth chart: ${joinTermed(p.notes.map(note), ', ')}.`)
        for (const h of p.harmony) reasons.push(withTerm('Today gets on well with your own birth day.', h.zh))
        if (p.helps.length) reasons.push(withTerm(`Today brings ${p.helps.map((r) => ROLE[r]).join(' and ')}, which this matter needs.`, '十神 Ten Gods'))
      }
      return { reasons, warnings }
    },
  },

  thai: THAI_GD_PLAIN_EN,

  western: WESTERN_GD_PLAIN_EN,

  japanese: NINESTAR_GD_PLAIN_EN,

  korean: SAJU_GD_PLAIN_EN,

  numerology: NUMEROLOGY_GD_PLAIN_EN,

  flyingstars: FLYINGSTARS_GD_PLAIN_EN,

  ziwei: ZIWEI_GD_PLAIN_EN,

  vedic: VEDIC_GD_PLAIN_EN,
}
