// The art registry: one entry per chart art, built from the arts' existing modules
// (docs/architecture.md, sections 8 and 9, PR 7). Pages read the arts from here
// instead of keeping their own lists. Each page keeps its own order (ORDER) and its
// own names for the arts (names), so nothing a user sees changes.
//
// No React here: the views are in views.ts and the calendars in calendars.ts.
// Each art exports its whole entry from its own folder's index.ts (src/arts/<id>/), which is
// used here as it is.
// The light part (ids, orders, names, looks) is in base.ts, so files the arts
// themselves import, such as the Good days types and the themes, can read it
// without importing every art.
import { bazi } from './bazi/index.ts'
import { flyingstars } from './flyingstars/index.ts'
import { ninestar } from './ninestar/index.ts'
import { numerology } from './numerology/index.ts'
import { saju } from './saju/index.ts'
import { thai } from './thai/index.ts'
import type { ArtId } from './ids.ts'
import type { ArtModule } from './types.ts'
import { vedic } from './vedic/index.ts'
import { western } from './western/index.ts'
import { ziwei } from './ziwei/index.ts'

export { ART_BASE, ART_IDS, ORDER } from './base.ts'

/** Every chart art, culture by culture. Read a page's order from ORDER, not from this object. */
export const ARTS: Record<ArtId, ArtModule> = {
  bazi,
  ziwei,
  flyingstars,
  ninestar,
  saju,
  thai,
  vedic,
  western,
  numerology,
}
