// The shape of the Home section's data (data.ts). Types only.
import type { Both, Entry } from '../content.types.ts'

/** Whose belief a tip is: Thai custom, or Chinese feng shui (風水). */
export const HOUSE_TRADITIONS = ['thai', 'chinese'] as const
export type HouseTradition = (typeof HOUSE_TRADITIONS)[number]

/**
 * What part of the home a tip is about, in the order of the topic filter. The
 * Thai topics first (the spirit house, the Buddha shelf, which way the house
 * faces, sleeping, building, moving in, stairs, trees), then the three things
 * Chinese books call the heart of a home (門 the door, 主 the bedroom, 灶 the
 * stove), then the toilet and the plot. A topic can hold tips from both traditions.
 */
export const HOUSE_TOPICS = ['spirit-house', 'shrine', 'facing', 'sleeping', 'building', 'moving', 'stairs', 'trees', 'door', 'bedroom', 'kitchen', 'toilet', 'plot'] as const
export type HouseTopic = (typeof HOUSE_TOPICS)[number]

/** One belief about the home, with what to do about it. */
export interface HouseTip extends Entry {
  tradition: HouseTradition
  topic: HouseTopic
  /** One line for the card: the belief in everyday words. */
  summary: Both
  /** What people believe, and the reason they give for it. */
  belief: Both
  /** What to do, one step or point each. */
  doThis: Both[]
  /** What to avoid. */
  avoid: Both[]
  /** A down-to-earth reason that fits the belief (light, heat, safety), when there is one. */
  sense?: Both
  /** The art's own words for it (路沖, ศาลพระภูมิ), shown small under the title. */
  terms?: string
  /** A Good days purpose to look up a day for this (calendar/purposes.ts ids). */
  goodDay?: string
}
