// Hindu astrology on the Year ahead page: each month's dasha and sub-period (antardasha), and the
// dates in the window when a new dasha or sub-period begins. yearAhead.ts reads these through the
// registry (ARTS.vedic.yearAhead).
import type { ChartResult } from '../../chart/engine/chart.ts'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import { safeOr } from '../../core/text/index.ts'
import type { Tone } from '../../core/tone/index.ts'
import { ymdOf } from '../../yearahead/dates.ts'
import type { ArtMonth, YaEvent } from '../../yearahead/types.ts'
import type { YaWords } from '../../yearahead/words.types.ts'
import { strength as grahaStrength, vedicFromChart } from './reading.ts'
import { currentDasha, type Graha, type VedicChart } from './vedic.ts'
import type { DayTopic } from '../../core/agree/types.ts'

/**
 * What each planet rules in a dasha (its karakatva, as the classical texts give it), as topics:
 * the Sun work and health, the Moon home and health, Mars work and home (land), Mercury study and
 * work (trade), Jupiter money, study and home (children), Venus love, money and home (comforts),
 * Saturn work and health, Rahu travel and work, Ketu health and study.
 */
const KARAKA: Record<Graha, DayTopic[]> = {
  Sun: ['work', 'health'],
  Moon: ['home', 'health'],
  Mars: ['work', 'home'],
  Mercury: ['study', 'work'],
  Jupiter: ['money', 'study', 'home'],
  Venus: ['love', 'money', 'home'],
  Saturn: ['work', 'health'],
  Rahu: ['travel', 'work'],
  Ketu: ['health', 'study'],
}
const LEVEL = { strong: 1, mixed: 0, weak: -1 } as const

/** The month's topics: the sub-period lord's topics count ±2 by its strength, the dasha lord's ±1; other topics have no view. */
export function vedicMonthTopics(maha: Graha, ms: keyof typeof LEVEL, antar: Graha, as: keyof typeof LEVEL): Partial<Record<DayTopic, number>> {
  const out: Partial<Record<DayTopic, number>> = {}
  for (const t of KARAKA[antar]) out[t] = 2 * LEVEL[as]
  for (const t of KARAKA[maha]) out[t] = Math.max(-2, Math.min(2, (out[t] ?? 0) + LEVEL[ms]))
  return out
}

const STRENGTH_TONE = { strong: 'good', mixed: 'mixed', weak: 'hard' } as const

function vedicMonth(c: VedicChart, t: number, w: YaWords): ArtMonth | null {
  const d = currentDasha(c, t)
  if (!d) return null
  const ms = grahaStrength(c, d.maha.lord)
  const as = grahaStrength(c, d.antar.lord)
  const tone: Tone = as === ms ? STRENGTH_TONE[as] : as === 'weak' || ms === 'weak' ? (as === 'strong' || ms === 'strong' ? 'mixed' : 'hard') : 'good'
  return {
    art: 'vedic',
    tone,
    title: w.vedic.monthTitle(d.maha.lord, d.antar.lord),
    text: w.vedic.monthText({ antar: d.antar.lord, until: ymdOf(d.antar.end), as }),
    term: w.vedic.monthTerm(d.maha.lord, d.antar.lord),
    topics: vedicMonthTopics(d.maha.lord, ms, d.antar.lord, as),
  }
}

function vedicEvents(c: VedicChart, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  for (const maha of c.dasha.mahas) {
    if (maha.start >= from && maha.start < to)
      out.push({ art: 'vedic', date: ymdOf(maha.start), tone: STRENGTH_TONE[grahaStrength(c, maha.lord)], title: w.vedic.mahaTitle(maha.lord), text: w.vedic.mahaText(maha.lord, Math.round((maha.end - maha.start) / 31_556_952_000)), term: w.vedic.mahaTerm(maha.lord) })
    for (const a of maha.antars)
      if (a.start >= from && a.start < to && a.start !== maha.start)
        out.push({ art: 'vedic', date: ymdOf(a.start), tone: STRENGTH_TONE[grahaStrength(c, a.lord)], title: w.vedic.antarTitle(a.lord), text: w.vedic.antarText(a.lord, Math.max(1, Math.round((a.end - a.start) / 2_629_746_000)), grahaStrength(c, a.lord)), term: w.vedic.antarTerm(maha.lord, a.lord) })
  }
  return out
}

/** The person's Vedic chart, worked out once per chart for all the months (null if it cannot be). */
const charts = new WeakMap<ChartResult, VedicChart | null>()
function chartOf(p: GdPerson): VedicChart | null {
  if (!charts.has(p.chart)) charts.set(p.chart, safeOr(() => vedicFromChart(p.chart), null))
  return charts.get(p.chart)!
}

/** The month's word: the dasha and sub-period running at mid-month. */
export function yearMonth(p: GdPerson, { mid }: { mid: number }, w: YaWords): ArtMonth | null {
  const c = chartOf(p)
  return c ? vedicMonth(c, mid, w) : null
}

/** The dates in the window when a dasha or a sub-period begins. */
export function yearEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  const c = chartOf(p)
  return c ? vedicEvents(c, from, to, w) : []
}
