// The year ahead: twelve months from a starting month, each read by the arts that have a
// monthly cycle (Bazi month pillars, Vedic dasha sub-periods, Western slow transits, Nine Star Ki
// month boards, Zi Wei flowing months, numerology Personal Months), plus the dates in the window
// when something bigger turns over (a new Chinese year or luck pillar, a dasha change, a planet's
// return, a Korean 삼재 year, a Thai slow-planet trigger, a new Personal Year).
import { Lunar, Solar } from 'lunar-typescript'
import type { GdPerson } from '../calendar/gooddays/person'
import type { ArtId, YMD } from '../calendar/gooddays/types'
import { assessPillar } from '../shared/flow'
import type { Stem, Branch } from '../shared/ganzhi'
import { currentDasha, type VedicChart } from '../systems/vedic/vedic'
import { strength as grahaStrength, vedicFromChart } from '../systems/vedic/reading'
import { returns, transits, type Aspect } from '../systems/western/western'
import { retroPeriods } from '../systems/western/westernDays'
import { monthPeriod, solarYearMonth, yearPeriod, type Palace } from '../systems/ninestar/ninestar'
import { PALACE_THEME } from '../systems/ninestar/texts'
import { flowMonth, periodFor, type ZiweiChart } from '../systems/ziwei/ziwei'
import { personalMonth, personalYear } from '../systems/numerology/numerology'
import { sajuChart, seun } from '../systems/saju/saju'
import { thaiChart, upcomingTransits, type Body } from '../systems/thai/thai'
import { pick, type Lang } from '../i18n/lang'
import { EN, YA_WORDS, type ThaiPoint, type YaWords } from './words'
import { safeOr } from '../core/text'
import { dateAtOffset } from '../core/time'

export type Tone = 'good' | 'mixed' | 'hard' | 'neutral'

export interface ArtMonth {
  art: ArtId
  tone: Tone
  title: string
  text: string
}

export interface YaMonth {
  year: number
  month: number
  label: string
  arts: ArtMonth[]
  tone: Tone
  good: number
  hard: number
}

export interface YaEvent {
  art: ArtId
  date: YMD
  tone: Tone
  title: string
  text: string
}

export interface YearAhead {
  months: YaMonth[]
  events: YaEvent[]
  best: YaMonth[]
  hardest: YaMonth[]
}

/** What each art reads for the year, named for this page rather than for choosing days. */
export const YA_ART: Partial<Record<ArtId, { name: string; how: string }>> = EN.art
/** A date as the page writes it: "15 Mar 2026", or "15 มี.ค. 2026" in Thai. */
export const fmtYmd = (d: YMD, lang: Lang = 'en') => pick(YA_WORDS, lang).date(d)
const ymdOf = (ms: number): YMD => {
  // Dates are given on Bangkok's calendar (UTC+7), where the app's places and the user live.
  const d = dateAtOffset(ms, 7)
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
}
const msOf = (d: YMD, hour = 12) => Date.UTC(d.year, d.month - 1, d.day, hour - 7)
const addMonths = (y: number, m: number, k: number) => ({ year: y + Math.floor((m - 1 + k) / 12), month: ((m - 1 + k) % 12) + 1 })

const VERDICT_TONE = { favourable: 'good', mixed: 'mixed', challenging: 'hard' } as const

// ---------- Bazi ----------

function baziMonth(p: GdPerson, y: number, m: number, w: YaWords): ArtMonth {
  // The Chinese month changes at a solar term between the 4th and 8th, so the 15th sits in the month that starts this calendar month.
  const gz = Solar.fromYmd(y, m, 15).getLunar().getMonthInGanZhiExact()
  const a = assessPillar(gz[0] as Stem, gz[1] as Branch, p.pillars, p.strength)
  return { art: 'bazi', tone: VERDICT_TONE[a.verdict], title: w.bazi.monthTitle(gz), text: w.bazi.line(a, p.strength) }
}

function baziEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  for (let y = ymdOf(from).year; y <= ymdOf(to).year + 1; y++) {
    const lichun = Lunar.fromYmd(y, 1, 1).getJieQiTable()['立春']
    const d: YMD = { year: lichun.getYear(), month: lichun.getMonth(), day: lichun.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const gz = Lunar.fromYmd(y, 1, 1).getYearInGanZhiExact()
    const a = assessPillar(gz[0] as Stem, gz[1] as Branch, p.pillars, p.strength)
    out.push({ art: 'bazi', date: d, tone: VERDICT_TONE[a.verdict], title: w.bazi.yearTitle(gz), text: w.bazi.yearText(w.bazi.line(a, p.strength), a.verdict) })
  }
  const luck = p.chart.luck
  for (const lp of luck.pillars) {
    const d: YMD = { year: luck.startDate.year + 10 * (lp.index - 1), month: luck.startDate.month, day: luck.startDate.day }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const a = assessPillar(lp.stem, lp.branch, p.pillars, p.strength)
    out.push({ art: 'bazi', date: d, tone: VERDICT_TONE[a.verdict], title: w.bazi.luckTitle(lp.stem, lp.branch), text: w.bazi.luckText(lp.stemTenGod, w.bazi.line(a, p.strength)) })
  }
  return out
}

