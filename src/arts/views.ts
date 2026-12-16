// Each art's reading on the Readings page. React parts are kept apart from
// registry.ts so code without React (the arts' tests, the golden files) can read
// the registry without loading every view. The calendars are in calendars.ts, so
// each page loads only its own parts (and the style sheets keep their order).
import BaziView from '../systems/bazi/BaziView'
import FlyingStarsView from '../systems/flyingstars/FlyingStarsView'
import NineStarView from '../systems/ninestar/NineStarView'
import NumerologyView from '../systems/numerology/NumerologyView'
import SajuView from '../systems/saju/SajuView'
import ThaiView from '../systems/thai/ThaiView'
import VedicView from '../systems/vedic/VedicView'
import WesternView from '../systems/western/WesternView'
import ZiweiView from '../systems/ziwei/ZiweiView'
import type { ArtId, ArtView } from './types'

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
