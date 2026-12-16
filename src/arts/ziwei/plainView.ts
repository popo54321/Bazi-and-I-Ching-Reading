// Plain words for the Zi Wei board and its notes on the Readings page, so each
// box leads with everyday words. The Chinese star and palace names stay as
// small grey notes and tooltips.
import { CHANGSHENG, type PalaceName } from './chart.ts'
import type { Brightness, Hua, MainStar } from './stars.ts'
import type { ZiweiWords } from './words.ts'
import type { Lang } from '../../i18n/lang.ts'
import { PLAIN_LUCK } from '../bazi/plainLuck.ts'

export interface ZiweiViewWords {
  /** A short everyday name for each palace, for the board. */
  box: Record<PalaceName, string>
  aux: Record<string, string>
  bright: Record<Brightness, string>
  hua: Record<Hua, string>
  tag: { decade: string; year: string; minor: string; month: string; day: string }
  laterLife: string
  more: (n: number) => string
  ages: (from: number, to: number) => string
  intro: string
  introTerms: string
  title: string
  centreTitle: string
  direction: (forward: boolean) => string
  yinYang: (yang: boolean) => string
  bureau: string
  body: string
  guides: string
  now: (age: number) => string
  cycle: string
  details: string
}

const EN: ZiweiViewWords = {
  box: {
    命宮: 'You', 兄弟: 'Siblings', 夫妻: 'Love', 子女: 'Children', 財帛: 'Money', 疾厄: 'Health',
    遷移: 'Away from home', 交友: 'Friends', 官祿: 'Work', 田宅: 'Home', 福德: 'Peace of mind', 父母: 'Parents',
  },
  aux: {
    左輔: 'helper', 右弼: 'quiet help', 文昌: 'study', 文曲: 'arts', 天魁: 'patron', 天鉞: 'hidden patron', 擎羊: 'sharp edge',
    陀羅: 'delays', 火星: 'haste', 鈴星: 'worry', 地空: 'emptiness', 地劫: 'sudden loss', 祿存: 'savings', 天馬: 'travel',
  },
  bright: { 廟: 'at its best', 旺: 'strong', 得: 'good', 利: 'fair', 平: 'neutral', 不: 'weak', 陷: 'at its weakest' },
  hua: { 祿: 'gain', 權: 'power', 科: 'fame', 忌: 'snag' },
  tag: { decade: 'ten years', year: 'year', minor: 'this age', month: 'month', day: 'day' },
  laterLife: 'later life',
  more: (n) => `+${n} more`,
  ages: (a, b) => `age ${a}–${b}`,
  intro:
    'The twelve boxes are twelve areas of your life. The gold outline is you, and “later life” marks the area life pulls you towards after about 30. Blue is the area for your current ten years and green the area for this Chinese year. Bold names are the main stars: ▲ means a star is strong in that box and ▼ that it is weak. The coloured badges show gain, power, fame and a snag, set by the year you were born. Tap a box to read about it.',
  introTerms: '命宮 · 身宮 · 大限 · 流年 · 廟 to 陷 · 化祿 化權 化科 化忌',
  title: 'Zi Wei Dou Shu',
  centreTitle: 'Your Zi Wei chart',
  direction: (f) => (f ? 'ten-year periods run clockwise' : 'ten-year periods run anticlockwise'),
  yinYang: (yang) => (yang ? 'yang year' : 'yin year'),
  bureau: 'Element group',
  body: 'Later life leans towards',
  guides: 'Guiding stars',
  now: (age) => `Now: age ${age} by the Chinese count`,
  cycle: 'Stage of life here',
  details: 'Details for Zi Wei readers',
}