// ---------- Vedic ----------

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
    text: w.vedic.monthText({ maha: d.maha.lord, antar: d.antar.lord, until: ymdOf(d.antar.end), ms, as }),
  }
}

function vedicEvents(c: VedicChart, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  for (const maha of c.dasha.mahas) {
    if (maha.start >= from && maha.start < to)
      out.push({ art: 'vedic', date: ymdOf(maha.start), tone: STRENGTH_TONE[grahaStrength(c, maha.lord)], title: w.vedic.mahaTitle(maha.lord), text: w.vedic.mahaText(maha.lord, Math.round((maha.end - maha.start) / 31_556_952_000)) })
    for (const a of maha.antars)
      if (a.start >= from && a.start < to && a.start !== maha.start)
        out.push({ art: 'vedic', date: ymdOf(a.start), tone: STRENGTH_TONE[grahaStrength(c, a.lord)], title: w.vedic.antarTitle(maha.lord, a.lord), text: w.vedic.antarText(a.lord, Math.max(1, Math.round((a.end - a.start) / 2_629_746_000)), grahaStrength(c, a.lord)) })
  }
  return out
}

// ---------- Western ----------

const PERSONAL = new Set(['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Ascendant', 'Midheaven'])
const SLOW = new Set(['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'])
function aspectTone(a: Aspect): 'good' | 'hard' | 'mixed' {
  if (a.nature === 'harmony') return 'good'
  if (a.nature === 'tension') return a.a === 'Jupiter' ? 'mixed' : 'hard'
  if (a.nature === 'blend') return a.a === 'Jupiter' ? 'good' : a.a === 'Saturn' || a.a === 'Pluto' ? 'hard' : 'mixed'
  return 'mixed'
}

function westernMonth(p: GdPerson, t: number, w: YaWords): ArtMonth | null {
  if (!p.western) return null
  const hits = transits(p.western, new Date(t))
    .filter((a) => SLOW.has(a.a) && PERSONAL.has(a.b))
    .sort((x, y) => x.orb - y.orb)
  const good = hits.filter((a) => aspectTone(a) === 'good').length
  const hard = hits.filter((a) => aspectTone(a) === 'hard').length
  const tone: Tone = !hits.length ? 'neutral' : good > hard ? 'good' : hard > good ? 'hard' : 'mixed'
  const names = hits.slice(0, 3).map(w.western.hit)
  return {
    art: 'western',
    tone,
    title: hits.length ? w.western.title(names[0]) : w.western.noneTitle,
    text: hits.length ? w.western.text(names, hits.length - 3) : w.western.noneText,
  }
}

function westernEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  const wc = p.western
  if (!wc) return out
  const y0 = ymdOf(from).year
  const y1 = ymdOf(to).year
  for (const body of ['Saturn', 'Jupiter'] as const)
    for (const d of returns(wc, body, y0, y1)) {
      const t = d.getTime()
      if (t >= from && t < to)
        out.push({
          art: 'western',
          date: ymdOf(t),
          tone: body === 'Jupiter' ? 'good' : 'mixed',
          title: w.western.returnTitle(body),
          text: w.western.returnText(body),
        })
    }
  const bd = p.birth
  for (let y = y0; y <= y1; y++) {
    const t = msOf({ year: y, month: bd.month, day: bd.day })
    if (t >= from && t < to) out.push({ art: 'western', date: { year: y, month: bd.month, day: bd.day }, tone: 'neutral', title: w.western.birthdayTitle, text: w.western.birthdayText })
  }
  for (let y = y0; y <= y1; y++)
    for (const r of retroPeriods(y).filter((x) => x.body === 'Mercury')) {
      const t = r.from.getTime()
      if (t >= from && t < to) out.push({ art: 'western', date: ymdOf(t), tone: 'mixed', title: w.western.retroTitle, text: w.western.retroText(ymdOf(r.to.getTime())) })
    }
  return out
}

// ---------- Nine Star Ki ----------

const PALACE_TONE = { favourable: 'good', mixed: 'mixed', challenging: 'hard' } as const

