// The light half of the art registry: each art's id, culture, the names each page
// gives it, and its look. No React and no art code, so low-level files (the Good days
// types, the themes, the groups) can read it without pulling in the arts.
// registry.ts adds each art's code and re-exports everything here.
import type { ArtBase } from './base.types'
import type { ArtId } from './ids'
import { baziBase } from './bazi/base'
import { flyingstarsBase } from './flyingstars/base'
import { ninestarBase } from './ninestar/base'
import { numerologyBase } from './numerology/base'
import { sajuBase } from './saju/base'
import { thaiBase } from './thai/base'
import { vedicBase } from './vedic/base'
import { westernBase } from './western/base'
import { ziweiBase } from './ziwei/base'

/**
 * Each page's order of the arts, copied from the code as it was so nothing moves.
 * One list may replace them later, with Po's OK.
 */
export const ORDER = {
  /** The All systems page, Good days, Today and the Calendar tab. */
  info: ['bazi', 'thai', 'western', 'ninestar', 'saju', 'numerology', 'flyingstars', 'ziwei', 'vedic'],
  /** Culture by culture: the groups, the themes, Compatibility and Export. */
  culture: ['bazi', 'ziwei', 'flyingstars', 'ninestar', 'saju', 'thai', 'vedic', 'western', 'numerology'],
  /** Year ahead: the months' arts and the turning dates. */
  yearAhead: ['bazi', 'vedic', 'western', 'ninestar', 'ziwei', 'numerology', 'saju', 'thai'],
  /** Lucky colours and numbers. */
  lucky: ['thai', 'bazi', 'vedic', 'western', 'ninestar', 'numerology'],
  /** About the arts, with the I Ching among them. */
  articles: ['bazi', 'saju', 'ziwei', 'ninestar', 'flyingstars', 'iching', 'thai', 'vedic', 'western', 'numerology'],
} as const satisfies Record<string, readonly (ArtId | 'iching')[]>

/** Every art, in the All systems order. */
export const ART_IDS: readonly ArtId[] = ORDER.info

/** Each art's light part, culture by culture. Contrast is checked in themes.test.ts. */
export const ART_BASE: Record<ArtId, ArtBase> = {
  bazi: baziBase,
  ziwei: ziweiBase,
  flyingstars: flyingstarsBase,
  ninestar: ninestarBase,
  saju: sajuBase,
  thai: thaiBase,
  vedic: vedicBase,
  western: westernBase,
  numerology: numerologyBase,
}
