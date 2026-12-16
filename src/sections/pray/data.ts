// The temples and shrines: Thailand first (thailand.ts), then South-East and
// East Asia (asia.ts). Each needs its sources (sources.ts). Add an entry only
// when the facts are checked, and write what people ask for as belief.
import type { Place } from './types.ts'
import { THAI_PLACES } from './thailand.ts'
import { ASIA_PLACES } from './asia.ts'

export const PLACES: readonly Place[] = [...THAI_PLACES, ...ASIA_PLACES]
