// Plain English for Korean Saju on the Good days screen (ROADMAP 8e). Same shape as SAJU_GD_EN:
// each reason leads with everyday words, and the art's own term follows after the TERM mark
// (src/calendar/gooddays/term.ts). Entries left as SAJU_GD_EN were plain already.
import { BRANCH_INFO } from '../../core/ganzhi/index.ts'
import { withTerm } from '../../calendar/gooddays/term.ts'
import { SAJU_GD_EN, SI_KO, type SajuGdWords } from './goodDaysWords.ts'

export const SAJU_GD_PLAIN_EN: SajuGdWords = {
  ...SAJU_GD_EN,
  sonMove: (day) => withTerm('A day free of the wandering spirit: the day Koreans choose for moving (expect moving firms to be busy and dearer).', `손 없는 날, lunar day ${day}`),
  sonHouse: (day) => withTerm('No wandering spirit about: good for work on the house.', `손 없는 날, lunar day ${day}`),
  sonPlain: (day) => withTerm('A day free of the wandering spirit.', `손 없는 날, lunar day ${day}`),
  notSon: (day, dir) => withTerm(`The wandering spirit is in the ${dir} today: don't move or work towards the ${dir}.`, `not a 손 없는 날, lunar day ${day}`),
  breakDemolition: (o) => withTerm('A “breaking” day: avoid almost everything, but it is good for knocking things down.', SAJU_GD_EN.officer(o)),
  breakFuneral: (o) => withTerm('Good only for knocking things down.', SAJU_GD_EN.officer(o)),
  breakBlock: (o) => withTerm('The month’s “breaking” day: avoid almost everything.', SAJU_GD_EN.officer(o)),
  officerAvoid: (o) => withTerm(`The Korean almanac says avoid ${o.avoid} today.`, SAJU_GD_EN.officer(o)),
  officerGood: (o) => withTerm(`The Korean almanac rates today good for ${o.goodFor}.`, SAJU_GD_EN.officer(o)),
  goodOfficer: (o) => withTerm(`A good day in the Korean almanac’s 12-day cycle (good for ${o.goodFor}).`, SAJU_GD_EN.officer(o)),
  closingOfficer: (o) => withTerm(`A “closing” day in the Korean almanac’s 12-day cycle (avoid ${o.avoid}).`, SAJU_GD_EN.officer(o)),
  clashDayRite: (gz, mine) => withTerm('Today clashes with your own birth day.', `${gz} 충 day branch ${mine}`),
  clashDayBlock: (gz, mine) => withTerm('Today clashes with your own birth day: avoid big personal decisions, signing or moving.', `${gz} 충 day branch ${mine}`),
  clashYear: (b, mine) => withTerm('Today clashes with your birth year (your zodiac animal).', `${b} 충 year branch ${mine}`),
  samjae: (name) => withTerm('You are in your three hard years: keep big starts modest and well prepared.', `삼재, ${name}`),
  leapGood: withTerm('A leap month: custom says the spirits are not watching, so it is good for moving, repairs, graves and burial clothes.', '윤달'),
  leapWedding: withTerm('Custom avoids weddings in a leap month.', '윤달'),
  holidayClosed: (h) => withTerm(`${h.en}: a public holiday in Korea, so offices are closed.`, h.ko),
  holidayFamily: (h) => withTerm(`${h.en}: a family holiday, not used for weddings or moves.`, h.ko),
  holidayRite: (h) => withTerm(`${h.en}: a traditional day for rites.`, h.ko),
  slotsNote: (shift, person) =>
    withTerm(
      `The day in two-hour blocks by local sun time, so each starts ${Math.abs(shift)} minutes ${shift >= 0 ? 'after' : 'before'} the odd hour on the clock here. Each block is rated by the lucky and unlucky hours, the day's helper hour and clashes${person ? ' with the day and your chart' : ' with the day'}.`,
      '시, 황도시 and 흑도시, 귀인시',
    ),
  god: (g) => withTerm(g.yellow ? 'a lucky hour' : 'an unlucky hour', `${g.yellow ? '황도시' : '흑도시'} ${g.ko} ${g.hanja} (${g.en})`),
  gwiin: withTerm('a helper hour for the day', '귀인시'),
  clashDay: (b) => withTerm('clashes with the day itself', `${b} 일파`),
  clashMyDay: (b) => withTerm('clashes with your birth day', `충 day branch ${b}`),
  clashMyYear: (b) => withTerm('clashes with your birth year', `충 year branch ${b}`),
  hourLabel: (i, gz, branch, part) =>
    withTerm(`${BRANCH_INFO[branch].animal} hour${branch === '子' ? (part === 1 ? ', late part' : ', early part') : ''}`, `${branch === '子' ? (part === 1 ? '야자시 夜子時 ' : '조자시 朝子時 ') : ''}${SI_KO[i]}시 ${gz}時`),
}
