// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { PalaceName, XlrResult, XlrTone, XlrTopic } from './xiaoliuren.ts'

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
