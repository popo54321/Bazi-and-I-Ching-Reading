// The Herbs and remedies page's filters: an entry matches when it fits both (null means any).
import type { Herb, HerbRegion, HerbUse, Remedy } from '../../sections/herbs/types.ts'

/** The entries that match the filters (null means any). */
export function filterHerbs(list: readonly Herb[], region: HerbRegion | null, use: HerbUse | null): Herb[] {
  return list.filter((h) => (!region || h.regions.includes(region)) && (!use || h.goodFor.some((g) => g.use === use)))
}

export function filterRemedies(list: readonly Remedy[], region: HerbRegion | null, use: HerbUse | null): Remedy[] {
  return list.filter((r) => (!region || r.region === region) && (!use || r.uses.includes(use)))
}
