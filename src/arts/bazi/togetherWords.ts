// Bazi's words on the Read together card (systems/togetherWords.ts puts them under `bazi`). The
// notes there that compare Bazi with Zi Wei, feng shui, Nine Star Ki and Saju stay in the shared
// file, because they use more than one art.
import type { Element, Stem } from '../../core/ganzhi/index.ts'
import { andList as list } from '../../core/text/index.ts'
import type { Verdict } from './flow.ts'
import type { StrengthLabel } from './strength.ts'

export interface BaziTogetherWords {
  dm: string
  dmValue: (stem: Stem, polarity: 'Yang' | 'Yin', el: Element) => string
  strength: string
  strengthValue: (label: StrengthLabel, percent: number) => string
  useful: string
  unhelpful: string
  elements: (els: Element[]) => string
  luck: string
  luckValue: (o: { gz: string; start: number; end: number; verdict: Verdict }) => string
}

export const BAZI_TOGETHER_EN: BaziTogetherWords = {
  dm: 'Day Master 日主',
  dmValue: (stem, polarity, el) => `${stem}, ${polarity.toLowerCase()} ${el}`,
  strength: 'Strength 旺衰',
  strengthValue: (label, percent) => `${label} (${Math.round(percent)}% support)`,
  useful: 'Useful elements 喜用',
  unhelpful: 'Unhelpful elements 忌',
  elements: list,
  luck: 'Luck pillar now 大運',
  luckValue: (o) => `${o.gz}, ${o.start} to ${o.end}: ${o.verdict}`,
}
