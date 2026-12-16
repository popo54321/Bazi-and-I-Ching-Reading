// Nine Star Ki's words on the Good days page: the 六曜, the Japanese almanac days, the day
// star and the lucky directions (calendar/gooddays/words.ts and words.plain.ts put them under
// `japanese`). The plain set keeps the art's term after an invisible mark.
import { cap, withTerm } from '../../calendar/gooddays/term.ts'
import { PALACE_EN, type Palace, type Rokuyo } from './ninestar.ts'

export type JapanMark = 'tensha' | 'ichiryuLoan' | 'ichiryu' | 'ichiryuFuneral' | 'fujoju' | 'fujojuPlain' | 'sanrinbo' | 'sanrinboMove' | 'tora' | 'toraWedding' | 'toraFuneral' | 'miWedding'
export type KokuPart = 'night' | 'on' | 'first' | 'second' | null

export interface NineStarGdWords {
  taian: (r: Rokuyo) => string
  tomobikiFuneral: (r: Rokuyo) => string
  tomobikiCelebration: (r: Rokuyo) => string
  tomobiki: (r: Rokuyo) => string
  sensho: (r: Rokuyo) => string
  senbu: (r: Rokuyo) => string
  shakko: (r: Rokuyo) => string
  butsumetsuCelebration: (r: Rokuyo) => string
  butsumetsuRites: (r: Rokuyo) => string
  butsumetsu: (r: Rokuyo) => string
  mark: Record<JapanMark, string>
  mi: (strong: boolean) => string
  starSupports: (star: string, mine: string) => string
  starSame: (star: string) => string
  starControls: (star: string, mine: string) => string
  noDirection: string
  moveDirections: (ps: Palace[]) => string
  yearMonthDirections: (ps: Palace[]) => string
  travelDirections: (ps: Palace[]) => string
  /** The 六曜's good hours in words; undefined for 仏滅, which has none. */
  rokuyoTime: Record<Rokuyo, string | undefined>
  best: (r: Rokuyo, heads: Palace[] | null) => string
  /** One note per stretch, in the order of ROKUYO_HOURS in goodDays.ts. */
  rokuyoHours: Record<Rokuyo, string[]>
  tomobikiFuneralHour: string
  butsumetsuRitesHour: string
  kokuLabel: (k: number, part: KokuPart) => string
  slotsNote: (r: Rokuyo) => string
}

export const ROKUYO_EN: Record<Rokuyo, string> = { 大安: 'Great peace', 赤口: 'Red mouth', 先勝: 'Win first', 友引: 'Pull a friend', 先負: 'Lose first', 仏滅: 'Buddha’s death' }
const rk = (r: Rokuyo) => `${r} ${ROKUYO_EN[r]}`
/** The twelve 刻 (two-hour periods on the modern clock, 子 from 23:00). */
export const KOKU = ['子 Rat', '丑 Ox', '寅 Tiger', '卯 Rabbit', '辰 Dragon', '巳 Snake', '午 Horse', '未 Goat', '申 Monkey', '酉 Rooster', '戌 Dog', '亥 Pig']
const dirs = (ps: Palace[]) => ps.map((p) => PALACE_EN[p]).join(', ')

