// Plain words for the Zi Wei calendar's day cells and day detail (ROADMAP 8e): how
// the day goes and which part of life it touches, in everyday words. The palace
// names and the four transformations (化祿 and so on) stay as small notes or under "Details".
import type { Lang } from '../../i18n/lang.ts'

export interface ZiweiCalendarWords {
  art: string
  feel: { good: string; caution: string; neutral: string }
  focus: (theme: string) => string
  why: string
  newMonth: string
}

const EN: ZiweiCalendarWords = {
  art: 'Zi Wei',
  feel: { good: 'Good day', caution: 'Take care', neutral: 'Ordinary day' },
  focus: (t) => `Today’s focus: ${t}.`,
  why: 'Why, in Zi Wei terms:',
  newMonth: 'new lunar month',
}

const TH: ZiweiCalendarWords = {
  art: 'จื่อเวย',
  feel: { good: 'วันดี', caution: 'ต้องระวัง', neutral: 'วันธรรมดา' },
  focus: (t) => `เรื่องเด่นวันนี้: ${t}`,
  why: 'เหตุผลตามหลักจื่อเวย:',
  newMonth: 'เดือนจันทรคติใหม่',
}

export const ZW_CAL: Record<Lang, ZiweiCalendarWords> = { en: EN, th: TH }
