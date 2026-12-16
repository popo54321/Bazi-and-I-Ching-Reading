// Where a Bazi month asks for care and where help comes from, shared by the
// English and Thai words.
import type { PlainFacts } from '../chart/plainLuck'
import type { PillarKey } from '../shared/analysis'

/** Where a Bazi month or year asks for care, and where help comes from, as parts of the chart. */
export function areasOf(f: PlainFacts): { care: PillarKey[]; help: PillarKey[] } {
  const order: PillarKey[] = ['day', 'month', 'year', 'hour']
  const care = new Set(f.events.filter((e) => e.kind !== 'help' && e.kind !== 'self').flatMap((e) => e.areas))
  const help = new Set(f.events.filter((e) => e.kind === 'help').flatMap((e) => e.areas))
  return { care: order.filter((k) => care.has(k)).slice(0, 3), help: order.filter((k) => help.has(k)) }
}