export const NINESTAR_GD_EN: NineStarGdWords = {
  taian: (r) => `${rk(r)}: the best of the six days, good for everything.`,
  tomobikiFuneral: (r) => `${rk(r)}: never a funeral, which would “pull a friend” after the dead.`,
  tomobikiCelebration: (r) => `${rk(r)}: good for weddings and celebrations, which “bring friends” to share the joy.`,
  tomobiki: (r) => `${rk(r)}: good in the morning and evening.`,
  sensho: (r) => `${rk(r)}: good in the morning, poor in the afternoon.`,
  senbu: (r) => `${rk(r)}: keep things quiet in the morning; the afternoon is better.`,
  shakko: (r) => `${rk(r)}: unlucky except at noon (11:00–13:00).`,
  butsumetsuCelebration: (r) => `${rk(r)}: the unluckiest of the six days; weddings and engagements are not held.`,
  butsumetsuRites: (r) => `${rk(r)}: no bar to rites for the dead.`,
  butsumetsu: (r) => `${rk(r)}: the unluckiest of the six days; most people avoid starts and moves.`,
  mark: {
    tensha: '天赦日 Heaven’s pardon day: the luckiest day in the Japanese calendar, when heaven forgives everything; good for any start.',
    ichiryuLoan: '一粒万倍日 One grain, ten-thousandfold: a debt taken on today multiplies too, so borrowing is avoided.',
    ichiryu: '一粒万倍日 One grain, ten-thousandfold: what starts today multiplies (also true of debts, so do not borrow).',
    ichiryuFuneral: '一粒万倍日: grief may “multiply”; some avoid funerals today.',
    fujoju: '不成就日 Day of no success: whatever starts today does not come to fruit.',
    fujojuPlain: '不成就日 Day of no success.',
    sanrinbo: '三隣亡 Three-neighbour ruin: the day building work is never started (fire spreads to three houses).',
    sanrinboMove: '三隣亡: a day builders avoid; some extend it to moving in and buying a house.',
    tora: '寅の日 Tiger day: the tiger goes a thousand ri and comes home, good for travel and money.',
    toraWedding: '寅の日 Tiger day: avoided for weddings (the bride may “come home”).',
    toraFuneral: '寅の日 Tiger day: avoided for funerals (death may “return”).',
    miWedding: '巳の日: some avoid weddings, as Benzaiten is jealous.',
  },
  mi: (strong) => `${strong ? '己巳の日' : '巳の日'} Snake day of Benzaiten: good for money and the arts${strong ? ', the strongest of them (every 60 days)' : ''}.`,
  starSupports: (star, mine) => `The day star ${star} supports your main star ${mine}.`,
  starSame: (star) => `The day star ${star} is the same element as your main star.`,
  starControls: (star, mine) => `The day star ${star} controls your main star ${mine}: a day of pressure for you.`,
  noDirection: 'No direction is lucky for you in both this year and this month: a move now goes against Nine Star Ki.',
  moveDirections: (ps) => `Lucky directions to move towards (year, month and day all agree): ${dirs(ps)}.`,
  yearMonthDirections: (ps) => `Lucky directions this year and month: ${dirs(ps)} (not lucky on this day itself).`,
  travelDirections: (ps) => `Lucky directions to travel towards today: ${dirs(ps)}.`,
  rokuyoTime: {
    大安: 'any time of day (大安 is good all day)',
    先勝: 'the morning, before noon (先勝: “the early one wins”)',
    友引: 'morning or evening; avoid 11:00–13:00 (友引)',
    先負: 'the afternoon, from 14:00 (先負: “haste loses”)',
    赤口: 'only 11:00–13:00 (赤口 is good at noon alone)',
    仏滅: undefined,
  },
  best: (r, heads) => `${NINESTAR_GD_EN.rokuyoTime[r]}${heads ? `; head ${dirs(heads)}` : ''}`,
  rokuyoHours: {
    大安: ['大安: good all day'],
    先勝: ['先勝: before noon is lucky', '先勝: afternoon, before the bad stretch', '先勝: the unlucky afternoon', '先勝: evening, after the bad stretch'],
    友引: ['友引: night and morning are lucky', '友引: noon is unlucky', '友引: between noon and evening', '友引: evening and night are lucky'],
    先負: ['先負: before noon is unlucky', '先負: early afternoon, turning lucky', '先負: afternoon and evening are lucky'],
    仏滅: ['仏滅: unlucky all day'],
    赤口: ['赤口: unlucky outside noon', '赤口: noon alone is lucky', '赤口: unlucky outside noon'],
  },
  tomobikiFuneralHour: '友引: never a funeral, at any hour',
  butsumetsuRitesHour: '仏滅: no bar to rites for the dead',
  kokuLabel: (k, part) => {
    const [zh, animal] = KOKU[k].split(' ')
    const name = `${zh}の刻 (${animal} hour)`
    return part === 'night' ? `${name}, from 23:00 the night before` : part === 'on' ? `${name}, on to 01:00` : part ? `${name}, ${part} part` : name
  },
  slotsNote: (r) => `The day's twelve 刻 (two-hour periods on the modern clock), rated by the traditional good and bad times of ${r} ${ROKUYO_EN[r]}.`,
}

/** Rokuyo slot notes ("先勝: before noon is lucky") as words with the 六曜 name as the term. */
const splitHead = (s: string) => {
  const i = s.indexOf(': ')
  return i < 0 ? s : withTerm(s.slice(i + 2).replace(/^./, (c) => c.toUpperCase()), s.slice(0, i))
}
const mapHours = (r: Record<Rokuyo, string[]>) => Object.fromEntries(Object.entries(r).map(([k, xs]) => [k, xs.map(splitHead)])) as Record<Rokuyo, string[]>
const ROKUYO_TIME: Record<Rokuyo, string | undefined> = { 大安: 'any time of day', 先勝: 'the morning, before noon', 友引: 'morning or evening; avoid 11:00–13:00', 先負: 'the afternoon, from 14:00', 赤口: 'only 11:00–13:00', 仏滅: undefined }