const TH: ZiweiViewWords = {
  box: {
    命宮: 'ตัวคุณ', 兄弟: 'พี่น้อง', 夫妻: 'ความรัก', 子女: 'ลูก', 財帛: 'เงิน', 疾厄: 'สุขภาพ',
    遷移: 'นอกบ้าน', 交友: 'เพื่อน', 官祿: 'งาน', 田宅: 'บ้าน', 福德: 'ความสุขใจ', 父母: 'พ่อแม่',
  },
  aux: {
    左輔: 'ผู้ช่วย', 右弼: 'คนช่วยเงียบๆ', 文昌: 'การเรียน', 文曲: 'ศิลปะ', 天魁: 'ผู้ใหญ่อุปถัมภ์', 天鉞: 'คนช่วยเบื้องหลัง', 擎羊: 'ความแหลมคม',
    陀羅: 'ความล่าช้า', 火星: 'ใจร้อน', 鈴星: 'ความกังวล', 地空: 'ความว่าง', 地劫: 'เสียของกะทันหัน', 祿存: 'เงินเก็บ', 天馬: 'การเดินทาง',
  },
  bright: { 廟: 'ดีที่สุด', 旺: 'แข็ง', 得: 'ดี', 利: 'พอใช้', 平: 'กลางๆ', 不: 'อ่อน', 陷: 'อ่อนที่สุด' },
  hua: { 祿: 'ลาภ', 權: 'อำนาจ', 科: 'ชื่อเสียง', 忌: 'อุปสรรค' },
  tag: { decade: 'สิบปี', year: 'ปี', minor: 'อายุนี้', month: 'เดือน', day: 'วัน' },
  laterLife: 'ช่วงหลัง',
  more: (n) => `อีก ${n} ดวง`,
  ages: (a, b) => `อายุ ${a}–${b}`,
  intro:
    'สิบสองช่องคือสิบสองด้านของชีวิต กรอบสีทองคือตัวคุณ ช่องที่เขียนว่า “ช่วงหลัง” คือด้านที่ชีวิตดึงคุณเข้าไปหลังอายุราว 30 ช่องสีฟ้าคือด้านของช่วงสิบปีที่คุณอยู่ตอนนี้ ช่องสีเขียวคือด้านของปีจีนนี้ ชื่อตัวหนาคือดาวหลัก ▲ แปลว่าดาวนั้นแข็งในช่องนั้น ▼ แปลว่าอ่อน ป้ายสีบอกลาภ อำนาจ ชื่อเสียง และอุปสรรค ตามปีเกิดของคุณ แตะช่องไหนก็ได้เพื่ออ่านรายละเอียด',
  introTerms: '命宮 · 身宮 · 大限 · 流年 · 廟 ถึง 陷 · 化祿 化權 化科 化忌',
  title: 'จื่อเวยโต้วซู่',
  centreTitle: 'ผังจื่อเวยของคุณ',
  direction: (f) => (f ? 'ช่วงสิบปีเดินตามเข็มนาฬิกา' : 'ช่วงสิบปีเดินทวนเข็มนาฬิกา'),
  yinYang: (yang) => (yang ? 'ปีหยาง' : 'ปีหยิน'),
  bureau: 'กลุ่มธาตุ',
  body: 'ช่วงหลังของชีวิตเอนไปทาง',
  guides: 'ดาวนำทาง',
  now: (age) => `ตอนนี้: อายุ ${age} ปีแบบจีน`,
  cycle: 'ช่วงชีวิตในช่องนี้',
  details: 'รายละเอียดสำหรับคนที่อ่านจื่อเวยเป็น',
}

export const ZIWEI_VIEW: Record<Lang, ZiweiViewWords> = { en: EN, th: TH } as Record<Lang, ZiweiViewWords>

/** Strong and weak marks for the board: ▲ strong, ▼ weak, nothing in between. */
export const brightMark = (b?: Brightness): string => (b === '廟' || b === '旺' || b === '得' ? '▲' : b === '不' || b === '陷' ? '▼' : '')

/** A star's everyday name: the main stars' own words, the helpers' short words, or a minor star's meaning. */
export function starPlain(name: string, w: ZiweiWords, v: ZiweiViewWords, lang: Lang): string {
  const main = w.mainStar[name as MainStar]
  if (main) return lang === 'th' ? main.en : main.en.replace(/ star$/i, '')
  return v.aux[name] ?? w.minor[name] ?? w.aux[name]?.en ?? name
}

/** The twelve-stage cycle name in everyday words, using the chart page's words. */
const SIMPLE = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养']
export function stagePlain(changsheng: string, lang: Lang): string {
  const i = CHANGSHENG.indexOf(changsheng)
  return i < 0 ? changsheng : PLAIN_LUCK[lang].phase[SIMPLE[i]]
}

/** A star's full name, for the centre of the board: "Gate star", "Literary Star". */
export function starFull(name: string, w: ZiweiWords): string {
  return w.mainStar[name as MainStar]?.en ?? w.aux[name]?.en ?? name
}
