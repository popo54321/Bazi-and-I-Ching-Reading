// Numerology's words on the Good days page (calendar/gooddays/words.ts and words.plain.ts
// put them under `numerology`). The plain set keeps the art's term after an invisible mark.
import { addTerm, pt, withTerm } from '../../calendar/gooddays/term.ts'
import { DAY_SUITS } from './texts.ts'

export interface NumerologyGdWords {
  name: (who: 'Personal' | 'Universal', label: string) => string
  master: (name: string, master: number) => string
  best: (name: string, n: number) => string
  good: (name: string, n: number) => string
  poor: (name: string, n: number) => string
  mine: (lifePath: number) => string
  test: (challenge: number) => string
  year9: string
  year1: string
  month: (label: string) => string
  slotsNote: string
}

export const NUMEROLOGY_GD_EN: NumerologyGdWords = {
  name: (who, label) => `${who} Day ${label}`,
  master: (name, master) => `${name}: a master day that suits this purpose${master === 11 ? ' (inspiration and insight)' : ' (building something that lasts)'}.`,
  best: (name, n) => `${name}: ${DAY_SUITS[n].suits}. The best number for this.`,
  good: (name, n) => `${name}: ${DAY_SUITS[n].suits}.`,
  poor: (name, n) => `${name}: a poor fit; this number is better for ${DAY_SUITS[n].suits}, and warns against ${DAY_SUITS[n].avoid}.`,
  mine: (lp) => `The Personal Day equals your Life Path ${lp}: a day that feels like your own.`,
  test: (ch) => `The Personal Day equals your current Challenge number ${ch}: that lesson tends to show up today.`,
  year9: 'You are in a Personal Year 9, a year for finishing rather than founding; keep new ventures small until January.',
  year1: 'You are in a Personal Year 1, the start of a new nine-year cycle: good for beginnings.',
  month: (label) => `Your Personal Month ${label} also suits this.`,
  slotsNote: 'Numerology rates whole days, not hours: the Personal and Universal Day numbers hold from midnight to midnight.',
}

export const NUMEROLOGY_GD_PLAIN_EN: NumerologyGdWords = {
  ...NUMEROLOGY_GD_EN,
  name: (who, label) => withTerm(who === 'Personal' ? `Your number for the day, ${label}` : `Everyone's number for the day, ${label}`, `${who} Day`),
  master: (name, master) => addTerm(pt`${name}: a rare double number that suits this${master === 11 ? ' (inspiration and insight)' : ' (building something that lasts)'}.`, 'master number'),
  mine: (lp) => withTerm(`Your number for the day matches your life number, ${lp}: a day that feels like your own.`, 'Personal Day = Life Path'),
  test: (ch) => withTerm(`Your number for the day matches the lesson you are working on now, ${ch}: that lesson tends to show up today.`, 'Challenge number'),
  year9: withTerm('You are in the last year of a nine-year cycle, a year for finishing rather than founding: keep new ventures small until January.', 'Personal Year 9'),
  year1: withTerm('You are in the first year of a new nine-year cycle: good for beginnings.', 'Personal Year 1'),
  month: (label) => withTerm(`Your number for this month, ${label}, also suits this.`, 'Personal Month'),
  slotsNote: withTerm("Numerology rates whole days, not hours: the day's numbers hold from midnight to midnight.", 'Personal and Universal Day'),
  best: (name, n) => pt`${name}: ${DAY_SUITS[n].suits}. The best number for this.`,
  good: (name, n) => pt`${name}: ${DAY_SUITS[n].suits}.`,
  poor: (name, n) => pt`${name}: a poor fit; this number is better for ${DAY_SUITS[n].suits}, and warns against ${DAY_SUITS[n].avoid}.`,
}
