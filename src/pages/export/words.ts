// The English words of the Export tab. The Thai is in words.th.ts.
import type { ExportPageWords } from './words.types.ts'
import { TH } from './words.th.ts'

export type { ExportPageWords } from './words.types.ts'

export const EN: ExportPageWords = {
  enterBothDates: 'Enter both dates.',
  copyingFailedSelectThe: 'Copying failed. Select the preview text and copy it by hand, or download the file.',
  exportForClaude: 'Export for Claude',
  oneMarkdownDocumentWith: "One Markdown document with a person's birth details, the charts of the arts you tick and a day-by-day calendar for the time frame. Paste it into Claude, or attach the downloaded file, and ask your question. Everything is worked out in this browser; nothing is sent anywhere.",
  makeItAgain: 'Make it again',
  makeTheExport: 'Make the export',
  stop: 'Stop',
  aboutCharacters: (x) => `About ${x} characters.`,
  thatMayBeToo: ' That may be too long to paste into one chat: attach the downloaded file, shorten the range or untick some arts.',
  of: (x, total) => `${x} of ${total}`,
  timeFrame: 'Time frame',
  custom: 'Custom',
  from: 'From',
  to: 'To',
  to2: 'to',
  upToDaysAt: (x, MAX_DAYS) => `${x}Up to ${MAX_DAYS} days at a time.`,
  timesOnTheCalendar: 'Times on the calendar for',
  theBirthPlace: 'the birth place',
  bangkok: 'Bangkok',
  thisBirthPlaceHas: '(this birth place has no coordinates, so Bangkok is used)',
  person: 'Person',
  whoseCalendar: 'Whose calendar: ',
  changeThePersonAt: '(change the person at the top of the page)',
  secondPersonForCompatibility: 'Second person, for compatibility (optional)',
  none: 'None',
  theSecondPersonS: "The second person's birth details, profiles and periods are added. Day-by-day lines are for the first person only.",
  include: 'Include',
  profileChartDataFor: 'Profile chart data for each art',
  profileReadingForEach: 'Profile reading for each art (long)',
  periodsInTheRange: 'Periods in the range (luck pillars, years, months, dashas)',
  dayByDayCalendar: 'Day-by-day calendar',
  goodDaysVerdictsFor: 'Good days verdicts for',
  charactersLines: (x, x2) => `${x} characters, ${x2} lines`,
  copied: 'Copied',
  copy: 'Copy',
  downloadMd: 'Download .md',
  theChoicesHaveChanged: 'The choices have changed since this was made. Make it again to update it.',
  theSuggestedPromptAt: 'The suggested prompt at the end is yours to edit: put your own question in before you send it.',
  arts: 'Arts',
  tickOnlyTheArts: (tr) => `Tick only the ${tr} arts`,
  all: 'All',
  none2: 'None',
}

export const EXPORT_PAGE_WORDS = { en: EN, th: TH }
