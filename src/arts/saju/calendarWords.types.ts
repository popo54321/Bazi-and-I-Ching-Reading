// The shape of the words in calendarWords.ts and calendarWords.th.ts, as a type only, so the two files
// need not import each other.

export interface SajuCalendarWords {
  your: string
  s: (name: string | number) => string
  koreanCalendarAnd: string
  year: string
  month: string
  thisMonth: string
  thisCalendarCoversTo: (MIN: string | number, MAX: string | number) => string
  lunarDatesAndSolar: string
  daysWhoseBranchClashes: (whose: string | null, x: string | number, dayBranch: string | number) => string
  today: string
}
