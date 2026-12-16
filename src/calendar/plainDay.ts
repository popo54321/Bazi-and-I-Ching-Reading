// Plain words for the day cells and the day detail on the Calendar page (ROADMAP 8e):
// a short everyday word for each of the twelve day officers (建除), shared by the
// Chinese, Korean and feng shui calendars, and the wording of the Chinese almanac's
// day detail. The almanac's own terms stay as small grey notes or under "Details".
// Off the plain-Node CLI chain on purpose: nothing in days.ts, export.ts or index.ts imports it.
import type { Lang, Tr } from '../i18n/lang.ts'
import type { Verdict } from '../arts/bazi/flow.ts'

/** The twelve officers as one or two everyday words for a day cell. Keyed by every spelling the calendars use. */
const OFFICER: Record<string, { word: Tr; tone: 'good' | 'bad' | null }> = {
  建: { word: { en: 'Plan, meet', th: 'วางแผน พบคน' }, tone: null },
  除: { word: { en: 'Clear out', th: 'เก็บกวาด' }, tone: 'good' },
  满: { word: { en: 'Stock up', th: 'ตุนของ' }, tone: null },
  平: { word: { en: 'Small jobs', th: 'งานเล็ก' }, tone: null },
  定: { word: { en: 'Sign, settle', th: 'ทำสัญญา' }, tone: 'good' },
  执: { word: { en: 'Build, plant', th: 'สร้าง ปลูก' }, tone: 'good' },
  破: { word: { en: 'No new starts', th: 'อย่าเริ่มใหม่' }, tone: 'bad' },
  危: { word: { en: 'Go carefully', th: 'ระวังตัว' }, tone: null },
  成: { word: { en: 'Good to start', th: 'เริ่มได้ดี' }, tone: 'good' },
  收: { word: { en: 'Collect, buy', th: 'เก็บเงิน ซื้อของ' }, tone: null },
  开: { word: { en: 'Open, begin', th: 'เปิดงาน' }, tone: 'good' },
  闭: { word: { en: 'Rest, save', th: 'พัก เก็บออม' }, tone: 'bad' },
}
const SPELLING: Record<string, string> = { 滿: '满', 執: '执', 開: '开', 閉: '闭' }
const officerOf = (zh: string) => OFFICER[SPELLING[zh] ?? zh]

/** The officer as a short plain word for a day cell. */
export const officerWord = (zh: string, lang: Lang): string => {
  const o = officerOf(zh)
  return o ? (lang === 'th' ? (o.word.th ?? o.word.en) : o.word.en) : zh
}
/** The colour of the cell word: good for 除定執成開, bad for 破閉. 危 counts as good in the old rhyme, but its word says take care, so it stays plain. */
export const officerTone = (zh: string) => officerOf(zh)?.tone ?? null

/** Words every calendar shares: the "Details" toggle and the cell word for the person. */
export interface CalendarWords {
  details: (art: string) => string
  inShort: string
  /** A cell word for how the day sits with the person. */
  cellYou: { good: string; bad: string }
}

const CAL_EN: CalendarWords = {
  details: (art) => `Details for ${art} readers`,
  inShort: 'In short:',
  cellYou: { good: 'Good for you', bad: 'Hard for you' },
}
const CAL_TH: CalendarWords = {
  details: (art) => `รายละเอียดสำหรับคนที่อ่าน${art}เป็น`,
  inShort: 'สรุป:',
  cellYou: { good: 'ดีกับคุณ', bad: 'หนักกับคุณ' },
}
export const CAL_WORDS: Record<Lang, CalendarWords> = { en: CAL_EN, th: CAL_TH }

/** The Chinese almanac's 煞 direction, as the library gives it, in the English the direction words use. */
export const SHA_DIRECTION: Record<string, string> = { 东: 'East', 南: 'South', 西: 'West', 北: 'North' }

export interface ChineseDayWords {
  art: string
  /** The day's overall grade from the Yellow and Black Path gods, without the term. */
  path: (yellow: boolean) => string
  officerLine: (goodFor: string, avoid: string) => string
  goodFor: string
  avoid: string
  none: string
  clashWho: (animal: string) => string
  directions: (o: { joy: string; wealth: string; nobleman: string }) => string
  badDirection: (dir: string) => string
  you: Record<Verdict, string>
  /** A sentence on the day's theme for the person, with how it goes for them. */
  theme: (theme: string, tone: 'good' | 'bad' | null) => string
  season: (name: string, time: string, newMonth: boolean) => string
  meets: string
  rel: Record<'harmony' | 'tension' | 'mixed', (area: string) => string>
  noRel: string
  hours: string
  hoursHelp: string
  goodHour: string
  weakHour: string
  nextDay: string
  /** Labels inside "Details". */
  tech: {
    pillars: string
    lunar: string
    officer: string
    naYin: string
    clash: string
    god: string
    mansion: (lucky: boolean) => string
    spirits: (good: string, bad: string) => string
    pengZu: string
    lists: string
    tenGods: string
  }
}

