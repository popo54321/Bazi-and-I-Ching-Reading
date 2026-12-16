// Flying Stars feng shui's words on the Good days page: the day star, the day officer, the
// year and month breakers, the afflicted directions, your Ming Gua directions and the hour
// stars (calendar/gooddays/words.ts and words.plain.ts put them under `flyingstars`). The plain
// set leads with everyday words and keeps the art's term after an invisible mark.
import { enActivity, OFFICER_EN } from '../../core/almanac/almanac.ts'
import { addTerm, cap, joinTermed, pt, withTerm } from '../../calendar/gooddays/term.ts'
import { BRANCH_INFO, type Branch } from '../../core/ganzhi/index.ts'
import { PALACE_EN, STARS, type Palace, type Star } from '../../core/luoshu/index.ts'

export type FsStarWhy = 'ruling' | 'white' | 'scholarGood' | 'scholar' | 'quarrel' | 'robbery' | 'sickness' | 'five'
export type FsAffliction = 'y5' | 'y2' | 'ySanSha' | 'yBreak' | 'm5' | 'm2' | 'mBreak'
export type FsMansion = 'shengQi' | 'tianYi' | 'yanNian' | 'fuWei'

export interface FlyingStarsGdWords {
  star: (s: Star) => string
  s9: (name: string) => string
  white: (name: string) => string
  s4Good: (name: string) => string
  s4: (name: string) => string
  s3: (name: string) => string
  s7: (name: string) => string
  s2: (name: string) => string
  s5Block: (name: string) => string
  s5: (name: string) => string
  officer: (zh: string) => string
  breaker: (off: string) => string
  verdict: (off: string, reasons: string[]) => string
  goodOfficer: (off: string) => string
  closeOfficer: (off: string) => string
  nothing: string
  yearBreaker: (b: string, yb: string) => string
  clashBirth: (b: string) => string
  affliction: Record<FsAffliction, string>
  afflicted: (p: Palace, what: string[]) => string
  travelAvoid: (list: string[]) => string
  houseAvoid: (list: string[]) => string
  kuaClear: (kua: number, dirs: { p: Palace; m: FsMansion }[]) => string
  kuaNone: (kua: number) => string
  slotsNote: string
  hourWhy: Record<FsStarWhy, string>
  hourStar: (s: Star, why: FsStarWhy) => string
  hourBreaker: (b: string) => string
  hourClashBirth: (b: string) => string
  hourLabel: (o: { branch: Branch; star: Star; late: boolean }) => string
}

const MANSION_EN: Record<FsMansion, string> = { shengQi: '生氣 Life energy', tianYi: '天醫 Heavenly doctor', yanNian: '延年 Longevity', fuWei: '伏位 Stability' }
const HOUR_WHY: Record<FsStarWhy, string> = {
  ruling: 'ruling star of Period 9',
  white: 'a white star',
  scholarGood: 'scholar and romance star, good for this',
  scholar: 'gentle scholar star',
  quarrel: 'quarrel star',
  robbery: 'robbery star',
  sickness: 'sickness star',
  five: 'the Five Yellow',
}

