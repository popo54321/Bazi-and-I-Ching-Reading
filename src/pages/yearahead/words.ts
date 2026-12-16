// The English words of the Year ahead page. The Thai is in words.th.ts.
import type { YearaheadPageWords } from './words.types.ts'
import { TH } from './words.th.ts'

export type { YearaheadPageWords } from './words.types.ts'

export const EN: YearaheadPageWords = {
  thisMonth: ' (this month)',
  ofSayGood: (good, rated, x) => `${good} of ${rated} say good${x}`,
  howToReadThe: 'How to read the marks.',
  eachArtGivesIts: 'Each art gives its own mark for the month:',
  theArtSaysThe: 'the art says the month works in your favour.',
  theArtSeesHelp: 'the art sees help and trouble in about equal measure, or nothing strong either way.',
  theArtWarnsOf: 'the art warns of trouble, so take more care.',
  theArtSaysWhat: 'the art says what the month is about but does not call it good or bad. Numerology and Thai work this way, so they are left out of the count.',
  theMarkBesideEach: 'The mark beside each month comes from counting the arts that rate it. It is Good when the arts saying good outnumber those saying hard by at least a third of the arts that rate the month, Hard the other way round, and Mixed otherwise. With five arts rating, that means a lead of two.',
  yearAhead: 'Year ahead',
  theYearAheadIs: 'The year ahead is read from a birth chart. Enter birth details on the Birth details tab, then come back here.',
  twelveMonthsForFrom: (name, name2) => `Twelve months for ${name}, from ${name2}. Each art reads the months its own way; a month is marked good or hard when clearly more of them lean that way.`,
  starting: 'Starting',
  artsToShow: 'Arts to show',
  show: 'Show:',
  showAll: 'Show all',
  clearAll: 'Clear all',
  noArtIsChosen: 'No art is chosen. Tap an art above to show it.',
  bestMonths: 'Best months:',
  hardestMonths: 'Hardest months:',
  monthByMonth: 'Month by month',
  datesToNote: 'Dates to note',
  howEachArtReads: 'How each art reads the year',
  fengShui: 'Feng shui',
  isLeftOutIts: 'is left out: its Flying Stars read a home, not a person.',
  ziWei: 'Zi Wei',
  isLeftOutBecause: 'is left out because the birth time is not known.',
  numerologyAndThaiSay: 'Numerology and Thai say what the month is about without calling it good or hard, so they show as “Not rated” and do not count towards the month’s mark.',
}

export const YEARAHEAD_PAGE_WORDS = { en: EN, th: TH }
