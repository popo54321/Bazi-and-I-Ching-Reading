// Plain words for the Korean calendar's day cells, legend and day detail (ROADMAP 8e).
// The Korean terms (손 없는 날, 12직, 일진, 충) stay as small grey notes or under "Details".
import type { Lang } from '../../i18n/lang.ts'

export interface SajuCalendarWords {
  art: string
  move: string
  clash: string
  legendGood: string
  legendBad: string
  legendMove: string
  legendTerm: string
  legendHoliday: string
  legendClash: string
  termName: string
  holidayName: string
  moveLine: string
  forWho: (name: string) => string
  noClash: string
  publicHoliday: string
  at: (time: string) => string
}

const EN: SajuCalendarWords = {
  art: 'Korean almanac',
  move: 'Moving day',
  clash: 'Clashes you',
  legendGood: 'a good day to get things done',
  legendBad: 'a day for little but clearing out or closing',
  legendMove: 'the day Koreans choose for moving house',
  legendTerm: 'change of season',
  legendHoliday: 'holiday',
  legendClash: 'clashes with your chart',
  termName: 'Season marker',
  holidayName: 'Holiday',
  moveLine: 'the day Koreans choose for moving house, opening a shop or starting a big job. Removal firms are busy and cost more.',
  forWho: (n) => `For ${n}:`,
  noClash: 'the day does not clash with your chart.',
  publicHoliday: ' (public holiday in Korea)',
  at: (t) => `at ${t} Korean time`,
}

const TH: SajuCalendarWords = {
  art: 'ปฏิทินเกาหลี',
  move: 'วันย้ายบ้าน',
  clash: 'ชงกับคุณ',
  legendGood: 'วันดีสำหรับลงมือทำงาน',
  legendBad: 'วันที่เหมาะแค่เก็บกวาดหรือปิดงาน',
  legendMove: 'วันที่คนเกาหลีเลือกย้ายบ้าน',
  legendTerm: 'เปลี่ยนฤดู',
  legendHoliday: 'วันหยุด',
  legendClash: 'ชงกับดวงของคุณ',
  termName: 'เปลี่ยนฤดู',
  holidayName: 'วันหยุด',
  moveLine: 'วันที่คนเกาหลีเลือกย้ายบ้าน เปิดร้าน หรือเริ่มงานใหญ่ บริษัทขนย้ายคิวแน่นและคิดราคาแพงขึ้น',
  forWho: (n) => `สำหรับ${n}:`,
  noClash: 'วันนี้ไม่ชงกับดวงของคุณ',
  publicHoliday: ' (วันหยุดราชการเกาหลี)',
  at: (t) => `เวลา ${t} ตามเวลาเกาหลี`,
}

export const SAJU_CAL: Record<Lang, SajuCalendarWords> = { en: EN, th: TH }

/** Thai for the seasonal days the Korean almanac adds that HOLIDAY_TH does not name (kept here so Good days reasons stay as they are). */
export const EXTRA_HOLIDAY_TH: Record<string, string> = { 동지: 'เหมายัน (วันกินโจ๊กถั่วแดง)' }
