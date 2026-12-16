// Life periods: every art's long stretches of life for one person, lined up on one time scale.
// Each art's own code works the stretches out; this file only puts them on a common footing
// (decimal years), finds the one in force today and words each in plain words with its term.
import type { ChartResult } from '../chart/engine/chart.ts'
import { assessPillar } from '../arts/bazi/flow.ts'
import type { SimplePillar } from '../arts/bazi/pillars.ts'
import { PLAIN_LUCK } from '../arts/bazi/plainLuck.ts'
import { sajuChart } from '../arts/saju/chart.ts'
import { ziweiChart } from '../arts/ziwei/chart.ts'
import { vedicFromChart, strength as grahaStrength } from '../arts/vedic/reading.ts'
import { VEDIC_WORDS } from '../arts/vedic/words.ts'
import { dateNumbers, single } from '../arts/numerology/numerology.ts'
import { NUMEROLOGY_WORDS } from '../arts/numerology/words.ts'
import { progressed, westernChart } from '../arts/western/western.ts'
import { thaiChart } from '../arts/thai/thai.ts'
import { CYCLE_JA, CYCLE_KIND, PALACE_JA, board, nineStarChart, palaceOf, yearStar } from '../arts/ninestar/ninestar.ts'
import { NINESTAR_WORDS } from '../arts/ninestar/words.ts'
import { pick, type Lang } from '../i18n/lang.ts'
import { safe } from '../core/text/index.ts'
import type { YMD } from '../core/time/index.ts'
import { LP_WORDS, type LpArt, type LpTone, type LpWords } from './words.ts'

export type { LpArt, LpTone } from './words.ts'

/** One stretch, from and to in decimal years (2026.5 is about the start of July 2026). */
export interface LpSpan {
  from: number
  to: number
  plain: string
  term: string
  tone: LpTone
  now: boolean
}

export interface LpRow {
  art: LpArt
  spans: LpSpan[]
  now?: LpSpan
  next?: LpSpan
  /** Why the row is empty, when it is. */
  missing?: string
}

export interface LifePeriods {
  birth: number
  today: number
  end: number
  rows: LpRow[]
}

const YEAR_MS = 365.2422 * 86_400_000
const decYmd = (d: YMD) => d.year + (d.month - 1) / 12 + (d.day - 1) / 365.2422
const decMs = (ms: number) => 1970 + ms / YEAR_MS
const VERDICT_TONE = { favourable: 'good', mixed: 'mixed', challenging: 'hard' } as const
const STRENGTH_TONE = { strong: 'good', mixed: 'mixed', weak: 'hard' } as const
const NS_TONE = { good: 'good', rest: 'rest', care: 'mixed' } as const

type Raw = Omit<LpSpan, 'now'>

function bazi(c: ChartResult, w: LpWords, lang: Lang): Raw[] {
  const pillars: SimplePillar[] = c.pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch }))
  const god = PLAIN_LUCK[lang].godShort
  const first = decYmd(c.luck.startDate)
  return c.luck.pillars.map((lp) => {
    const from = first + 10 * (lp.index - 1)
    const a = assessPillar(lp.stem, lp.branch, pillars, c.analysis.strength)
    return { from, to: from + 10, plain: w.halves(god[lp.stemTenGod], god[lp.branchTenGod]), term: w.terms.bazi(lp.stem + lp.branch), tone: VERDICT_TONE[a.verdict] }
  })
}

function saju(c: ChartResult, w: LpWords, lang: Lang): Raw[] {
  const s = sajuChart(c)
  const god = PLAIN_LUCK[lang].godShort
  const first = decYmd(s.daeun.startDate)
  return s.daeun.pillars.map((p, i) => {
    const from = first + 10 * i
    return { from, to: from + 10, plain: w.halves(god[p.stemGod], god[p.branchGod]), term: w.terms.saju(p.stem + p.branch), tone: VERDICT_TONE[p.verdict] }
  })
}

function ziwei(c: ChartResult, w: LpWords): Raw[] | null {
  const z = ziweiChart(c)
  if (!z) return null
  // Nominal ages: 1 in the lunar year of birth. A lunar year starts in late January or February.
  const at = (age: number) => z.input.lunarYear + age - 1 + 0.1
  return z.palaces
    .filter((p) => p.decade)
    .sort((a, b) => a.decade!.start - b.decade!.start)
    .map((p) => ({ from: at(p.decade!.start), to: at(p.decade!.end + 1), plain: w.focus[p.name], term: w.terms.ziwei(p.name), tone: 'neutral' as const }))
}

