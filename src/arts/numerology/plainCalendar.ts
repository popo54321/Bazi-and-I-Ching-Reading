// Plain words for the numerology calendar's day cells (ROADMAP 8e): each day number
// as one or two everyday words for what the day suits. "Personal Day" and
// "Universal Day" stay as small notes; the full meaning is in the day detail.
import type { Lang } from '../../i18n/lang.ts'

export interface NumerologyCalendarWords {
  art: string
  short: Record<number, string>
  everyone: string
  personal: string
}

const EN: NumerologyCalendarWords = {
  art: 'numerology',
  short: { 1: 'Start', 2: 'Team up', 3: 'Create', 4: 'Work hard', 5: 'Change', 6: 'Family', 7: 'Think', 8: 'Money, work', 9: 'Finish' },
  everyone: 'Day number for everyone',
  personal: 'Your day number',
}

const TH: NumerologyCalendarWords = {
  art: 'เลขศาสตร์',
  short: { 1: 'เริ่มใหม่', 2: 'ร่วมมือ', 3: 'สร้างสรรค์', 4: 'ลงแรง', 5: 'เปลี่ยนแปลง', 6: 'ครอบครัว', 7: 'ทบทวน', 8: 'เงิน งาน', 9: 'ปิดงาน' },
  everyone: 'เลขวันของทุกคน',
  personal: 'เลขวันของคุณ',
}

export const NU_CAL: Record<Lang, NumerologyCalendarWords> = { en: EN, th: TH }
