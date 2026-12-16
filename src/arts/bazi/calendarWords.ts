// The English words of the Bazi calendar. The Thai is in calendarWords.th.ts.
import type { BaziCalendarWords } from './calendarWords.types.ts'
import { TH } from './calendarWords.th.ts'

export type { BaziCalendarWords } from './calendarWords.types.ts'

export const EN: BaziCalendarWords = {
  enterAtLeastYear: 'Enter at least year, month and day pillars, e.g. 庚午 戊寅 甲子 丙寅',
  forYou: (v) => `For you: ${v}`,
  harmony: 'harmony',
  tension: 'tension',
  lunarDayDayPillar: (lunar, pillarText) => `Lunar day ${lunar}, day pillar ${pillarText}`,
  backToTheDefaults: (x) => `Back to the defaults. The chart you typed, ${x}, is cleared.`,
  backToTheDefaults2: 'Back to the defaults.',
  copiedAsMarkdownPaste: (x) => `Copied ${x} as Markdown. Paste it into Claude.`,
  baziCalendar: 'Bazi calendar 萬年曆',
  year: 'Year',
  month: 'Month',
  timeZoneUtcHours: 'Time zone (UTC±hours)',
  hour230000: 'Hour 23:00–00:00 belongs to',
  theNextDay: 'the next day',
  theSameDay: 'the same day',
  chartToCompareYear: 'Chart to compare (year month day hour)',
  useMyChart: 'Use my chart',
  resetToDefaults: 'Reset to defaults',
  undo: 'Undo',
  yearMustBeFrom: (MIN_YEAR, MAX_YEAR) => `Year must be from ${MIN_YEAR} to ${MAX_YEAR}.`,
  copyMonthForClaude: 'Copy month for Claude',
  copyYearForClaude: 'Copy year for Claude',
  downloadYearAsCsv: 'Download year as CSV',
  solarTerms: (year) => `Solar terms ${year}`,
  startsMonth: (monthBranch) => `starts ${monthBranch} month`,
}

export const BAZI_CALENDAR_WORDS = { en: EN, th: TH }
