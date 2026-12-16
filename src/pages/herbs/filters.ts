// The Herbs and remedies page's filters: an entry matches when it fits every
// filter (null or an empty search means any).
import type { Herb, HerbRegion, HerbUse, Remedy } from '../../sections/herbs/types.ts'

/** True when the search is empty or found in any of the names, ignoring case. */
const found = (query: string, names: readonly string[]): boolean => {
  const q = query.trim().toLowerCase()
  return !q || names.some((n) => n.toLowerCase().includes(q))
}

const herbNames = (h: Herb): string[] => [h.names.en, h.names.th, h.latin, ...(h.names.local?.map((n) => n.text) ?? [])]

/** The herbs that match the filters. */
export function filterHerbs(list: readonly Herb[], region: HerbRegion | null, use: HerbUse | null, query = ''): Herb[] {
  return list.filter((h) => (!region || h.regions.includes(region)) && (!use || h.goodFor.some((g) => g.use === use)) && found(query, herbNames(h)))
}

/** The remedies that match the filters. The search also finds a remedy by the herbs in it. */
export function filterRemedies(list: readonly Remedy[], region: HerbRegion | null, use: HerbUse | null, query = '', herbs: readonly Herb[] = []): Remedy[] {
  const inIt = (r: Remedy) => r.herbs.flatMap((x) => {
    const h = herbs.find((y) => y.id === x.herb)
    return h ? herbNames(h) : []
  })
  return list.filter((r) => (!region || r.region === region) && (!use || r.uses.includes(use)) && found(query, [r.names.en, r.names.th, ...inIt(r)]))
}
