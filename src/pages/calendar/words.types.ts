// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface CalendarPageWords {
  calendarOf: string
  sunday: string
  monday: string
  tuesday: string
  wednesday: string
  thursday: string
  friday: string
  saturday: string
  showYourDay: (when: string | number) => string
  yourDay: (when: string | number) => string
  yourDay2: string
  close: string
}
