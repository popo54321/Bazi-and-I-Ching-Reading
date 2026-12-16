// The light half of the art registry: each art's id, culture, the names each page
// gives it, and its look. No React and no art code, so low-level files (the Good days
// types, the themes, the groups) can read it without pulling in the arts.
// registry.ts adds each art's code and re-exports everything here.
import type { ArtBase } from './base.types.ts'
import type { ArtId } from './ids.ts'
import { baziBase } from './bazi/base.ts'
import { flyingstarsBase } from './flyingstars/base.ts'
import { ninestarBase } from './ninestar/base.ts'
import { numerologyBase } from './numerology/base.ts'
import { sajuBase } from './saju/base.ts'
import { thaiBase } from './thai/base.ts'
import { vedicBase } from './vedic/base.ts'
import { westernBase } from './western/base.ts'
import { ziweiBase } from './ziwei/base.ts'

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
