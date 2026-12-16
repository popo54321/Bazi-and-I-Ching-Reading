// The extras the Hindu reading works out besides the chart (yogas, doshas, Saturn and the
// period now), as a type only, so the plain texts can name it without importing reading.ts.
import type { currentDasha } from './vedic.ts'
import type { Dosha, KaalSarp, KujaDosha, SaturnPhase, Yoga } from './yogas.types.ts'

export interface VedicExtras {
  yogas: Yoga[]
  doshas: Dosha[]
  kuja: KujaDosha
  sarp: KaalSarp
  phases: SaturnPhase[]
  saturn: { house: number; sign: number }
  now: ReturnType<typeof currentDasha>
}
