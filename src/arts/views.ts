// Each art's reading on the Readings page. React parts are kept apart from
// registry.ts so code without React (the arts' tests, the golden files) can read
// the registry without loading every view. The calendars are in calendars.ts, so
// each page loads only its own parts (and the style sheets keep their order).
import BaziView from './bazi/BaziView.tsx'
import FlyingStarsView from './flyingstars/FlyingStarsView.tsx'
import NineStarView from './ninestar/NineStarView.tsx'
import NumerologyView from './numerology/NumerologyView.tsx'
import SajuView from './saju/SajuView.tsx'
import ThaiView from './thai/ThaiView.tsx'
import VedicView from './vedic/VedicView.tsx'
import WesternView from './western/WesternView.tsx'
import ZiweiView from './ziwei/ZiweiView.tsx'
import type { ArtId, ArtView } from './types.ts'

export const ART_VIEWS: Record<ArtId, ArtView> = {
  bazi: BaziView,
  ziwei: ZiweiView,
  flyingstars: FlyingStarsView,
  ninestar: NineStarView,
  saju: SajuView,
  thai: ThaiView,
  vedic: VedicView,
  western: WesternView,
  numerology: NumerologyView,
}
