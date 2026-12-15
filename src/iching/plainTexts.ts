// Everyday-English pieces for the I Ching reading's plain mode.
// No art terms and no Chinese script: written for someone who has never cast a reading.
import type { Element } from '../shared/ganzhi'
import type { CastInput, Relation, Strength, Tone } from './cast'
import type { Topic } from './texts'

/** Turns "a; b" into "A. B" style sentences, and trims the end. */
export function sentences(t: string): string {
  const s = t.trim().replace(/;\s+(\S)/g, (_, c: string) => `. ${c.toUpperCase()}`)
  return /[.!?]$/.test(s) ? s : `${s}.`
}
/** A hexagram gist without a leading "Name:" that repeats the title. */
export function gistPlain(gist: string, name: string): string {
  const m = /^([^:.]{1,40}):\s*(.+)$/.exec(gist.trim())
  const strip = (t: string) => t.toLowerCase().replace(/^the\s+/, '')
  const body = m && strip(m[1]) === strip(name) ? m[2] : gist
  return sentences(body.charAt(0).toUpperCase() + body.slice(1))
}
const low = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
/** The first clause of an advice line, lower-cased, for use mid-sentence. */
export const firstClause = (t: string) => low(t.split(/[;.]/)[0].trim())

export const OUTLOOK_PLAIN: Record<Tone, { word: string; line: string }> = {
  good: { word: 'good', line: 'Overall, the signs are good.' },
  mixed: { word: 'mixed', line: 'Overall, the signs are mixed.' },
  poor: { word: 'difficult', line: 'Overall, the signs are difficult.' },
}

/** What the question is about, for "the signs look good for …". */
export const TOPIC_PLAIN: Record<Topic, string> = {
  general: 'your question',
  career: 'your work question',
  money: 'your money question',
  love: 'your love question',
  health: 'this health question',
  travel: 'this trip or move',
  exam: 'this exam or application',
  lost: 'finding what was lost',
  dispute: 'this dispute',
  weather: 'the weather',
}

/** Where a topic's traditional line uses an art term, an everyday version. */
export const TOPIC_OVERRIDE: Partial<Record<Topic, Partial<Record<Relation, string>>>> = {
  money: { 'body-controls-other': 'Money can be made, but it takes real effort.' },
  health: {
    'other-generates-body': 'Tradition reads this as a sign of fairly quick recovery.',
    same: 'Tradition reads this as a stable condition that should improve.',
    'body-controls-other': 'Tradition reads this as recovery that comes, but slowly.',
    'body-generates-other': 'Tradition reads this as slow recovery and low energy, so take more care.',
    'other-controls-body': 'Tradition reads this as a worrying sign, so get proper medical advice.',
  },
}

/** How the other side treats you, now. */
export const RELATION_NOW: Record<Relation, string> = {
  'other-generates-body': 'The situation is on your side. Help is likely to come from outside.',
  same: 'You and the matter are on the same wavelength, so things move smoothly with help from people like you.',
  'body-controls-other': 'You have the upper hand, but you will need effort and drive to get the result.',
  'body-generates-other': 'This takes more out of you than it gives back, in time, money or energy. Pace yourself.',
  'other-controls-body': 'The matter presses against you, with pressure or obstacles in the way. Go carefully.',
}

/** How it ends for you. */
export const RELATION_END: Record<Relation, string> = {
  'other-generates-body': 'In the end, things turn in your favour.',
  same: 'In the end, it settles into an easy, balanced place.',
  'body-controls-other': 'In the end, you can get the result, but it takes your own push.',
  'body-generates-other': 'In the end, it costs you something, in effort, money or time.',
  'other-controls-body': 'In the end, it brings pressure, so keep expectations modest and have a plan B.',
}

/** Where in the situation the change starts. */
export const LINE_PLAIN: Record<number, string> = {
  1: 'The change starts right at the beginning, while things are still hidden, so take first steps carefully.',
  2: 'The change starts from a sound, steady spot, good for patient work.',
  3: 'The change starts at a risky edge, so do not overreach.',
  4: 'The change starts close to the top, where tact and caution help.',
  5: 'The change starts from the strongest position, the best place to lead from.',
  6: 'The change starts at the very end of the matter, so expect things to turn.',
}

export function castPlain(input: CastInput): string {
  if (input.method === 'time') return 'Your answer was drawn from the date and time you asked, turned into numbers the traditional way.'
  if (input.method === 'numbers')
    return `Your answer was drawn from the two numbers you gave${input.addHour ? ', plus the hour you asked' : ''}, turned into a picture the traditional way.`
  return 'Your answer was drawn from the three numbers you gave, turned into a picture the traditional way.'
}

/** Seasonal strength in everyday words. */
export const STRENGTH_PLAIN: Record<Strength, string[]> = {
  旺: ['You asked at a time of year that is fully on your side.', 'You can carry a hard situation, so even difficulties stay manageable.'],
  相: ['You asked at a time of year that feeds your side.', 'You can carry a hard situation, so even difficulties stay manageable.'],
  休: ['You asked at a time of year that draws on your energy.', 'Good news may be smaller than it looks and setbacks may weigh more, so get support around you.'],
  囚: ['You asked at a time of year that works against your side.', 'Good news may be smaller than it looks and setbacks may weigh more, so get support around you.'],
  死: ['You asked at the time of year when your side is at its weakest.', 'Good news may be smaller than it looks and setbacks may weigh more, so get support around you.'],
}

/** The time of year that feeds each side. */
export const SEASON_OF: Record<Element, string> = {
  Wood: 'spring',
  Fire: 'summer',
  Earth: 'the turn of each season',
  Metal: 'autumn',
  Water: 'winter',
}

/** Short phrases for the headline: how it is now, and how it ends. */
export const NOW_SHORT: Record<Relation, string> = {
  'other-generates-body': 'help coming your way now',
  same: 'smooth going now',
  'body-controls-other': 'success now if you push for it',
  'body-generates-other': 'a drain on your energy now',
  'other-controls-body': 'pressure against you now',
}
export const END_SHORT: Record<Relation, string> = {
  'other-generates-body': 'a happy ending',
  same: 'a calm, balanced ending',
  'body-controls-other': 'a result you have to work for',
  'body-generates-other': 'some cost by the end',
  'other-controls-body': 'a hard finish',
}

/** How the middle stretch goes, from the two inner helpers. */
export function middlePlain(tones: Tone[]): string {
  if (tones.includes('poor')) return 'Expect some hold-ups along the way, so build in extra time.'
  if (tones.every((t) => t === 'good')) return 'Along the way you are likely to find support.'
  return 'The middle stretch takes steady effort, with some help and some drain.'
}
