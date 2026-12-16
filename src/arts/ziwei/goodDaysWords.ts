// The words Zi Wei Dou Shu's Good days scorer (goodDays.ts) writes: the day's palace, the day stem's
// 四化 against the palace of the matter, the hours (流時) and their notes, in English. The Thai is in
// goodDaysWords.th.ts and the plain screen words in goodDaysWords.plain(.th).ts.
// src/calendar/gooddays/words.ts puts these in GoodDaysWords as its ziwei part, so the text is
// exactly as before.
import { BRANCH_INFO, type Branch, type Stem } from '../../core/ganzhi/index.ts'
import type { PalaceName } from './chart.ts'
import type { Hua } from './stars.ts'
import { PALACE_TEXT } from './texts.ts'

export interface ZiweiGdWords {
  palace: (n: PalaceName) => string
  dayIn: (p: string) => string
  dayNear: (p: string, main: string) => string
  hua: (stem: Stem, star: string, h: Hua) => string
  jiMain: (label: string, main: string) => string
  jiIn: (label: string, p: string) => string
  jiNear: (label: string, main: string, from: string) => string
  huaIn: (label: string, p: string) => string
  luNear: (label: string, main: string) => string
  generalGood: (reasons: string[]) => string
  generalCaution: (reasons: string[]) => string
  hourJi: (star: string, palace: PalaceName) => string
  hourHua: (star: string, h: Hua) => string
  hourPalace: (palace: PalaceName) => string
  best: (range: string, gz: string, why: string[]) => string
  noTouch: string
  hourLabel: (gz: string, branch: Branch, palace: string, part: -1 | 0 | 1) => string
  slotsNote: (palaces: string[]) => string
}

const HUA_EN: Record<Hua, string> = { 祿: 'gain', 權: 'authority', 科: 'recognition', 忌: 'obstacle' }

export const ZIWEI_GD_EN: ZiweiGdWords = {
  palace: (n) => `${n} ${PALACE_TEXT[n].en}`,
  dayIn: (p) => `The day falls in your ${p} palace (流日), the palace of this matter.`,
  dayNear: (p, main) => `The day falls in your ${p} palace, which faces or supports the ${main} palace.`,
  hua: (stem, star, h) => `the day stem ${stem} turns ${star} 化${h} (${HUA_EN[h]})`,
  jiMain: (label, main) => `${label} in your ${main} palace: an obstacle falls right on this matter.`,
  jiIn: (label, p) => `${label} in your ${p} palace.`,
  jiNear: (label, main, from) => `${label}, pressing on the ${main} palace from ${from}.`,
  huaIn: (label, p) => `${label} in your ${p} palace.`,
  luNear: (label, main) => `${label}, supporting the ${main} palace.`,
  generalGood: (reasons) => `A good day in general: ${reasons.join('; ')}.`,
  generalCaution: (reasons) => `A day to take care in general: ${reasons.join('; ')}.`,
  hourJi: (star, palace) => `${star} 化忌 on your ${palace}`,
  hourHua: (star, h) => `${star} 化${h}`,
  hourPalace: (palace) => `hour palace ${palace}`,
  best: (range, gz, why) => `${range} (${gz} hour: ${why.join(', ')})`,
  noTouch: 'no transformation touches this matter',
  hourLabel: (gz, branch, palace, part) => {
    const name = `${gz} ${BRANCH_INFO[branch].animal} hour in your ${palace}`
    return part === 1 ? `${name} (late 子, the next day's first hour)` : branch === '子' ? `${name} (early 子)` : name
  },
  slotsNote: (palaces) =>
    `The day's twelve 流時 double hours (clock time), rated by whether the hour's stem brings 化祿, 化權 or 化科 to your ${palaces.join(' and ')} palace or 化忌 onto it, and whether the hour lights that palace.`,
}
