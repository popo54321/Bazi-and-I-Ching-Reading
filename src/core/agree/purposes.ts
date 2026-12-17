// Which topics a purpose rests on, and which traditions are known for choosing days for it.
// Looked up by the purpose's own id first, then its group (the menu section in
// src/calendar/purposes.ts). Kept small and plain on purpose: Po asked for a modest table.
import type { DayTopic, TraditionId } from './types.ts'

/** The part of a Good days purpose these tables need. */
export interface PurposeLike {
  id: string
  group: string
}

/**
 * The purpose each topic is read by, when an art reads a day topic by topic: the art judges the
 * day for that purpose with its own rules. An art may swap one (src/arts/<id>/topics.ts).
 */
export const DAY_TOPIC_PURPOSE: Record<DayTopic, string> = {
  work: 'job',
  money: 'money',
  love: 'engagement',
  health: 'medical',
  travel: 'travel',
  study: 'study',
  home: 'move',
}

/** "Any important matter" means no purpose: the headline is built from every topic. */
export const NO_PURPOSE = 'any'
export const hasPurpose = (p: PurposeLike | null | undefined): p is PurposeLike => !!p && p.id !== NO_PURPOSE

/** Topics by menu section. */
const BY_GROUP: Record<string, DayTopic[]> = {
  love: ['love', 'home'],
  children: ['home'],
  home: ['home'],
  work: ['work'],
  money: ['money', 'work'],
  study: ['study'],
  health: ['health'],
  travel: ['travel'],
  faith: ['home'],
  nature: ['home'],
  modern: ['money'],
  law: ['work', 'money'],
  endings: ['home'],
}

/** Purposes whose topics differ from their section's. */
const BY_ID: Record<string, DayTopic[]> = {
  proposal: ['love'],
  engagement: ['love'],
  firstdate: ['love'],
  bridalbed: ['love', 'home'],
  separation: ['love', 'home'],
  babyhair: ['home', 'health'],
  property: ['home', 'money'],
  sellproperty: ['home', 'money'],
  lease: ['home', 'money'],
  moveoffice: ['work', 'money'],
  hiring: ['work', 'money'],
  money: ['money'],
  invest: ['money'],
  gold: ['money'],
  collect: ['money'],
  loan: ['money'],
  repay: ['money'],
  car: ['money', 'travel'],
  cosmetic: ['health'],
  emigrate: ['travel', 'home'],
  pets: ['home'],
  gaming: ['study'],
  ranked: ['work'],
  competition: ['work'],
  challenge: ['work'],
  posting: ['work'],
  stream: ['work'],
  paperwork: ['work'],
}

/** The topics a purpose rests on; none for "Any important matter". */
export function purposeTopics(p: PurposeLike | null | undefined): DayTopic[] {
  if (!hasPurpose(p)) return []
  return BY_ID[p.id] ?? BY_GROUP[p.group] ?? []
}

/**
 * Traditions known for choosing days for a purpose (×2 weight). Weddings, moving house and
 * opening a business are what the Chinese almanac (擇日, 宜 and 忌) and the Thai ฤกษ์ are best
 * known for, and the Hindu muhurta books (Thai & Indian) list the same rites. Korea's 손 없는 날
 * is the custom for moving house, and Japan's 六曜 is what Japanese families check for weddings
 * (大安) and funerals (no funeral on 友引). Merit-making and ordination are Thai and Indian matters, and the
 * almanac's 安葬 rules govern funerals.
 */
const BOOST_GROUP: Record<string, TraditionId[]> = {
  love: ['chinese', 'thaiIndian', 'japanese'],
  home: ['chinese', 'thaiIndian'],
  faith: ['thaiIndian'],
  endings: ['chinese', 'thaiIndian', 'japanese'],
}
const BOOST_ID: Record<string, TraditionId[]> = {
  firstdate: [],
  move: ['chinese', 'thaiIndian', 'korean'],
  housewarming: ['chinese', 'thaiIndian', 'korean'],
  business: ['chinese', 'thaiIndian'],
  signboard: ['chinese', 'thaiIndian'],
  moveoffice: ['chinese', 'thaiIndian'],
  ancestors: ['chinese', 'thaiIndian'],
}

/** The traditions that count double for a purpose. */
export function purposeBoost(p: PurposeLike | null | undefined): TraditionId[] {
  if (!hasPurpose(p)) return []
  return BOOST_ID[p.id] ?? BOOST_GROUP[p.group] ?? []
}

/** The tables, for the HANDOVER and the About the arts article checks. */
export const PURPOSE_TABLES = { BY_GROUP, BY_ID, BOOST_GROUP, BOOST_ID } as const