function nineStarMonth(p: GdPerson, t: number, w: YaWords): ArtMonth | null {
  if (!p.nineStar) return null
  const s = solarYearMonth(t)
  const per = monthPeriod(p.nineStar, s.year, s.month)
  const mine = per.mine as Palace
  return { art: 'ninestar', tone: PALACE_TONE[PALACE_THEME[mine].tone], title: w.ninestar.monthTitle(mine), text: w.ninestar.monthText(mine) }
}

function nineStarEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  if (!p.nineStar) return []
  const out: YaEvent[] = []
  for (let y = ymdOf(from).year; y <= ymdOf(to).year; y++) {
    const lichun = Lunar.fromYmd(y, 1, 1).getJieQiTable()['立春']
    const d: YMD = { year: lichun.getYear(), month: lichun.getMonth(), day: lichun.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const mine = yearPeriod(p.nineStar, y).mine as Palace
    out.push({ art: 'ninestar', date: d, tone: PALACE_TONE[PALACE_THEME[mine].tone], title: w.ninestar.yearTitle(mine), text: w.ninestar.yearText(mine) })
  }
  return out
}

// ---------- Zi Wei ----------

function ziweiMonth(c: ZiweiChart, y: number, m: number, w: YaWords): ArtMonth {
  const days = flowMonth(c, y, m)
  const good = days.filter((d) => d.feel === 'good').length
  const caution = days.filter((d) => d.feel === 'caution').length
  const mid = days[Math.min(14, days.length - 1)]
  const name = c.palaces[mid.monthPos].name
  const tone: Tone = good >= caution * 1.5 && good > 0 ? 'good' : caution >= good * 1.5 && caution > 0 ? 'hard' : 'mixed'
  return { art: 'ziwei', tone, title: w.ziwei.monthTitle(name), text: w.ziwei.monthText(name, good, caution) }
}

function ziweiEvents(c: ZiweiChart, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  for (let ly = ymdOf(from).year - 1; ly <= ymdOf(to).year; ly++) {
    const s = Lunar.fromYmd(ly, 1, 1).getSolar()
    const d: YMD = { year: s.getYear(), month: s.getMonth(), day: s.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const per = periodFor(c, ly)
    const name = c.palaces[per.year].name
    out.push({ art: 'ziwei', date: d, tone: 'neutral', title: w.ziwei.yearTitle(name), text: w.ziwei.yearText(name) })
  }
  return out
}

// ---------- Numerology ----------

function numerologyMonth(p: GdPerson, y: number, m: number, w: YaWords): ArtMonth {
  const n = personalMonth(p.birth, y, m)
  return { art: 'numerology', tone: 'neutral', title: w.numerology.monthTitle(n.master ?? n.value), text: w.numerology.monthText(n.value) }
}

function numerologyEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  for (let y = ymdOf(from).year; y <= ymdOf(to).year; y++) {
    const d: YMD = { year: y, month: 1, day: 1 }
    const t = msOf(d, 0)
    if (t < from || t >= to) continue
    const n = personalYear(p.birth, y)
    out.push({ art: 'numerology', date: d, tone: 'neutral', title: w.numerology.yearTitle(n.master ?? n.value, n.value), text: w.numerology.yearText(n.value) })
  }
  return out
}

// ---------- Saju and Thai: dated events only ----------

function sajuEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  const y0 = ymdOf(from).year
  const c = sajuChart(p.chart)
  for (const s of seun(c, y0, ymdOf(to).year - y0 + 1)) {
    if (!s.samjae) continue
    const lichun = Lunar.fromYmd(s.year, 1, 1).getJieQiTable()['立春']
    const d: YMD = { year: lichun.getYear(), month: lichun.getMonth(), day: lichun.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    out.push({ art: 'saju', date: d, tone: 'hard', title: w.saju.title(s.samjae), text: w.saju.text(s.stem, s.branch, s.samjae) })
  }
  return out
}

type Highlight = ReturnType<typeof upcomingTransits>[number]

function thaiHighlights(p: GdPerson, from: number, to: number): Highlight[] {
  const c = thaiChart(p.chart, new Date(from))
  return upcomingTransits(c, Math.ceil((to - from) / 2_629_746_000) + 1).filter((h) => msOf(h.window.to) >= from && msOf(h.window.from) < to)
}

/** One Thai trigger as facts: a slow planet's sign change (or the Sun's) setting off birth points. */
function thaiSentence(h: Highlight, w: YaWords): string {
  const pts = (kum: boolean) => h.hits.filter((x) => (x.aspect === 'kum') === kum).map((x) => x.point as ThaiPoint)
  const houses = [...new Set(h.hits.flatMap((x) => x.effectHouses.map((e) => e.house)))]
  return w.thai.trigger({ body: h.body as Body, sign: h.sign, joins: pts(true), faces: pts(false), houses, from: h.window.from, to: h.window.to })
}