export const FLYINGSTARS_GD_EN: FlyingStarsGdWords = {
  star: (s) => `${STARS[s].ja.slice(0, 2)} ${STARS[s].en.replace(/ (Water|Earth|Wood|Metal|Fire)$/, '')}`,
  s9: (name) => `Day star ${name}: the ruling star of Period 9 (2024–2043), bright and celebratory.`,
  white: (name) => `Day star ${name}: one of the three white stars, auspicious for most matters.`,
  s4Good: (name) => `Day star ${name}: the scholar and romance star, good for this.`,
  s4: (name) => `Day star ${name}: gentle, favours study and romance.`,
  s3: (name) => `Day star ${name}: the quarrel star; disputes and gossip come easily.`,
  s7: (name) => `Day star ${name}: the robbery star; guard money and agreements.`,
  s2: (name) => `Day star ${name}: the sickness star.`,
  s5Block: (name) => `Day star ${name}: the Five Yellow in the centre; never move in or break ground today.`,
  s5: (name) => `Day star ${name}: the Five Yellow, the heaviest misfortune star.`,
  officer: (zh) => `${zh} ${OFFICER_EN[zh]?.en ?? ''} day`,
  breaker: (off) => `${off} (月破, the month breaker): avoid important starts.`,
  verdict: (off, reasons) => `${off}: ${reasons.join('; ')}.`,
  goodOfficer: (off) => `${off}: a good officer.`,
  closeOfficer: (off) => `${off}: poor for new starts.`,
  nothing: 'The almanac says nothing is suitable today.',
  yearBreaker: (b, yb) => `歲破日 Year breaker day: the day branch ${b} clashes the year's ${yb}, the worst kind of day in the year.`,
  clashBirth: (b) => `The day clashes your birth-year branch ${b}.`,
  affliction: { y5: 'year 五黃', y2: 'year 二黑', ySanSha: 'year 三煞', yBreak: '歲破', m5: 'month 五黃', m2: 'month 二黑', mBreak: '月破' },
  afflicted: (p, what) => `${PALACE_EN[p]} (${what.join(', ')})`,
  travelAvoid: (list) => `Afflicted directions to avoid heading towards: ${list.join('; ')}.`,
  houseAvoid: (list) => `Do not break ground, renovate or move towards: ${list.join('; ')}.`,
  kuaClear: (kua, ds) => `Your good Ming Gua ${kua} directions that are clear this month: ${ds.map((d) => `${PALACE_EN[d.p]} (${MANSION_EN[d.m]})`).join(', ')}.`,
  kuaNone: (kua) => `All your good Ming Gua ${kua} directions are afflicted this month.`,
  slotsNote:
    'The day\'s twelve double hours (clock time) with their hourly flying star (時家紫白, rising after the winter solstice and falling after the summer one), rated by that star for this purpose, by the hour breaker (the hour that clashes the day branch) and by any clash with your birth year. There is no reliable hourly officer, so none is used.',
  hourWhy: HOUR_WHY,
  hourStar: (s, why) => `${STARS[s].ja.slice(0, 2)} ${HOUR_WHY[why]}`,
  hourBreaker: (b) => `hour breaker, clashes the day ${b}`,
  hourClashBirth: (b) => `clashes your birth year ${b}`,
  hourLabel: (o) => {
    const name = `${o.branch} ${BRANCH_INFO[o.branch].animal} hour, star ${o.star} ${STARS[o.star].ja.slice(0, 2)}`
    return o.late ? `${name} (late 子, the next day's)` : o.branch === '子' ? `${name} (early 子)` : name
  },
}

// ---------- Plain English ----------

const animal = (b: Branch) => BRANCH_INFO[b].animal
/** The 子 hour's two halves, in words. */
const ziPart = (branch: Branch, part: -1 | 0 | 1, late: string) => (part === 1 ? `, ${late}` : branch === '子' ? ', early part' : '')
/** Each Ming Gua direction's gift, in everyday words. */
const MANSION: Record<FsMansion, string> = { shengQi: 'success', tianYi: 'health', yanNian: 'relationships', fuWei: 'calm' }
const MANSION_ZH: Record<FsMansion, string> = { shengQi: '生氣', tianYi: '天醫', yanNian: '延年', fuWei: '伏位' }
const FS_STAR_SHORT = (s: Star) => `${STARS[s].ja.slice(0, 2)} ${STARS[s].en.replace(/ (Water|Earth|Wood|Metal|Fire)$/, '')}`
const FS_WHY = {
  ruling: 'the brightest star of this era',
  white: 'a lucky white star',
  scholarGood: 'favours study and romance, good for this',
  scholar: 'a gentle star for study',
  quarrel: 'brings arguments',
  robbery: 'brings loss and theft',
  sickness: 'brings illness',
  five: 'the worst star',
}

