// Every word of the 大六壬 leaning and page, kept apart from the rules in
// daliuren.ts. English is here; Thai is in words.th.ts with the same shape.
// The rules pick one set with pick(LIUREN_WORDS, lang).
import type { Lang } from '../../i18n/lang'
import type { Branch, Element } from '../../core/ganzhi'
import { GENERAL_EN, KIN_EN, METHOD_EN, type GeneralName, type Kin, type LiurenChart, type LrTone, type Method, type Rel } from './daliuren'
import { ORACLE_TONE_WORD, wordsIn } from '../../core/tone'
import { TH } from './words.th'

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

const STAGE_EN = ['The start', 'The middle', 'The end']

export const EN: LiurenWords = {
  element: { Wood: 'Wood', Fire: 'Fire', Earth: 'Earth', Metal: 'Metal', Water: 'Water' },
  // Getters, because daliuren.ts imports this file and its tables are not ready
  // when this file first runs.
  get method() {
    return METHOD_EN
  },
  get general() {
    return GENERAL_EN
  },
  get kin() {
    return KIN_EN
  },
  kinName: { 兄弟: '兄弟', 父母: '父母', 子孫: '子孫', 妻財: '妻財', 官鬼: '官鬼' },
  rel: { 下賊上: '下賊上', 上剋下: '上剋下', 比和: '比和', 下生上: '下生上', 上生下: '上生下' },
  tone: wordsIn(ORACLE_TONE_WORD, 'en'),
  label: (c) => c.label,
  point: {
    transmission: ({ stage, branch, general, kin }) => `${STAGE_EN[stage]}, ${branch} with ${general} (${GENERAL_EN[general].en}): ${GENERAL_EN[general].means}; as ${kin}, ${KIN_EN[kin]}.`,
    void: (branch) => `${branch} is void this ten-day week, so that stage comes to little.`,
    endFeeds: 'The end feeds the day stem (you): the outcome supports you.',
    endControls: 'The end controls the day stem (you): the outcome presses on you.',
    youControl: 'The day stem (you) controls the end: you can take hold of the result, with effort.',
    fuyin: 'Hidden groan: things are stuck; waiting suits better than moving.',
    fanyin: 'Returning groan: things go back and forth; expect reversals.',
  },
}

export const LIUREN_WORDS: Record<Lang, LiurenWords> = { en: EN, th: TH }