function thaiMonth(all: Highlight[], y: number, m: number, w: YaWords): ArtMonth | null {
  const hs = all.filter((h) => h.window.from.year === y && h.window.from.month === m)
  if (!hs.length) return null
  return {
    art: 'thai',
    tone: 'neutral',
    title: w.thai.title(hs.length),
    text: w.thai.join(hs.map((h) => thaiSentence(h, w))),
  }
}

// ---------- Together ----------

/** The month's overall tone: arts that call it good, less those that call it hard, against a third of those with a view. */
export function monthTone(arts: ArtMonth[]): Pick<YaMonth, 'tone' | 'good' | 'hard'> {
  const good = arts.filter((a) => a.tone === 'good').length
  const hard = arts.filter((a) => a.tone === 'hard').length
  const n = arts.filter((a) => a.tone !== 'neutral').length
  if (!n) return { tone: 'neutral', good, hard }
  const bar = Math.max(1, Math.ceil(n / 3))
  const net = good - hard
  return { tone: net >= bar ? 'good' : net <= -bar ? 'hard' : 'mixed', good, hard }
}

export function yearAhead(p: GdPerson, start: { year: number; month: number }, count = 12, lang: Lang = 'en'): YearAhead {
  const w = pick(YA_WORDS, lang)
  const from = msOf({ ...start, day: 1 }, 0)
  const endYm = addMonths(start.year, start.month, count)
  const to = msOf({ ...endYm, day: 1 }, 0)
  const vedic = safeOr(() => vedicFromChart(p.chart), null)
  const thai = safeOr(() => thaiHighlights(p, from, to), [])
  const zw = p.timeKnown ? p.ziwei : null
  const months: YaMonth[] = []
  for (let k = 0; k < count; k++) {
    const { year, month } = addMonths(start.year, start.month, k)
    const mid = msOf({ year, month, day: 15 })
    const arts = [
      safeOr(() => baziMonth(p, year, month, w), null),
      vedic ? safeOr(() => vedicMonth(vedic, mid, w), null) : null,
      safeOr(() => westernMonth(p, mid, w), null),
      safeOr(() => nineStarMonth(p, mid, w), null),
      zw ? safeOr(() => ziweiMonth(zw, year, month, w), null) : null,
      safeOr(() => numerologyMonth(p, year, month, w), null),
      thaiMonth(thai, year, month, w),
    ].filter((x): x is ArtMonth => !!x)
    months.push({ year, month, label: w.monthLabel(year, month), arts, ...monthTone(arts) })
  }
  const events = [
    ...safeOr(() => baziEvents(p, from, to, w), []),
    ...(vedic ? safeOr(() => vedicEvents(vedic, from, to, w), []) : []),
    ...safeOr(() => westernEvents(p, from, to, w), []),
    ...safeOr(() => nineStarEvents(p, from, to, w), []),
    ...(zw ? safeOr(() => ziweiEvents(zw, from, to, w), []) : []),
    ...safeOr(() => numerologyEvents(p, from, to, w), []),
    ...safeOr(() => sajuEvents(p, from, to, w), []),
  ].sort((a, b) => msOf(a.date) - msOf(b.date))
  return withRanks(months, events)
}

function withRanks(months: YaMonth[], events: YearAhead['events']): YearAhead {
  const score = (m: YaMonth) => m.good - m.hard
  const ranked = [...months].sort((a, b) => score(b) - score(a) || a.year - b.year || a.month - b.month)
  return {
    months,
    events,
    best: ranked.filter((m) => m.tone === 'good').slice(0, 3),
    hardest: ranked.reverse().filter((m) => m.tone === 'hard').slice(0, 3),
  }
}

/** Every art that has something to say in this year: in a month or on a date. */
export const yearArts = (ya: YearAhead): ArtId[] => [...new Set([...ya.months.flatMap((m) => m.arts.map((a) => a.art)), ...ya.events.map((e) => e.art)])]

/** The year with some arts left out: each month's mark, the best and hardest months and the dates are worked out again. */
export function filterYear(ya: YearAhead, hidden: ArtId[]): YearAhead {
  if (!hidden.length) return ya
  const months = ya.months.map((m) => {
    const arts = m.arts.filter((a) => !hidden.includes(a.art))
    return { ...m, arts, ...monthTone(arts) }
  })
  return withRanks(months, ya.events.filter((e) => !hidden.includes(e.art)))
}

