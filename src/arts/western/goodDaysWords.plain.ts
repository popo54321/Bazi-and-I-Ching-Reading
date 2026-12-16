// Plain English for Western astrology on the Good days screen (ROADMAP 8e). Same shape as WESTERN_GD_EN:
// each reason leads with everyday words, and the art's own term follows after the TERM mark
// (src/calendar/gooddays/term.ts). Entries left as WESTERN_GD_EN were plain already.
import { DAY_NAME } from '../../calendar/gooddays/weekdays.ts'
import { termOf, textOf, withTerm } from '../../calendar/gooddays/term.ts'
import { ASPECT_NAME, WESTERN_GD_EN, HOUR_GLOSS, type WesternGdWords } from './goodDaysWords.ts'

const MOD_WORD = { cardinal: 'good for a quick start', fixed: 'good for what should last', mutable: 'good for what may change' }

export const WESTERN_GD_PLAIN_EN: WesternGdWords = {
  ...WESTERN_GD_EN,
  moonMod: (s, mod) => withTerm(`The Moon is in ${s}: ${MOD_WORD[mod]}.`, `${mod} sign`),
  exaltTaurus: withTerm('The Moon is at its strongest in Taurus: steady and fruitful.', 'exalted'),
  homeCancer: withTerm('The Moon is strong in Cancer, its own sign.', 'domicile'),
  fallScorpio: withTerm('The Moon is weak in Scorpio: feelings run deep and things can turn sour.', 'fall'),
  detrCapricorn: withTerm('The Moon is ill at ease in Capricorn: cool and hard going.', 'detriment'),
  vocAll: (span) =>
    withTerm(`All through the hours you can use (${span}), the Moon is idle: it makes no more contact with other planets before it changes sign. The old advice is that what starts now comes to nothing.`, 'Moon void of course'),
  vocPart: (span) => withTerm(`Don't start anything ${span}: the Moon is idle then.`, 'Moon void of course'),
  mercury2: withTerm('Mercury seems to move backwards: astrologers avoid signing, launching, buying and travel plans now (delays, rework, misunderstandings).', 'Mercury retrograde'),
  mercury1: withTerm('Mercury seems to move backwards: expect delays and check the details twice.', 'Mercury retrograde'),
  mercuryStation: withTerm('Mercury is about to turn round: plans and messages may jolt.', 'Mercury station'),
  venus2: withTerm('Venus seems to move backwards: the old advice is not to marry or commit now; old loves and doubts return.', 'Venus retrograde'),
  venus1: withTerm('Venus seems to move backwards: not a time for a new look or big purchases.', 'Venus retrograde'),
  mars: withTerm('Mars seems to move backwards: effort stalls or backfires, so avoid surgery, fights and big building starts.', 'Mars retrograde'),
  aspect: (tone, body, angle, target) => {
    const t = target === 'Ascendant' ? 'rising sign' : target
    const b = body === 'Moon' || body === 'Sun' ? `the ${body}` : body
    const text = tone === 'help' ? `Today ${b} works well with your birth ${t}: a helpful day for you.` : tone === 'pressure' ? `Today ${b} puts pressure on your birth ${t}.` : `Today ${b} rubs a little against your birth ${t}.`
    return withTerm(text, `transiting ${body} ${ASPECT_NAME[angle]} natal ${target}`)
  },
  best: (from, to, ruler) => withTerm(`${from}–${to}: good for ${HOUR_GLOSS[ruler]}`, `hour of ${ruler}`),
  slotsNote: withTerm(
    'Daylight and darkness are each cut into twelve equal hours, from sunrise and from sunset. Each hour belongs to a planet and is rated by what that planet is good for, and by whether the Moon is idle.',
    'planetary hours, Moon void of course',
  ),
  hourLabel: (o) => {
    const name = o.kind === 'prevNight' ? `night hour ${o.n} of ${DAY_NAME[o.weekday]}` : o.kind === 'day' ? `day hour ${o.n}` : `night hour ${o.n}`
    return withTerm(`${o.ruler} hour${o.before ? ', from before midnight' : ''}${o.past ? ', on past midnight' : ''}`, `planetary hour, ${name}`)
  },
  hourMalefic: (ruler) => withTerm(`${ruler} is a harsh planet: ${HOUR_GLOSS[ruler]}`, 'malefic'),
  voc: withTerm('the Moon is idle: what starts now comes to nothing', 'Moon void of course'),
  plusVoc: (note) => withTerm(`${textOf(note)}; but the Moon is idle`, termOf(note), 'Moon void of course'),
}
