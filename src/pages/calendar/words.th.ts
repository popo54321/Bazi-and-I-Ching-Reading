// The Thai words of the Calendar tab. The English is in words.ts.
import type { CalendarPageWords } from './words.types.ts'

export const TH: CalendarPageWords = {
  calendarOf: 'ปฏิทินแบบ:',
  sunday: 'อาทิตย์',
  monday: 'จันทร์',
  tuesday: 'อังคาร',
  wednesday: 'พุธ',
  thursday: 'พฤหัสบดี',
  friday: 'ศุกร์',
  saturday: 'เสาร์',
  showYourDay: (when) => `ดูดวงประจำวันของคุณ ${when}`,
  yourDayWhen: (when) => `ดวงประจำวันของคุณ ${when}`,
  yourDay: 'ดวงประจำวันของคุณ',
  close: 'ปิด',
}
