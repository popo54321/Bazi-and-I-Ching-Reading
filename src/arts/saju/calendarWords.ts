// The English words of the Korean Saju calendar. The Thai is in calendarWords.th.ts.
import type { SajuCalendarWords } from './calendarWords.types.ts'
import { TH } from './calendarWords.th.ts'

export type { SajuCalendarWords } from './calendarWords.types.ts'

export const EN: SajuCalendarWords = {
  your: 'your',
  s: (name) => `${name}'s`,
  koreanCalendarAnd: 'Korean calendar 만세력 · 음력, 일진 and 손 없는 날',
  year: 'Year',
  month: 'Month',
  thisMonth: 'This month',
  thisCalendarCoversTo: (MIN, MAX) => `This calendar covers ${MIN} to ${MAX}.`,
  lunarDatesAndSolar: 'Lunar dates (음력) and solar terms (절기) follow Korean Standard Time, as the Korea Astronomy and Space Science Institute publishes them, so a few dates differ by a day from Chinese calendars. Each day shows its 일진 (日辰, day pillar) and its 12직 (十二直), the twelve day officers used to pick days.',
  daysWhoseBranchClashes: (whose, x, dayBranch) => `Days whose branch clashes (충) with ${whose} day branch ${x} (${dayBranch}) are marked 충; open a day to see how it meets that chart.`,
  today: 'today',
}

export const SAJU_CALENDAR_WORDS = { en: EN, th: TH }
