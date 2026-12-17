// The English words of the Festivals and offerings page. The Thai is in words.th.ts.
import type { FestivalWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: FestivalWords = {
  title: 'Festivals and offerings',
  intro: 'The main Thai, Chinese, Indian and Japanese festivals of the year, with their dates worked out for any year, what each one is for, what people offer, and what they do on the day.',
  notice: 'Temples and families keep these days in their own ways, and a lunar date can differ by a day from place to place. Check with your temple or shrine if the exact day matters.',
  cowAlt: 'The cow, waving hello',
  culture: 'Tradition',
  cultures: { thai: 'Thai', chinese: 'Chinese', indian: 'Indian', japanese: 'Japanese' },
  year: 'Year',
  prevYear: 'Previous year',
  nextYear: 'Next year',
  nextUp: (name, days) => (days === 0 ? `Today: ${name}` : days === 1 ? `Tomorrow: ${name}` : `Next up: ${name}, in ${days} days`),
  shown: (n, year) => `${n === 1 ? '1 festival' : `${n} festivals`} in ${year}, in date order.`,
  passed: 'Over for this year',
  weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  noDate: 'No day this year',
  when: 'When it falls',
  thisYear: 'This year',
  laterYears: 'The next few years',
  whatFor: 'What it is for',
  offerings: 'What to offer',
  whatToDo: 'What people do',
  avoid: 'Be careful',
  goodDays: 'Find a good day',
  goodDaysIntro: 'Good days looks through the days around the festival for the one that suits you best.',
  findDay: 'Open Good days',
  alsoCalled: 'Also called',
  beliefNote: 'These are customs and beliefs. Families and temples keep them in different ways.',
}

export const FESTIVAL_WORDS = { en: EN, th: TH }