export const FLYINGSTARS_GD_PLAIN_EN: FlyingStarsGdWords = {
  ...FLYINGSTARS_GD_EN,
  star: FS_STAR_SHORT,
  s9: (name) => withTerm('The day’s star is the brightest one of this 20-year era: good for celebrations.', `day star ${name}, Period 9 (2024–2043)`),
  white: (name) => withTerm('The day’s star is one of the three lucky white stars: good for most things.', `day star ${name}`),
  s4Good: (name) => withTerm('The day’s star favours study and romance: good for this.', `day star ${name}`),
  s4: (name) => withTerm('The day’s star is a gentle one that favours study and romance.', `day star ${name}`),
  s3: (name) => withTerm('The day’s star brings arguments: quarrels and gossip come easily.', `day star ${name}`),
  s7: (name) => withTerm('The day’s star brings loss and theft: guard your money and agreements.', `day star ${name}`),
  s2: (name) => withTerm('The day’s star brings illness.', `day star ${name}`),
  s5Block: (name) => withTerm('The day’s star is the worst one, and it sits in the centre: never move in or break ground today.', `day star ${name}`),
  s5: (name) => withTerm('The day’s star is the heaviest bad-luck star.', `day star ${name}`),
  breaker: (off) => withTerm('The month’s breaking day: avoid important starts.', off, '月破 month breaker'),
  verdict: (off, reasons) => addTerm(cap(pt`${joinTermed(reasons.map(fsPlain), '; ')}.`), off),
  goodOfficer: (off) => withTerm('A good day in the almanac’s 12-day cycle.', off),
  closeOfficer: (off) => withTerm('A “closing” day in the almanac’s 12-day cycle: poor for new starts.', off),
  yearBreaker: (b, yb) => withTerm('The worst kind of day in the year: today clashes with the year itself.', `歲破日 year breaker, ${b} 冲 ${yb}`),
  clashBirth: (b) => withTerm('Today clashes with your birth year.', `冲 ${b}`),
  affliction: { y5: "this year's worst star", y2: "this year's sickness star", ySanSha: "this year's danger side", yBreak: 'clashes with the year', m5: "this month's worst star", m2: "this month's sickness star", mBreak: 'clashes with the month' },
  travelAvoid: (list) => withTerm(`Directions not to head towards: ${list.join('; ')}.`, 'afflicted directions: 五黃 二黑 三煞 歲破 月破'),
  houseAvoid: (list) => withTerm(`Don't break ground, renovate or move towards: ${list.join('; ')}.`, 'afflicted directions: 五黃 二黑 三煞 歲破 月破'),
  kuaClear: (kua, ds) =>
    withTerm(`Your own lucky directions that are clear this month: ${ds.map((d) => `${PALACE_EN[d.p]} (${MANSION[d.m]})`).join(', ')}.`, `Ming Gua ${kua}: ${ds.map((d) => MANSION_ZH[d.m]).join(' ')}`),
  kuaNone: (kua) => withTerm('All your own lucky directions have a bad star on them this month.', `Ming Gua ${kua}`),
  slotsNote: withTerm(
    'The day in two-hour blocks, each with its own star. Each block is rated by what its star means for this, by whether the hour clashes with the day and by any clash with your birth year.',
    '時家紫白 hourly flying stars',
  ),
  hourWhy: FS_WHY,
  hourStar: (s, why) => withTerm(FS_WHY[why], `star ${STARS[s].ja.slice(0, 2)}`),
  hourBreaker: (b) => withTerm('clashes with the day', `hour breaker, ${b}`),
  hourClashBirth: (b) => withTerm('clashes with your birth year', `冲 ${b}`),
  hourLabel: (o) => withTerm(`${animal(o.branch)} hour${ziPart(o.branch, o.late ? 1 : 0, "late part, the next day's")}`, `${o.branch}, star ${o.star} ${STARS[o.star].ja.slice(0, 2)}`),
}

/** The Flying Stars almanac verdicts (words.ts) with their Chinese terms taken out. */
function fsPlain(s: string): string {
  return s
    .replace(/, though it is a 閉 Close day, so keep it simple/, ', but it is a “closing” day, so keep it simple')
    .replace(/^閉 Close day: /, 'a “closing” day: ')
    .replace(/^破 Destruction day \(月破\): /, 'the month’s breaking day: ')
    .replace(/a good officer, but/, 'a good day in the 12-day cycle, but')
    .replace(/^the almanac lists (.+) as suitable(.*)$/, (_, ws: string, rest: string) => withTerm(`the almanac marks today good for ${ws.split(', ').map((w) => enActivity(w).toLowerCase()).join(', ')}${rest}`, `宜 ${ws.split(', ').join(' ')}`))
    .replace(/the almanac says avoid (.+)$/, (_, ws: string) => withTerm(`the almanac says avoid ${ws.split(', ').map((w) => enActivity(w).toLowerCase()).join(', ')}`, `忌 ${ws.split(', ').join(' ')}`))
}
