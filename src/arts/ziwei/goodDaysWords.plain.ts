// Plain English for Zi Wei Dou Shu on the Good days screen (ROADMAP 8e). Same shape as ZIWEI_GD_EN:
// each reason leads with everyday words, and the art's own term follows after the TERM mark
// (src/calendar/gooddays/term.ts). Entries left as ZIWEI_GD_EN were plain already.
import { BRANCH_INFO, type Branch } from '../../core/ganzhi/index.ts'
import { addTerm, cap, pt, termOf, textOf, withTerm } from '../../calendar/gooddays/term.ts'
import type { PalaceName } from './chart.ts'
import { ZIWEI_GD_EN, type ZiweiGdWords } from './goodDaysWords.ts'
import type { Hua } from './stars.ts'

const animal = (b: Branch) => BRANCH_INFO[b].animal
/** The 子 hour's two halves, in words. */
const ziPart = (branch: Branch, part: -1 | 0 | 1, late: string) => (part === 1 ? `, ${late}` : branch === '子' ? ', early part' : '')
/** The Zi Wei palaces as the parts of life they cover. */
export const PALACE_PLAIN: Record<PalaceName, string> = {
  命宮: 'self', 兄弟: 'brothers, sisters and peers', 夫妻: 'love and marriage', 子女: 'children', 財帛: 'money', 疾厄: 'health',
  遷移: 'travel and life away from home', 交友: 'friends and helpers', 官祿: 'work and career', 田宅: 'home and property', 福德: 'peace of mind', 父母: 'parents',
}
const HUA_PLAIN: Record<Hua, string> = { 祿: 'gain', 權: 'power', 科: 'recognition', 忌: 'an obstacle' }

export const ZIWEI_GD_PLAIN_EN: ZiweiGdWords = {
  ...ZIWEI_GD_EN,
  palace: (n) => withTerm(PALACE_PLAIN[n], `${n}宮`.replace('宮宮', '宮')),
  dayIn: (p) => addTerm(pt`The day falls on the ${p} part of your chart, the part that rules this matter.`, '流日'),
  dayNear: (p, main) => addTerm(pt`The day falls on the ${p} part of your chart, which backs up the ${main} part.`, '流日'),
  hua: (stem, star, h) => withTerm(`the day brings ${HUA_PLAIN[h]}`, `day stem ${stem}: ${star} 化${h}`),
  jiMain: (label, main) => cap(pt`${label} to the ${main} part of your chart: trouble lands right on this matter.`),
  jiIn: (label, p) => cap(pt`${label} to the ${p} part of your chart.`),
  jiNear: (label, main, from) => cap(pt`${label} to the ${from} part of your chart, which presses on the ${main} part.`),
  huaIn: (label, p) => cap(pt`${label} to the ${p} part of your chart.`),
  luNear: (label, main) => cap(pt`${label} that backs up the ${main} part of your chart.`),
  generalGood: (reasons) => withTerm('A good day for you in general.', reasons.join('; ')),
  generalCaution: (reasons) => withTerm('A day to take care in general.', reasons.join('; ')),
  hourJi: (star, palace) => withTerm(`an obstacle for ${PALACE_PLAIN[palace]}`, `${star} 化忌`),
  hourHua: (star, h) => withTerm(`brings ${HUA_PLAIN[h]}`, `${star} 化${h}`),
  hourPalace: (palace) => withTerm(`the hour falls on ${PALACE_PLAIN[palace]}`, `${palace}`),
  best: (range, gz, why) => withTerm(`${range}: ${why.map(textOf).join(', ')}`, `${gz} hour`, ...why.map(termOf)),
  noTouch: withTerm('nothing in this hour touches this matter', '四化'),
  hourLabel: (gz, branch, palace, part) => addTerm(pt`${animal(branch)} hour${ziPart(branch, part, "late part, the next day's first hour")}, on ${palace}`, gz),
  slotsNote: (palaces) =>
    withTerm(
      `The day in two-hour blocks. Each block is rated by whether the hour brings gain, power or recognition to the ${palaces.map(textOf).join(' and ')} part of your chart, or an obstacle onto it, and whether the hour falls there.`,
      '流時, 化祿 化權 化科 化忌',
      ...palaces.map(termOf),
    ),
}