function vedic(c: ChartResult, w: LpWords, lang: Lang, birth: number): Raw[] {
  const v = vedicFromChart(c)
  const plain = pick(VEDIC_WORDS, lang).planetPlain
  return v.dasha.mahas.map((m) => ({
    from: Math.max(birth, decMs(m.start)),
    to: decMs(m.end),
    plain: plain[m.lord].short,
    term: w.terms.vedic(m.lord),
    tone: STRENGTH_TONE[grahaStrength(v, m.lord)],
  }))
}

function numerology(c: ChartResult, w: LpWords, lang: Lang, birth: number, end: number): Raw[] {
  const short = pick(NUMEROLOGY_WORDS, lang).plain.shortTheme
  return dateNumbers(c.input.date).pinnacles.map((p, i) => ({
    from: birth + p.from,
    to: p.to === null ? end : birth + p.to,
    plain: short[single(p.number.value)],
    term: w.terms.numerology(i + 1, p.number.value),
    tone: 'neutral' as const,
  }))
}

function western(c: ChartResult, w: LpWords, birth: number, end: number): Raw[] {
  const { input } = c
  const natal = westernChart(c.utcMillis, { timeKnown: !!input.time, latitude: input.latitude, longitude: input.longitude })
  const t0 = natal.utc.getTime()
  const signAt = (age: number) => progressed(natal, new Date(t0 + age * YEAR_MS)).sun.sign
  const out: Raw[] = []
  let from = 0
  let sign = signAt(0)
  // The progressed Sun moves about a degree a year, so it changes sign every thirty years or so.
  for (let age = 0.25; birth + age <= end; age += 0.25) {
    const s = signAt(age)
    if (s === sign) continue
    out.push({ from: birth + from, to: birth + age, plain: w.sign[sign], term: w.terms.western(sign), tone: 'neutral' })
    from = age
    sign = s
  }
  out.push({ from: birth + from, to: end, plain: w.sign[sign], term: w.terms.western(sign), tone: 'neutral' })
  return out
}

function thai(c: ChartResult, w: LpWords, today: Date): Raw[] {
  return thaiChart(c, today).mahaRound.map((r) => ({ from: decYmd(r.start), to: decYmd(r.end), plain: w.maha[r.lord], term: w.terms.thai(r.lord), tone: 'neutral' as const }))
}

function ninestar(c: ChartResult, w: LpWords, lang: Lang, end: number): Raw[] {
  const ns = nineStarChart(c)
  const plain = pick(NINESTAR_WORDS, lang).periodPlain
  const out: Raw[] = []
  // A Nine Star year starts at 立春, about 4 February.
  for (let y = ns.solarYear; y + 0.09 < end; y++) {
    const p = palaceOf(board(yearStar(y)), ns.honmei)
    out.push({ from: y + 0.09, to: y + 1.09, plain: plain[p].short, term: w.terms.ninestar(PALACE_JA[p], CYCLE_JA[p]), tone: NS_TONE[CYCLE_KIND[p]] })
  }
  return out
}

/** Every art's long periods for a person, with today's marked, from birth to `years` later. */
export function lifePeriods(c: ChartResult, today: Date, lang: Lang = 'en', years = 90): LifePeriods {
  const w = pick(LP_WORDS, lang)
  const birth = decYmd(c.input.date)
  const now = decMs(today.getTime())
  const end = Math.max(birth + years, now + 20)
  const sets: [LpArt, () => Raw[] | null][] = [
    ['thai', () => thai(c, w, today)],
    ['bazi', () => bazi(c, w, lang)],
    ['saju', () => saju(c, w, lang)],
    ['ziwei', () => ziwei(c, w)],
    ['vedic', () => vedic(c, w, lang, birth)],
    ['numerology', () => numerology(c, w, lang, birth, end)],
    ['western', () => western(c, w, birth, end)],
    ['ninestar', () => ninestar(c, w, lang, end)],
  ]
  const rows = sets.map(([art, f]): LpRow => {
    const raw = safe(f)
    if (raw === null) return { art, spans: [], missing: art === 'ziwei' ? w.noTime : w.none }
    const spans = (raw ?? [])
      .filter((s) => s.to > birth && s.from < end)
      .map((s) => ({ ...s, from: Math.max(s.from, birth), to: Math.min(s.to, end), now: s.from <= now && now < s.to }))
    const at = spans.findIndex((s) => s.now)
    const cur = at >= 0 ? spans[at] : undefined
    // Nine Star Ki's next is the next good year; elsewhere the next stretch.
    const next = art === 'ninestar' ? spans.find((s) => s.from > now && s.tone === 'good') : spans.find((s) => s.from > now)
    return spans.length ? { art, spans, now: cur, next } : { art, spans, missing: w.none }
  })
  return { birth, today: now, end, rows }
}
