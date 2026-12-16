// Korean Saju's words on the Read together card (systems/togetherWords.ts puts them under `saju`).
// The notes there that compare Saju with Bazi stay in the shared file, because they use both arts.
import type { Verdict } from '../bazi/flow.ts'
import type { Element } from '../../core/ganzhi/index.ts'
import { elKo } from './korean.ts'
import { VERDICT_KO } from './texts.ts'

export interface SajuTogetherWords {
  day: string
  strength: string
  useful: string
  usefulValue: (o: { yongsin: Element; method: '억부' | '조후'; huisin: Element; gisin: Element }) => string
  luck: string
  luckValue: (o: { gz: string; start: number; end: number; verdict: Verdict }) => string
  samjae: string
  samjaeValue: (from: number, to: number) => string
}

export const SAJU_TOGETHER_EN: SajuTogetherWords = {
  day: '일주 Day pillar',
  strength: '신강/신약 Strength',
  useful: '용신 Useful element',
  usefulValue: (o) => `${elKo(o.yongsin)} by ${o.method}; 희신 ${elKo(o.huisin)}, 기신 ${elKo(o.gisin)}`,
  luck: '대운 Luck now',
  luckValue: (o) => `${o.gz}, ${o.start} to ${o.end}: ${VERDICT_KO[o.verdict]}`,
  samjae: '삼재 Three troubles',
  samjaeValue: (a, b) => `${a} to ${b}`,
}
