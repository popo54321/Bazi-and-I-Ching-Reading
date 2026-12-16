// The English words of the numerology calendar. The Thai is in calendarWords.th.ts.
import type { NumerologyCalendarWords } from './calendarWords.types.ts'
import { TH } from './calendarWords.th.ts'

export type { NumerologyCalendarWords } from './calendarWords.types.ts'

export const EN: NumerologyCalendarWords = {
  you: 'you',
  numerologyCalendar: 'Numerology calendar',
  year: 'Year',
  month: 'Month',
  isAUniversalYear: (year, cycleLabel, x, cycleLabel2) => `${year} is a Universal Year ${cycleLabel} and ${x} a Universal Month ${cycleLabel2}: the mood everyone shares.`,
  forLifePathPersonal: (name, label) => `For ${name} (Life Path ${label}): Personal Year`,
  personalMonth: (x) => `, ${x}; Personal Month `,
  eachDayShowsIts: 'Each day shows its Universal Day number (U), the same for everyone.',
  theLargeNumberIs: (name) => `The large number is ${name}'s Personal Day (birth month + birth day + the date, reduced). Gold marks days that equal the Life Path; green edges mark days in the same number family (1-5-7, 2-4-8 or 3-6-9), which flow easily; red edges mark days that equal the current Challenge number, when that lesson tends to show up. Numerology has no truly bad days, only days that suit some things better than others.`,
  chooseAPersonIn: 'Choose a person in the header to see Personal Days.',
  forEveryone: 'For everyone:',
  aGeneralMoodFor: (suits) => `a general mood for ${suits}.`,
  universalDay: (cycleLabel) => `Universal Day ${cycleLabel}`,
  for: (name) => `For ${name}:`,
  goodForLessGood: (x, x2, x3) => ` ${x}. Good for ${x2}. Less good for ${x3}.`,
  personalDay: (cycleLabel) => `Personal Day ${cycleLabel}`,
  itPassesThroughThe: (master) => ` It passes through the master number ${master}, so intuition and nerves are both heightened.`,
  thisDayCarriesYour: (single) => `This day carries your Life Path number, ${single}: a day when you are most yourself and your efforts land well.`,
  thisDayIsIn: 'This day is in the same number family as your Life Path, so things tend to flow.',
  thisDayMatchesYour: (ch, x) => `This day matches your current Challenge (${ch}): ${x}. Be patient with yourself.`,
}

export const NUMEROLOGY_CALENDAR_WORDS = { en: EN, th: TH }
