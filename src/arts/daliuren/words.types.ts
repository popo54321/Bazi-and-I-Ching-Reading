// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Branch, Element } from '../../core/ganzhi/index.ts'
import type { LiurenChart, LrTone, Rel } from './daliuren.types.ts'
import type { GeneralName, Kin, Method } from './terms.ts'

export interface LiurenWords {
  element: Record<Element, string>
  method: Record<Method, string>
  general: Record<GeneralName, { en: string; good: boolean; means: string }>
  /** What each relative stands for. */
  kin: Record<Kin, string>
  /** The relative as shown after its Chinese, e.g. "妻財" in English, "妻財 ธาตุทรัพย์" in Thai. */
  kinName: Record<Kin, string>
  /** How a lesson's lower and upper meet, as shown under the lesson. */
  rel: Record<Rel, string>
  tone: Record<LrTone, string>
  /** The board's day, hour and general, as shown above the plate. */
  label: (c: LiurenChart) => string
  point: {
    transmission: (o: { stage: 0 | 1 | 2; branch: Branch; general: GeneralName; kin: Kin }) => string
    void: (branch: Branch, stage?: 0 | 1 | 2) => string
    endFeeds: string
    endControls: string
    youControl: string
    fuyin: string
    fanyin: string
  }
}
