// Good-or-bad vocabularies, their words in English and Thai, and the
// net-of-the-arts rules. One copy of each (docs/architecture.md, PR 6).
export {
  GOOD_DAYS_IN_GROUP,
  GRADE_WORD,
  MATCH_TONE_WORD,
  TODAY_IN_GROUP,
  YEAR_TONE_WORD,
  wordsIn,
  type AlmanacVerdict,
  type Grade,
  type MatchTone,
  type ReadingTone,
  type SlotRating,
  type Tone,
} from './words.ts'
export { dayNetGrade, matchNetTone, monthNetTone, slotNetRating } from './net.ts'