const CN_EN: ChineseDayWords = {
  art: 'Chinese almanac',
  path: (y) => (y ? 'A good day overall.' : 'A weaker day overall.'),
  officerLine: (g, a) => `The day suits ${g}; avoid ${a}.`,
  goodFor: 'Good for:',
  avoid: 'Avoid:',
  none: 'nothing listed',
  clashWho: (a) => `People born in the year of the ${a} should take it easy today.`,
  directions: (o) => `Good directions to face or travel: ${o.joy} for happy events, ${o.wealth} for money, ${o.nobleman} for help from others.`,
  badDirection: (d) => `Avoid facing or digging towards the ${d}.`,
  you: { favourable: 'For you: a good day.', mixed: 'For you: an ordinary day.', challenging: 'For you: a hard day.' },
  theme: (t, tone) => `It brings ${t}${tone === 'good' ? ', and that goes your way' : tone === 'bad' ? ', and that takes extra effort' : ''}.`,
  season: (n, t, m) => `Season marker: ${n} at ${t}${m ? '. A new month starts in Chinese astrology' : ''}.`,
  meets: 'How the day meets your chart',
  rel: {
    harmony: (a) => `Helps your ${a}`,
    tension: (a) => `Friction with your ${a}`,
    mixed: (a) => `Touches your ${a}`,
  },
  noRel: 'It neither helps nor clashes with your chart directly.',
  hours: 'Good and weak hours (local clock)',
  hoursHelp: 'Start important things in a good hour. Hold the pointer on an hour to see what it suits.',
  goodHour: 'good',
  weakHour: 'weak',
  nextDay: ' (counts as the next day)',
  tech: {
    pillars: 'Pillars',
    lunar: 'Lunar date',
    officer: 'Day officer 建除',
    naYin: 'Na Yin 納音',
    clash: 'Clashes',
    god: 'Day god',
    mansion: (l) => `Mansion (${l ? 'lucky' : 'unlucky'})`,
    spirits: (g, b) => `Good spirits 吉神: ${g} · Bad spirits 凶煞: ${b}`,
    pengZu: 'Peng Zu taboos 彭祖百忌',
    lists: 'Almanac lists 宜 / 忌',
    tenGods: 'Ten gods 十神',
  },
}

const CN_TH: ChineseDayWords = {
  art: 'ปฏิทินจีน',
  path: (y) => (y ? 'โดยรวมเป็นวันดี' : 'โดยรวมเป็นวันอ่อน'),
  officerLine: (g, a) => `วันนี้เหมาะกับ${g} ควรเลี่ยง${a}`,
  goodFor: 'เหมาะกับ:',
  avoid: 'ควรเลี่ยง:',
  none: 'ไม่ได้ระบุ',
  clashWho: (a) => `คนเกิดปี${a}วันนี้ควรทำอะไรเบาๆ`,
  directions: (o) => `ทิศดีสำหรับหันหน้าหรือเดินทาง: ทิศ${o.joy}สำหรับเรื่องมงคล ทิศ${o.wealth}สำหรับเรื่องเงิน ทิศ${o.nobleman}สำหรับขอความช่วยเหลือ`,
  badDirection: (d) => `อย่าหันหน้าหรือขุดดินไปทางทิศ${d}`,
  you: { favourable: 'สำหรับคุณ: วันดี', mixed: 'สำหรับคุณ: วันธรรมดา', challenging: 'สำหรับคุณ: วันหนัก' },
  theme: (t, tone) => `วันนี้เด่นเรื่อง${t}${tone === 'good' ? ' และไปได้ดีกับคุณ' : tone === 'bad' ? ' แต่ต้องออกแรงมากกว่าปกติ' : ''}`,
  season: (n, t, m) => `เปลี่ยนฤดู: ${n} เวลา ${t}${m ? ' เริ่มเดือนใหม่ของดวงจีน' : ''}`,
  meets: 'วันนี้กับดวงของคุณ',
  rel: {
    harmony: (a) => `หนุนเรื่อง${a}ของคุณ`,
    tension: (a) => `ขัดกับเรื่อง${a}ของคุณ`,
    mixed: (a) => `แตะเรื่อง${a}ของคุณ`,
  },
  noRel: 'วันนี้ไม่หนุนและไม่ขัดกับดวงของคุณโดยตรง',
  hours: 'ยามดีและยามอ่อน (ตามเวลานาฬิกาท้องถิ่น)',
  hoursHelp: 'เรื่องสำคัญให้เริ่มในยามดี ชี้ค้างที่ยามเพื่อดูว่าเหมาะกับอะไร',
  goodHour: 'ดี',
  weakHour: 'อ่อน',
  nextDay: ' (นับเป็นวันถัดไป)',
  tech: {
    pillars: 'เสา',
    lunar: 'วันจันทรคติ',
    officer: 'เจ้าวัน 建除',
    naYin: 'นาอิม 納音',
    clash: 'ชง',
    god: 'เทพประจำวัน',
    mansion: (l) => `ดาวฤกษ์ (${l ? 'ดี' : 'ไม่ดี'})`,
    spirits: (g, b) => `ดาวมงคล 吉神: ${g} · ดาวร้าย 凶煞: ${b}`,
    pengZu: 'ข้อห้ามแผ่งโจ๊ว 彭祖百忌',
    lists: 'รายการในปฏิทิน 宜 / 忌',
    tenGods: 'สิบเทพ 十神',
  },
}

export const CN_DAY: Record<Lang, ChineseDayWords> = { en: CN_EN, th: CN_TH }
