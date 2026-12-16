// Every word of the 小六壬 answer and page, kept apart from the counting in
// xiaoliuren.ts. English is here; Thai is in words.th.ts with the same shape.
// The page picks one set with pick(XLR_WORDS, lang).
import type { Lang } from '../../i18n/lang'
import { PALACES, XLR_TOPICS, type PalaceName, type XlrResult, type XlrTone, type XlrTopic } from './xiaoliuren'
import { TH } from './words.th'
import { BRANCH_INFO } from '../../core/ganzhi'
import { XLR_TONE_WORD, wordsIn } from '../../core/tone'

const PLAIN_NAME = Object.fromEntries(PALACES.map((p) => [p.name, p.en])) as Record<PalaceName, string>

export interface XlrPalaceWords {
  /** How the name sounds: pinyin in English, a Thai reading in Thai. */
  sound: string
  /** The name's meaning, e.g. "Great Peace". */
  en: string
  plain: string
  answers: Record<XlrTopic, string>
}

export interface XlrWords {
  palace: Record<PalaceName, XlrPalaceWords>
  topic: Record<XlrTopic, string>
  tone: Record<XlrTone, string>
  /** The lunar date and hour of a cast by time. */
  timeLabel: (r: XlrResult) => string
  /** Where each count stopped, for the line under the hand. */
  steps: (r: XlrResult) => string
}

export const EN: XlrWords = {
  palace: Object.fromEntries(PALACES.map((p) => [p.name, { sound: p.pinyin, en: p.en, plain: p.plain, answers: p.answers }])) as XlrWords['palace'],
  topic: Object.fromEntries(XLR_TOPICS.map((t) => [t.id, t.en])) as XlrWords['topic'],
  tone: wordsIn(XLR_TONE_WORD, 'en'),
  timeLabel: (r) => (r.hourBranch ? `Lunar month ${r.month}, day ${r.day}, ${BRANCH_INFO[r.hourBranch].animal} hour (${r.hourBranch})` : ''),
  steps: (r) => `Month ${r.month} stops at ${PLAIN_NAME[r.steps[0]]} (${r.steps[0]}), day ${r.day} at ${PLAIN_NAME[r.steps[1]]} (${r.steps[1]}), hour ${r.hour} at ${PLAIN_NAME[r.steps[2]]} (${r.steps[2]}). The small numbers on the hand mark each stop.`,
}

export const XLR_WORDS: Record<Lang, XlrWords> = { en: EN, th: TH }
