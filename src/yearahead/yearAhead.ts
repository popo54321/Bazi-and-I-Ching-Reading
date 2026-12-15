// The year ahead: twelve months from a starting month, each read by the arts that have a
// monthly cycle (Bazi month pillars, Vedic dasha sub-periods, Western slow transits, Nine Star Ki
// month boards, Zi Wei flowing months, numerology Personal Months), plus the dates in the window
// when something bigger turns over (a new Chinese year or luck pillar, a dasha change, a planet's
// return, a Korean 삼재 year, a Thai slow-planet trigger, a new Personal Year).
import { Lunar, Solar } from 'lunar-typescript'
import type { GdPerson } from '../calendar/gooddays/person'
import type { ArtId, YMD } from '../calendar/gooddays/types'
import { assessPillar, type FlowAssessment } from '../shared/flow'
import type { Stem, Branch } from '../shared/ganzhi'
import { ROLE_PLAIN } from '../reading/baziPlain'
import { currentDasha, type VedicChart } from '../systems/vedic/vedic'
import { strength as grahaStrength, vedicFromChart } from '../systems/vedic/reading'
import { returns, transits, type Aspect } from '../systems/western/western'
import { retroPeriods } from '../systems/western/westernDays'
import { monthPeriod, solarYearMonth, yearPeriod, PALACE_EN, type Palace } from '../systems/ninestar/ninestar'
import { PALACE_THEME } from '../systems/ninestar/texts'
import { PERIOD_PLAIN } from '../systems/ninestar/plainTexts'
import { flowMonth, periodFor, type ZiweiChart } from '../systems/ziwei/ziwei'
import { PALACE_TEXT } from '../systems/ziwei/texts'
import { personalMonth, personalYear } from '../systems/numerology/numerology'
import { PERSONAL_MONTH, PERSONAL_YEAR } from '../systems/numerology/texts'
import { sajuChart, seun } from '../systems/saju/saju'
import { BODY_EN, SIGN_EN, thaiChart, upcomingTransits } from '../systems/thai/thai'
import { HOUSE_TEXT as THAI_HOUSE } from '../systems/thai/texts'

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
export const YA_ART: Partial<Record<ArtId, { name: string; how: string }>> = {
  bazi: { name: 'Bazi', how: 'each Chinese month pillar against your chart' },
  vedic: { name: 'Hindu', how: 'your Vimshottari dasha period and sub-period' },
  western: { name: 'Western', how: 'Jupiter to Pluto touching your Sun, Moon, inner planets and angles' },
  ninestar: { name: 'Nine Star Ki', how: 'where your main star sits on the month’s board' },
  ziwei: { name: 'Zi Wei', how: 'the month palace of your chart and its good and careful days' },
  numerology: { name: 'Numerology', how: 'your Personal Month number' },
  thai: { name: 'Thai', how: 'moving planets setting off your birth chart (ดาวจร)' },
  saju: { name: 'Korean', how: '삼재 three-disaster years' },
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const SHORT = MONTHS.map((m) => m.slice(0, 3))
export const fmtYmd = (d: YMD) => `${d.day} ${SHORT[d.month - 1]} ${d.year}`
const ymdOf = (ms: number): YMD => {
  // Dates are given on Bangkok's calendar (UTC+7), where the app's places and the user live.
  const d = new Date(ms + 7 * 3_600_000)
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
}
const msOf = (d: YMD, hour = 12) => Date.UTC(d.year, d.month - 1, d.day, hour - 7)
const addMonths = (y: number, m: number, k: number) => ({ year: y + Math.floor((m - 1 + k) / 12), month: ((m - 1 + k) % 12) + 1 })
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

const VERDICT_TONE = { favourable: 'good', mixed: 'mixed', challenging: 'hard' } as const

// ---------- Bazi ----------

function baziLine(a: FlowAssessment): string {
  const stem = ROLE_PLAIN[a.stemTenGod].theme
  const branch = ROLE_PLAIN[a.branchTenGod].theme
  const themes = stem === branch ? stem : `${stem}, and underneath it ${branch}`
  const why = a.notes.slice(0, 2).map((n) => n.replace(/^Stem /, 'the stem ').replace(/^Branch /, 'the branch '))
  return `${cap(themes)}.${why.length ? ` For you, ${list(why)}.` : ''}`
}

function baziMonth(p: GdPerson, y: number, m: number): ArtMonth {
  // The Chinese month changes at a solar term between the 4th and 8th, so the 15th sits in the month that starts this calendar month.
  const gz = Solar.fromYmd(y, m, 15).getLunar().getMonthInGanZhiExact()
  const a = assessPillar(gz[0] as Stem, gz[1] as Branch, p.pillars, p.strength)
  return { art: 'bazi', tone: VERDICT_TONE[a.verdict], title: `${gz} month, from about the 6th`, text: baziLine(a) }
}

function baziEvents(p: GdPerson, from: number, to: number): YaEvent[] {
  const out: YaEvent[] = []
  for (let y = ymdOf(from).year; y <= ymdOf(to).year + 1; y++) {
    const lichun = Lunar.fromYmd(y, 1, 1).getJieQiTable()['立春']
    const d: YMD = { year: lichun.getYear(), month: lichun.getMonth(), day: lichun.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const gz = Lunar.fromYmd(y, 1, 1).getYearInGanZhiExact()
    const a = assessPillar(gz[0] as Stem, gz[1] as Branch, p.pillars, p.strength)
    out.push({ art: 'bazi', date: d, tone: VERDICT_TONE[a.verdict], title: `The ${gz} year begins (立春)`, text: `${baziLine(a)} The year counts as ${a.verdict} for you.` })
  }
  const luck = p.chart.luck
  for (const lp of luck.pillars) {
    const d: YMD = { year: luck.startDate.year + 10 * (lp.index - 1), month: luck.startDate.month, day: luck.startDate.day }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const a = assessPillar(lp.stem, lp.branch, p.pillars, p.strength)
    out.push({ art: 'bazi', date: d, tone: VERDICT_TONE[a.verdict], title: `A new ten-year luck pillar, ${lp.stem}${lp.branch}`, text: `The next ten years bring ${ROLE_PLAIN[lp.stemTenGod].theme}. ${baziLine(a)}` })
  }
  return out
}

// ---------- Vedic ----------

const STRENGTH_TONE = { strong: 'good', mixed: 'mixed', weak: 'hard' } as const
const STRENGTH_WORD = { strong: 'strong', mixed: 'middling', weak: 'weak' } as const

function vedicMonth(c: VedicChart, t: number): ArtMonth | null {
  const d = currentDasha(c, t)
  if (!d) return null
  const ms = grahaStrength(c, d.maha.lord)
  const as = grahaStrength(c, d.antar.lord)
  const tone: Tone = as === ms ? STRENGTH_TONE[as] : as === 'weak' || ms === 'weak' ? (as === 'strong' || ms === 'strong' ? 'mixed' : 'hard') : 'good'
  return {
    art: 'vedic',
    tone,
    title: d.maha.lord === d.antar.lord ? `${d.maha.lord} period` : `${d.maha.lord}–${d.antar.lord} period`,
    text:
      d.maha.lord === d.antar.lord
        ? `The opening sub-period of your ${d.maha.lord} major period, until ${fmtYmd(ymdOf(d.antar.end))}. ${d.maha.lord} is ${STRENGTH_WORD[ms]} in your chart.`
        : `The ${d.antar.lord} sub-period of your ${d.maha.lord} major period, until ${fmtYmd(ymdOf(d.antar.end))}. ${d.antar.lord} is ${STRENGTH_WORD[as]} in your chart and ${d.maha.lord} is ${STRENGTH_WORD[ms]}.`,
  }
}

function vedicEvents(c: VedicChart, from: number, to: number): YaEvent[] {
  const out: YaEvent[] = []
  for (const maha of c.dasha.mahas) {
    if (maha.start >= from && maha.start < to)
      out.push({ art: 'vedic', date: ymdOf(maha.start), tone: STRENGTH_TONE[grahaStrength(c, maha.lord)], title: `${maha.lord} major period begins (mahadasha)`, text: `${maha.lord} rules the next ${Math.round((maha.end - maha.start) / 31_556_952_000)} years of your life by the Vimshottari count.` })
    for (const a of maha.antars)
      if (a.start >= from && a.start < to && a.start !== maha.start)
        out.push({ art: 'vedic', date: ymdOf(a.start), tone: STRENGTH_TONE[grahaStrength(c, a.lord)], title: `${maha.lord}–${a.lord} sub-period begins`, text: `${a.lord} colours the next ${Math.max(1, Math.round((a.end - a.start) / 2_629_746_000))} months; it is ${STRENGTH_WORD[grahaStrength(c, a.lord)]} in your chart.` })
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
const pointName = (b: string) => (b === 'Ascendant' ? 'rising sign' : b === 'Midheaven' ? 'Midheaven (career point)' : b)

function westernMonth(p: GdPerson, t: number): ArtMonth | null {
  if (!p.western) return null
  const hits = transits(p.western, new Date(t))
    .filter((a) => SLOW.has(a.a) && PERSONAL.has(a.b))
    .sort((x, y) => x.orb - y.orb)
  const good = hits.filter((a) => aspectTone(a) === 'good').length
  const hard = hits.filter((a) => aspectTone(a) === 'hard').length
  const tone: Tone = !hits.length ? 'neutral' : good > hard ? 'good' : hard > good ? 'hard' : 'mixed'
  const names = hits.slice(0, 3).map((a) => `${a.a} ${a.name.toLowerCase()} your ${pointName(a.b)}`)
  return {
    art: 'western',
    tone,
    title: hits.length ? cap(names[0]) : 'No major slow transits',
    text: hits.length ? `${cap(list(names))}.${hits.length > 3 ? ` Also ${plural(hits.length - 3, 'lighter contact')}.` : ''}` : 'The slow planets make no close contact with your personal planets this month, so it runs on your own steam.',
  }
}

function westernEvents(p: GdPerson, from: number, to: number): YaEvent[] {
  const out: YaEvent[] = []
  const w = p.western
  if (!w) return out
  const y0 = ymdOf(from).year
  const y1 = ymdOf(to).year
  for (const body of ['Saturn', 'Jupiter'] as const)
    for (const d of returns(w, body, y0, y1)) {
      const t = d.getTime()
      if (t >= from && t < to)
        out.push({
          art: 'western',
          date: ymdOf(t),
          tone: body === 'Jupiter' ? 'good' : 'mixed',
          title: `${body} return`,
          text: body === 'Jupiter' ? 'Jupiter comes back to where it was at your birth, about every 12 years: a new round of growth and opportunity.' : 'Saturn comes back to where it was at your birth, about every 29 years: a time of reckoning, when you take on adult responsibility in a new way.',
        })
    }
  const bd = p.birth
  for (let y = y0; y <= y1; y++) {
    const t = msOf({ year: y, month: bd.month, day: bd.day })
    if (t >= from && t < to) out.push({ art: 'western', date: { year: y, month: bd.month, day: bd.day }, tone: 'neutral', title: 'Your birthday (solar return)', text: 'The Sun returns to its birth place and your astrological year starts again.' })
  }
  for (let y = y0; y <= y1; y++)
    for (const r of retroPeriods(y).filter((x) => x.body === 'Mercury')) {
      const t = r.from.getTime()
      if (t >= from && t < to) out.push({ art: 'western', date: ymdOf(t), tone: 'mixed', title: 'Mercury retrograde', text: `Until ${fmtYmd(ymdOf(r.to.getTime()))}. Double-check contracts, travel plans and messages; good for reviewing and finishing.` })
    }
  return out
}

// ---------- Nine Star Ki ----------

const PALACE_TONE = { favourable: 'good', mixed: 'mixed', challenging: 'hard' } as const

function nineStarMonth(p: GdPerson, t: number): ArtMonth | null {
  if (!p.nineStar) return null
  const s = solarYearMonth(t)
  const per = monthPeriod(p.nineStar, s.year, s.month)
  const mine = per.mine as Palace
  return { art: 'ninestar', tone: PALACE_TONE[PALACE_THEME[mine].tone], title: `Your star in the ${PALACE_EN[mine]}: ${PERIOD_PLAIN[mine].short}`, text: PERIOD_PLAIN[mine].text }
}

function nineStarEvents(p: GdPerson, from: number, to: number): YaEvent[] {
  if (!p.nineStar) return []
  const out: YaEvent[] = []
  for (let y = ymdOf(from).year; y <= ymdOf(to).year; y++) {
    const lichun = Lunar.fromYmd(y, 1, 1).getJieQiTable()['立春']
    const d: YMD = { year: lichun.getYear(), month: lichun.getMonth(), day: lichun.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const mine = yearPeriod(p.nineStar, y).mine as Palace
    out.push({ art: 'ninestar', date: d, tone: PALACE_TONE[PALACE_THEME[mine].tone], title: `New Nine Star year: your star moves to the ${PALACE_EN[mine]}`, text: `For the year, ${PERIOD_PLAIN[mine].short}. ${PERIOD_PLAIN[mine].text}` })
  }
  return out
}

// ---------- Zi Wei ----------

function ziweiMonth(c: ZiweiChart, y: number, m: number): ArtMonth {
  const days = flowMonth(c, y, m)
  const good = days.filter((d) => d.feel === 'good').length
  const caution = days.filter((d) => d.feel === 'caution').length
  const mid = days[Math.min(14, days.length - 1)]
  const name = c.palaces[mid.monthPos].name
  const tone: Tone = good >= caution * 1.5 && good > 0 ? 'good' : caution >= good * 1.5 && caution > 0 ? 'hard' : 'mixed'
  return { art: 'ziwei', tone, title: `Month palace: ${name} (${PALACE_TEXT[name].en})`, text: `The lunar month ${PALACE_TEXT[name].period}. ${plural(good, 'good day')} and ${plural(caution, 'day')} to take care.` }
}

function ziweiEvents(c: ZiweiChart, from: number, to: number): YaEvent[] {
  const out: YaEvent[] = []
  for (let ly = ymdOf(from).year - 1; ly <= ymdOf(to).year; ly++) {
    const s = Lunar.fromYmd(ly, 1, 1).getSolar()
    const d: YMD = { year: s.getYear(), month: s.getMonth(), day: s.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const per = periodFor(c, ly)
    const name = c.palaces[per.year].name
    out.push({ art: 'ziwei', date: d, tone: 'neutral', title: `Lunar New Year: the year falls in your ${name} (${PALACE_TEXT[name].en}) palace`, text: `The year ${PALACE_TEXT[name].period}.` })
  }
  return out
}

// ---------- Numerology ----------

function numerologyMonth(p: GdPerson, y: number, m: number): ArtMonth {
  const n = personalMonth(p.birth, y, m)
  return { art: 'numerology', tone: 'neutral', title: `Personal Month ${n.master ?? n.value}`, text: `A month to ${PERSONAL_MONTH[n.value]}.` }
}

function numerologyEvents(p: GdPerson, from: number, to: number): YaEvent[] {
  const out: YaEvent[] = []
  for (let y = ymdOf(from).year; y <= ymdOf(to).year; y++) {
    const d: YMD = { year: y, month: 1, day: 1 }
    const t = msOf(d, 0)
    if (t < from || t >= to) continue
    const n = personalYear(p.birth, y)
    out.push({ art: 'numerology', date: d, tone: 'neutral', title: `Personal Year ${n.master ?? n.value}: ${PERSONAL_YEAR[n.value].theme.toLowerCase()}`, text: PERSONAL_YEAR[n.value].text })
  }
  return out
}

// ---------- Saju and Thai: dated events only ----------

const SAMJAE_TEXT = {
  들삼재: 'the first of your three hard years (들삼재, coming in)',
  눌삼재: 'the middle of your three hard years (눌삼재, staying)',
  날삼재: 'the last of your three hard years (날삼재, going out)',
} as const

function sajuEvents(p: GdPerson, from: number, to: number): YaEvent[] {
  const out: YaEvent[] = []
  const y0 = ymdOf(from).year
  const c = sajuChart(p.chart)
  for (const s of seun(c, y0, ymdOf(to).year - y0 + 1)) {
    if (!s.samjae) continue
    const lichun = Lunar.fromYmd(s.year, 1, 1).getJieQiTable()['立春']
    const d: YMD = { year: lichun.getYear(), month: lichun.getMonth(), day: lichun.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    out.push({ art: 'saju', date: d, tone: 'hard', title: `삼재 year: ${s.samjae}`, text: `From 입춘 the ${s.stem}${s.branch} year is ${SAMJAE_TEXT[s.samjae]}. Korean custom keeps big starts modest and well prepared.` })
  }
  return out
}

type Highlight = ReturnType<typeof upcomingTransits>[number]

function thaiHighlights(p: GdPerson, from: number, to: number): Highlight[] {
  const c = thaiChart(p.chart, new Date(from))
  return upcomingTransits(c, Math.ceil((to - from) / 2_629_746_000) + 1).filter((h) => msOf(h.window.to) >= from && msOf(h.window.from) < to)
}

/** One Thai trigger in words: a slow planet's sign change (or the Sun's) setting off a birth point. */
function thaiSentence(h: Highlight): string {
  const point = (x: Highlight['hits'][number]) => (x.point === 'ascendant' ? 'rising sign' : BODY_EN[x.point as keyof typeof BODY_EN])
  const hits = (['kum', 'leng'] as const)
    .map((k) => ({ verb: k === 'kum' ? 'joins' : 'faces', pts: h.hits.filter((x) => (x.aspect === 'kum') === (k === 'kum')).map(point) }))
    .filter((g) => g.pts.length)
    .map((g) => `${g.verb} your ${list(g.pts)}`)
  const houses = [...new Set(h.hits.flatMap((x) => x.effectHouses.map((e) => e.house)))]
  const days = h.window.from.month === h.window.to.month ? `${h.window.from.day} to ${fmtYmd(h.window.to)}` : `${fmtYmd(h.window.from)} to ${fmtYmd(h.window.to)}`
  return `${BODY_EN[h.body]} in ${SIGN_EN[h.sign]} ${list(hits)} (${days}), touching ${list(houses.map((x) => THAI_HOUSE[x - 1].en.toLowerCase()))}.`
}

function thaiMonth(all: Highlight[], y: number, m: number): ArtMonth | null {
  const hs = all.filter((h) => h.window.from.year === y && h.window.from.month === m)
  if (!hs.length) return null
  return {
    art: 'thai',
    tone: 'neutral',
    title: `${plural(hs.length, 'trigger')} from the moving planets (ดาวจร)`,
    text: hs.map(thaiSentence).join(' '),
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

const safe = <T,>(f: () => T, fallback: T): T => {
  try {
    return f()
  } catch {
    return fallback
  }
}

export function yearAhead(p: GdPerson, start: { year: number; month: number }, count = 12): YearAhead {
  const from = msOf({ ...start, day: 1 }, 0)
  const endYm = addMonths(start.year, start.month, count)
  const to = msOf({ ...endYm, day: 1 }, 0)
  const vedic = safe(() => vedicFromChart(p.chart), null)
  const thai = safe(() => thaiHighlights(p, from, to), [])
  const zw = p.timeKnown ? p.ziwei : null
  const months: YaMonth[] = []
  for (let k = 0; k < count; k++) {
    const { year, month } = addMonths(start.year, start.month, k)
    const mid = msOf({ year, month, day: 15 })
    const arts = [
      safe(() => baziMonth(p, year, month), null),
      vedic ? safe(() => vedicMonth(vedic, mid), null) : null,
      safe(() => westernMonth(p, mid), null),
      safe(() => nineStarMonth(p, mid), null),
      zw ? safe(() => ziweiMonth(zw, year, month), null) : null,
      safe(() => numerologyMonth(p, year, month), null),
      thaiMonth(thai, year, month),
    ].filter((x): x is ArtMonth => !!x)
    months.push({ year, month, label: `${MONTHS[month - 1]} ${year}`, arts, ...monthTone(arts) })
  }
  const events = [
    ...safe(() => baziEvents(p, from, to), []),
    ...(vedic ? safe(() => vedicEvents(vedic, from, to), []) : []),
    ...safe(() => westernEvents(p, from, to), []),
    ...safe(() => nineStarEvents(p, from, to), []),
    ...(zw ? safe(() => ziweiEvents(zw, from, to), []) : []),
    ...safe(() => numerologyEvents(p, from, to), []),
    ...safe(() => sajuEvents(p, from, to), []),
  ].sort((a, b) => msOf(a.date) - msOf(b.date))
  const score = (m: YaMonth) => m.good - m.hard
  const ranked = [...months].sort((a, b) => score(b) - score(a) || a.year - b.year || a.month - b.month)
  return {
    months,
    events,
    best: ranked.filter((m) => m.tone === 'good').slice(0, 3),
    hardest: ranked.reverse().filter((m) => m.tone === 'hard').slice(0, 3),
  }
}