export const NINESTAR_GD_PLAIN_EN: NineStarGdWords = {
  ...NINESTAR_GD_EN,
  taian: (r) => withTerm('The luckiest day of the six-day cycle: good for everything.', rk(r)),
  tomobikiFuneral: (r) => withTerm('Never hold a funeral today: it would “pull a friend” after the dead.', rk(r)),
  tomobikiCelebration: (r) => withTerm('Good for weddings and parties, which “bring friends” to share the joy.', rk(r)),
  tomobiki: (r) => withTerm('Good in the morning and the evening.', rk(r)),
  sensho: (r) => withTerm('Good in the morning, poor in the afternoon.', rk(r)),
  senbu: (r) => withTerm('Keep the morning quiet; the afternoon is better.', rk(r)),
  shakko: (r) => withTerm('Unlucky except around noon (11:00–13:00).', rk(r)),
  butsumetsuCelebration: (r) => withTerm('The unluckiest day of the six-day cycle: no weddings or engagements.', rk(r)),
  butsumetsuRites: (r) => withTerm('No bar to rites for the dead today.', rk(r)),
  butsumetsu: (r) => withTerm('The unluckiest day of the six-day cycle: most people avoid starting things or moving.', rk(r)),
  mark: {
    tensha: withTerm('The luckiest day in the Japanese calendar, when heaven forgives everything: good for any start.', '天赦日 Heaven’s pardon day'),
    ichiryuLoan: withTerm('Whatever starts today grows many times over, and so would a debt: don’t borrow.', '一粒万倍日 One grain, ten-thousandfold'),
    ichiryu: withTerm('What starts today grows many times over (debts too, so don’t borrow).', '一粒万倍日 One grain, ten-thousandfold'),
    ichiryuFuneral: withTerm('Grief may “multiply” today, so some people avoid funerals.', '一粒万倍日'),
    fujoju: withTerm('A day when whatever starts does not come to fruit.', '不成就日 Day of no success'),
    fujojuPlain: withTerm('A day when things started tend not to succeed.', '不成就日 Day of no success'),
    sanrinbo: withTerm('Builders never start work today (they say a fire would spread to three houses).', '三隣亡'),
    sanrinboMove: withTerm('Builders avoid this day, and some people also avoid moving in or buying a house.', '三隣亡'),
    tora: withTerm('Tiger day: the tiger travels far and comes home, so it is good for travel and money.', '寅の日'),
    toraWedding: withTerm('Weddings are avoided on a tiger day (the bride may “come home”).', '寅の日'),
    toraFuneral: withTerm('Funerals are avoided on a tiger day (death may “come back”).', '寅の日'),
    miWedding: withTerm('Some people avoid weddings today, as the goddess Benzaiten is jealous.', '巳の日'),
  },
  mi: (strong) => withTerm(`A day of the goddess Benzaiten: good for money and the arts${strong ? ', and the strongest of them (every 60 days)' : ''}.`, strong ? '己巳の日 Snake day' : '巳の日 Snake day'),
  starSupports: (star, mine) => withTerm("The day's energy supports you.", `day star ${star}, your main star ${mine} (九星 Nine Star Ki)`),
  starSame: (star) => withTerm("The day's energy matches yours.", `day star ${star} (九星 Nine Star Ki)`),
  starControls: (star, mine) => withTerm("The day's energy presses on you: a day of pressure.", `day star ${star}, your main star ${mine} (九星 Nine Star Ki)`),
  noDirection: withTerm('No direction is lucky for you both this year and this month, so a move now goes against your Japanese stars.', '九星 Nine Star Ki'),
  rokuyoTime: ROKUYO_TIME,
  best: (r, heads) => withTerm(`${cap(ROKUYO_TIME[r] ?? '')}${heads ? `; head ${dirs(heads)}` : ''}`, rk(r)),
  rokuyoHours: mapHours(NINESTAR_GD_EN.rokuyoHours),
  tomobikiFuneralHour: splitHead(NINESTAR_GD_EN.tomobikiFuneralHour),
  butsumetsuRitesHour: splitHead(NINESTAR_GD_EN.butsumetsuRitesHour),
  kokuLabel: (k, part) => {
    const [zh, an] = KOKU[k].split(' ')
    const name = `${an} hour`
    const text = part === 'night' ? `${name}, from 23:00 the night before` : part === 'on' ? `${name}, on to 01:00` : part ? `${name}, ${part} part` : name
    return withTerm(text, `${zh}の刻`)
  },
  slotsNote: (r) => withTerm('The day in two-hour blocks, rated by the good and bad times of today in the six-day cycle.', `刻, 六曜 ${rk(r)}`),
}
