// 小六壬 (Small Six Ren), also called 馬前課 and credited by tradition to Li Chunfeng 李淳風
// of the Tang dynasty: a quick answer counted on six places of the hand. Start at 大安 for
// the first lunar month and count forward to the month; from there count the lunar day
// (the starting place is day 1); from there count the double hour (子 is 1). Where the
// count stops is the answer. Three numbers that come to mind can stand in for month,
// day and hour.
import { Solar } from 'lunar-typescript'
import { BRANCHES, type Branch } from '../../core/ganzhi/index.ts'
import type { OracleTone } from '../../core/tone/index.ts'

export type PalaceName = '大安' | '留連' | '速喜' | '赤口' | '小吉' | '空亡'
export type XlrTone = OracleTone

export interface XlrPalace {
  name: PalaceName
  pinyin: string
  en: string
  tone: XlrTone
  /** The verse as commonly printed (wording varies a little between editions). */
  verse: string
  plain: string
  /** Plain answers by kind of question. */
  answers: Record<XlrTopic, string>
}

export type XlrTopic = 'general' | 'money' | 'lost' | 'traveller' | 'health' | 'dispute'
export const XLR_TOPICS: { id: XlrTopic; en: string }[] = [
  { id: 'general', en: 'General question' },
  { id: 'money', en: 'Money or a deal' },
  { id: 'lost', en: 'Something lost' },
  { id: 'traveller', en: 'Someone on the way, or news from them' },
  { id: 'health', en: 'An illness' },
  { id: 'dispute', en: 'A quarrel or legal matter' },
]

export const PALACES: XlrPalace[] = [
  {
    name: '大安',
    pinyin: 'Dà Ān',
    en: 'Great Peace',
    tone: 'good',
    verse: '大安事事昌，求財在坤方，失物去不遠，宅舍保安康，行人身未動，病者主無妨，將軍回田野，仔細更推詳。',
    plain: 'Things are settled and safe. It favours staying put and steady plans more than bold moves.',
    answers: {
      general: 'Yes, quietly: things go well if you keep them steady.',
      money: 'Money comes, from the south-west in the verse; steady deals do better than risky ones.',
      lost: 'It has not gone far; look close to home.',
      traveller: 'They have not set off yet.',
      health: 'No danger; recovery is likely.',
      dispute: 'It settles peacefully.',
    },
  },
  {
    name: '留連',
    pinyin: 'Liú Lián',
    en: 'Lingering',
    tone: 'mixed',
    verse: '留連事難成，求謀日未明，官事凡宜緩，去者未回程，失物南方見，急討方稱心，更須防口舌，人口且平平。',
    plain: 'Delay and tangles. Things drag on and are hard to finish; not yet.',
    answers: {
      general: 'Not yet: it drags and is hard to bring to an end.',
      money: 'Slow money; payment is held up.',
      lost: 'Look to the south, and search quickly.',
      traveller: 'Delayed; they have not started back.',
      health: 'It lingers; it takes time to clear.',
      dispute: 'Slow it down; watch for arguments.',
    },
  },
  {
    name: '速喜',
    pinyin: 'Sù Xǐ',
    en: 'Swift Joy',
    tone: 'good',
    verse: '速喜喜來臨，求財向南行，失物申未午，逢人路上尋，官事有福德，病者無禍侵，田宅六畜吉，行人有信音。',
    plain: 'Good news comes quickly. Act now.',
    answers: {
      general: 'Yes, and soon.',
      money: 'Money comes quickly; the verse points south.',
      lost: 'It turns up soon; ask people on the way.',
      traveller: 'News or the person arrives soon.',
      health: 'No harm; it passes.',
      dispute: 'It goes your way.',
    },
  },
  {
    name: '赤口',
    pinyin: 'Chì Kǒu',
    en: 'Red Mouth',
    tone: 'poor',
    verse: '赤口主口舌，官非切宜防，失物速速討，行人有驚慌，六畜多作怪，病者出西方，更須防咀咒，誠恐染瘟殃。',
    plain: 'Quarrels, gossip and legal trouble. Guard your words.',
    answers: {
      general: 'Trouble through words: arguments or blame.',
      money: 'Disputes over money; get things in writing.',
      lost: 'Chase it at once or it is gone.',
      traveller: 'They meet a scare on the way.',
      health: 'Take care; the verse links it to the west and to infection.',
      dispute: 'Bad for quarrels and lawsuits; avoid them.',
    },
  },
  {
    name: '小吉',
    pinyin: 'Xiǎo Jí',
    en: 'Small Luck',
    tone: 'good',
    verse: '小吉最吉昌，路上好商量，陰人來報喜，失物在坤方，行人立便至，交關甚是強，凡事皆和合，病者叩窮蒼。',
    plain: 'Things come together. Talks, deals and meetings go well.',
    answers: {
      general: 'Yes: things fall into place, often with a woman’s help.',
      money: 'Deals go well.',
      lost: 'Look to the south-west.',
      traveller: 'They arrive soon.',
      health: 'Pray and take care; the verse is uneasy here.',
      dispute: 'It can be talked through.',
    },
  },
  {
    name: '空亡',
    pinyin: 'Kōng Wáng',
    en: 'Emptiness',
    tone: 'poor',
    verse: '空亡事不祥，陰人多乖張，求財無利益，行人有災殃，失物尋不見，官事有刑傷，病人逢暗鬼，解禳保安康。',
    plain: 'Nothing comes of it. Plans fall through; wait for a better time.',
    answers: {
      general: 'No: it comes to nothing for now.',
      money: 'No gain.',
      lost: 'Hard to find.',
      traveller: 'Trouble on the way.',
      health: 'Hidden trouble; get it checked.',
      dispute: 'Harm from the law; avoid it.',
    },
  },
]

export interface XlrResult {
  month: number
  day: number
  hour: number
  hourBranch?: Branch
  steps: PalaceName[]
  palace: XlrPalace
  label?: string
}

const at = (n: number) => PALACES[(((n - 1) % 6) + 6) % 6]

/** Counts month, day and hour round the six places: each count starts from where the last stopped. */
export function countPalaces(month: number, day: number, hour: number): XlrResult {
  const m = month
  const d = m + day - 1
  const h = d + hour - 1
  return { month, day, hour, steps: [at(m).name, at(d).name, at(h).name], palace: at(h) }
}

export interface Moment {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

/** The lunar month and day and the double hour of a moment, counted. A leap month counts as its ordinary month. */
export function castByTime(t: Moment): XlrResult {
  const lunar = Solar.fromYmdHms(t.year, t.month, t.day, t.hour, t.minute, 0).getLunar()
  const month = Math.abs(lunar.getMonth())
  const day = lunar.getDay()
  const hourBranch = lunar.getTimeZhi() as Branch
  const hour = BRANCHES.indexOf(hourBranch) + 1
  return { ...countPalaces(month, day, hour), hourBranch, label: `lunar ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}, ${hourBranch} hour` }
}
