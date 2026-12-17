// The temples and shrines: Thailand first (thailand.ts, then the places added from
// Po's research: Bangkok and the centre, the east, then the north, Isan and the
// south), then South-East and East Asia (asia.ts, asiaMore.ts). Each needs its
// sources (sources.ts). Add an entry only when the facts are checked, and write
// what people ask for as belief.
import type { Place } from './types.ts'
import { THAI_PLACES } from './thailand.ts'
import { THAI_CENTRAL_PLACES } from './thailandCentral.ts'
import { THAI_EAST_PLACES } from './thailandEast.ts'
import { THAI_REGION_PLACES } from './thailandRegions.ts'
import { ASIA_PLACES } from './asia.ts'
import { ASIA_MORE_PLACES } from './asiaMore.ts'

export const PLACES: readonly Place[] = [...THAI_PLACES, ...THAI_CENTRAL_PLACES, ...THAI_EAST_PLACES, ...THAI_REGION_PLACES, ...ASIA_PLACES, ...ASIA_MORE_PLACES]
