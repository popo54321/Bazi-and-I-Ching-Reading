// The shape of the words in words.ts and words.th.ts, as a type only.
import type { DayTopic, MatchTopic, TraditionId, Verdict } from './types.ts'

export interface AgreeWords {
  /** The five results, as a short label. */
  verdict: Record<Verdict, string>
  noView: string
  /** Topic names as row labels. */
  topic: Record<DayTopic, string>
  /** Topic names inside a sentence ("good for work and money"). */
  topicIn: Record<DayTopic, string>
  match: Record<MatchTopic | 'overall', string>
  /** The tradition's everyday name and, in small type, its own name. */
  tradition: Record<TraditionId, string>
  traditionNative: Record<TraditionId, string>
  /** "3 of 4 traditions agree". */
  agreeCount: (agree: number, total: number) => string
  onlyOne: (tradition: string) => string
  /** With a purpose: "Good for signing a contract." */
  forPurpose: (v: Verdict, purpose: string) => string
  noViewFor: (purpose: string) => string
  /** With no purpose: one sentence from the topic groups. */
  fromTopics: (g: { good: string[]; split: string[]; avoid: string[]; mixed: string[] }) => string
  mostlySplit: string
  /** A split: who says yes and who says no. */
  splitLine: (yes: string[], no: string[]) => string
  saysYes: (tradition: string, why: string) => string
  saysNo: (tradition: string, why: string) => string
  /** The user's tradition settled the split. */
  settled: (own: string, others: string[]) => string
  follow: (tradition: string) => string
  nearestDay: (date: string) => string
  noNearestDay: (days: number) => string
  noNearestMonth: string
  nearestMonth: (month: string) => string
  firmHead: string
  firmNote: string
  /** A firm don't from one tradition only: shown, but it does not cap the result. */
  firmSoft: string
  /** One art's firm rule, in plain words; the rule's own wording follows in a small grey note. */
  firmBy: (art: string) => string
  /** The page block. */
  whereHead: string
  whereHelp: string
  tapHint: string
  rowFor: (purpose: string) => string
  /** One tradition in a row's detail. */
  tradSays: (score: number) => string
  artSays: (score: number | null) => string
  /** Small notes on an art's weight. */
  halfMood: string
  halfHour: string
  double: (why: string) => string
  forPurposeWhy: string
  ownWhy: string
  /** The setting. */
  pickerLabel: string
  pickerNone: string
  pickerHelp: string
  pickerNote: (tradition: string) => string
  /** Good days and the calendar. */
  hideSplit: string
  splitOn: (topics: string[]) => string
  splitBadge: string
  calendarKey: string
  /** Year ahead and Compatibility. */
  /** A split month: "Love: Chinese sees a good month; Western sees a hard one." */
  monthSides: (topic: string, yes: string[], no: string[]) => string
  matchSplit: string
  /** Hours. */
  splitHour: string
}
