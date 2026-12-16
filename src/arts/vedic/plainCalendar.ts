// Plain words for the Hindu calendar's day cells and day detail (ROADMAP 8e): whether
// the day suits new starts, which hours to avoid and how it sits with the person,
// in everyday words. The panchang's own terms (tithi, nakshatra, yoga, karana,
// Rahu Kalam, tara) stay as small notes or under "Details".
import type { Lang } from '../../i18n/lang.ts'

export interface VedicCalendarWords {
  art: string
  cell: { good: string; avoid: string; moon8: string }
  lunarShort: (waxing: boolean, day: number) => string
  avoidTime: string
  bestTime: string
  plain: string
  moon: { good: string; bad: string; neutral: string; eighth: string }
}

const EN: VedicCalendarWords = {
  art: 'Hindu calendar',
  cell: { good: 'Good to start', avoid: 'No new starts', moon8: 'Touchy day' },
  lunarShort: (w, d) => `${w ? 'waxing' : 'waning'} ${d}`,
  avoidTime: 'Don’t start anything important',
  bestTime: 'Best time to start things',
  plain: 'An ordinary day for new starts.',
  moon: {
    good: 'Your mood and energy are strong today.',
    bad: 'Your mood and energy are low today.',
    neutral: 'Your mood and energy are middling today.',
    eighth: 'The most sensitive day of your month: keep things calm and put off big decisions.',
  },
}

const TH: VedicCalendarWords = {
  art: 'ปฏิทินฮินดู',
  cell: { good: 'เริ่มได้ดี', avoid: 'อย่าเริ่มใหม่', moon8: 'วันอ่อนไหว' },
  lunarShort: (w, d) => `${w ? 'ขึ้น' : 'แรม'} ${d} ค่ำ`,
  avoidTime: 'ไม่ควรเริ่มเรื่องสำคัญ',
  bestTime: 'ช่วงเริ่มเรื่องใหม่ได้ดี',
  plain: 'วันธรรมดาสำหรับการเริ่มเรื่องใหม่',
  moon: {
    good: 'วันนี้อารมณ์และพลังของคุณดี',
    bad: 'วันนี้อารมณ์และพลังของคุณตก',
    neutral: 'วันนี้อารมณ์และพลังของคุณกลางๆ',
    eighth: 'วันที่อ่อนไหวที่สุดของเดือนสำหรับคุณ ทำอะไรให้ใจเย็น และเลื่อนการตัดสินใจเรื่องใหญ่ไปก่อน',
  },
}

export const VD_CAL: Record<Lang, VedicCalendarWords> = { en: EN, th: TH }
