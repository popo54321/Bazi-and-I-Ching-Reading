// The words Western astrology's Good days scorer (goodDays.ts) writes: reasons, warnings, best
// times, hour labels and notes, in English. The Thai is in goodDaysWords.th.ts and the plain
// screen words in goodDaysWords.plain(.th).ts. src/calendar/gooddays/words.ts puts these in
// GoodDaysWords as its western part, so the text is exactly as before.
import type { Body, Sign } from '../../astro/ephemeris.ts'
import { DAY_NAME } from '../../calendar/gooddays/weekdays.ts'

export interface WesternGdWords {
  moonSuits: (s: Sign) => string
  moonMod: (s: Sign, mod: 'cardinal' | 'fixed' | 'mutable') => string
  exaltTaurus: string
  homeCancer: string
  fallScorpio: string
  detrCapricorn: string
  newMoon: string
  waxing: (pct: number) => string
  waning: string
  waningTreat: string
  fullSurgery: string
  span: (from: string, to: string | null) => string
  vocAll: (span: string) => string
  vocPart: (span: string) => string
  mercury2: string
  mercury1: string
  mercuryStation: string
  venus2: string
  venus1: string
  mars: string
  eclipse: (o: { solar: boolean; kind: string; time: string; at: number; tz: string }) => string
  eclipseDay: (name: string) => string
  eclipseNear: (name: string) => string
  aspect: (tone: 'help' | 'pressure' | 'friction', body: Body, angle: number, target: 'Sun' | 'Moon' | 'Ascendant') => string
  best: (from: string, to: string, ruler: Body) => string
  slotsNote: string
  hourLabel: (o: { ruler: Body; kind: 'prevNight' | 'day' | 'night'; n: number; weekday: number; before: boolean; past: boolean }) => string
  hourSuits: (ruler: Body) => string
  hourMalefic: (ruler: Body) => string
  hourPlain: (ruler: Body) => string
  voc: string
  plusVoc: (note: string) => string
}

export const ASPECT_NAME: Record<number, string> = { 0: 'conjunct', 60: 'sextile', 90: 'square', 120: 'trine', 180: 'opposite' }
/** What each planet's hour brings, in a few words (Lilly, Christian Astrology, on the hours). */
export const HOUR_GLOSS: Record<string, string> = {
  Sun: 'honours, standing, dealing with superiors',
  Moon: 'journeys, the public, home matters',
  Mercury: 'writing, signing, trade, messages',
  Venus: 'love, marriage, beauty, pleasure',
  Mars: 'quarrels, cutting, haste',
  Jupiter: 'gain, law, good fortune',
  Saturn: 'delays, burdens, endings',
}

export const WESTERN_GD_EN: WesternGdWords = {
  moonSuits: (s) => `The Moon is in ${s} at midday, a sign that suits this purpose.`,
  moonMod: (s, mod) => `The Moon is in ${s}, a ${mod} sign (${mod === 'fixed' ? 'for what should last' : mod === 'cardinal' ? 'for a quick start' : 'for what may change'}).`,
  exaltTaurus: 'The Moon is exalted in Taurus: steady and fruitful.',
  homeCancer: 'The Moon is at home in Cancer.',
  fallScorpio: 'The Moon is in its fall in Scorpio: feelings run deep and things can turn sour.',
  detrCapricorn: 'The Moon is in its detriment in Capricorn: cool and hard going.',
  newMoon: 'New Moon day (the dark Moon): wait until the crescent shows before starting.',
  waxing: (pct) => `The Moon is waxing (${pct}% of the way to full): good for things that should grow.`,
  waning: 'The Moon is waning: better for finishing than for starting.',
  waningTreat: 'The Moon is waning, the traditional time for treatment and removing things.',
  fullSurgery: 'Close to the Full Moon: traditional advice avoids surgery now (more swelling and bleeding).',
  span: (from, to) => `${from}–${to ?? 'after midnight'}`,
  vocAll: (span) => `The Moon is void of course all through the hours you can use (${span}): the classic advice is that what starts now comes to nothing.`,
  vocPart: (span) => `The Moon is void of course ${span}: do not start then.`,
  mercury2: 'Mercury is retrograde: electional astrologers avoid signing, launching, buying and travel plans now (delays, rework, misunderstandings).',
  mercury1: 'Mercury is retrograde: expect delays and double-check details.',
  mercuryStation: 'Mercury is standing still (turning) within a day: a jolt in plans and messages.',
  venus2: 'Venus is retrograde: the classic time not to marry or commit; old loves and doubts return.',
  venus1: 'Venus is retrograde: not a time for beauty changes or big purchases.',
  mars: 'Mars is retrograde: effort stalls or backfires; avoid surgery, fights and heavy building starts.',
  eclipse: (o) =>
    `${o.solar ? 'solar' : 'lunar'} eclipse (${o.kind}) at ${o.time} on ${new Intl.DateTimeFormat('en-GB', { timeZone: o.tz, day: 'numeric', month: 'short' }).format(new Date(o.at))}`,
  eclipseDay: (name) => `Eclipse day: a ${name}. Eclipses are avoided for any new start.`,
  eclipseNear: (name) => `Within three days of a ${name}: avoid new starts.`,
  aspect: (tone, body, angle, target) => {
    const text = `Transiting ${body} ${ASPECT_NAME[angle]} your natal ${target}`
    return tone === 'help' ? `${text}: a helpful link to you.` : tone === 'pressure' ? `${text}: pressure on you today.` : `${text}: a touch of friction.`
  },
  best: (from, to, ruler) => `${from}–${to} (hour of ${ruler})`,
  slotsNote: 'The planetary hours: daylight and darkness each cut into twelve equal hours from sunrise and sunset, each ruled by a planet, rated by that planet for the purpose and by the Moon void of course.',
  hourLabel: (o) => {
    const name = o.kind === 'prevNight' ? `night hour ${o.n} of ${DAY_NAME[o.weekday]}` : o.kind === 'day' ? `day hour ${o.n}` : `night hour ${o.n}`
    return `Hour of ${o.ruler} (${name}${o.before ? ', from before midnight' : ''}${o.past ? ', on past midnight' : ''})`
  },
  hourSuits: (ruler) => `${ruler} suits this: ${HOUR_GLOSS[ruler]}`,
  hourMalefic: (ruler) => `${ruler} is a malefic: ${HOUR_GLOSS[ruler]}`,
  hourPlain: (ruler) => `${ruler}: ${HOUR_GLOSS[ruler]}`,
  voc: 'Moon void of course: what starts now comes to nothing',
  plusVoc: (note) => `${note}; Moon void of course`,
}
