// Plain words for the Japanese calendar's day cells and day detail (ROADMAP 8e):
// the six-day luck cycle (六曜) and the special days as a short everyday word, so a
// cell reads without knowing the kanji. The kanji stay as small grey notes.
import type { Lang, Tr } from '../../i18n/lang.ts'

/** 六曜 as two or three words for a day cell. */
export const ROKUYO_SHORT: Record<string, { word: Tr; tone: 'good' | 'bad' | '' }> = {
  大安: { word: { en: 'Lucky all day', th: 'ดีทั้งวัน' }, tone: 'good' },
  赤口: { word: { en: 'Only noon is good', th: 'ดีแค่ตอนเที่ยง' }, tone: 'bad' },
  先勝: { word: { en: 'Act early', th: 'ดีช่วงเช้า' }, tone: '' },
  友引: { word: { en: 'Good for parties', th: 'ดีกับงานฉลอง' }, tone: '' },
  先負: { word: { en: 'Best after noon', th: 'ดีช่วงบ่าย' }, tone: '' },
  仏滅: { word: { en: 'Least lucky', th: 'โชคน้อยสุด' }, tone: 'bad' },
}

/** The special days as one or two words for a day cell. */
export const MARK_SHORT: Record<string, Tr> = {
  天赦日: { en: 'Best day', th: 'ดีที่สุด' },
  一粒万倍日: { en: 'Things grow', th: 'ทวีคูณ' },
  寅の日: { en: 'Money returns', th: 'เงินวนกลับ' },
  巳の日: { en: 'Money, arts', th: 'เงิน ศิลปะ' },
  己巳の日: { en: 'Big money luck', th: 'โชคเงินแรง' },
  不成就日: { en: 'Plans fail', th: 'ไม่สำเร็จ' },
  三隣亡: { en: 'No building', th: 'งดก่อสร้าง' },
}

export interface NineStarCalendarWords {
  art: string
  you: { good: string; bad: string; neutral: string }
  dayStar: string
  sixDay: string
}

const EN: NineStarCalendarWords = {
  art: 'Japanese calendar',
  you: {
    good: 'the day’s star supports yours, so things go smoothly for you.',
    bad: 'the day’s star presses on yours: expect some friction and go gently.',
    neutral: 'the day’s star neither helps nor hinders you much.',
  },
  dayStar: 'Day star',
  sixDay: 'Six-day luck cycle',
}

const TH: NineStarCalendarWords = {
  art: 'ปฏิทินญี่ปุ่น',
  you: {
    good: 'ดาวประจำวันหนุนดาวของคุณ วันนี้ทำอะไรก็ลื่น',
    bad: 'ดาวประจำวันกดดาวของคุณ อาจมีเรื่องขัดใจ ทำอะไรให้ใจเย็น',
    neutral: 'ดาวประจำวันไม่ค่อยช่วยและไม่ค่อยขวางคุณ',
  },
  dayStar: 'ดาวประจำวัน',
  sixDay: 'รอบโชคหกวัน',
}

export const NS_CAL: Record<Lang, NineStarCalendarWords> = { en: EN, th: TH }
