// "Read together": the headline results of each art in a group side by side, and
// the points where they agree or differ. Everything comes from the arts' own
// calculation and reading modules; nothing here recomputes a chart.
import type { Point, Sign } from '../astro/ephemeris.ts'
import type { ChartResult } from '../chart/engine/chart.ts'
import { pick, type Lang } from '../i18n/lang.ts'
import { baziReading } from '../arts/bazi/reading.ts'
import { assessPillar } from '../arts/bazi/flow.ts'
import type { Element } from '../core/ganzhi/index.ts'
import { BAD_MANSIONS, GOOD_MANSIONS, kuaProfile, type Palace } from '../arts/flyingstars/flyingstars.ts'
import { homeChart, loadHomes } from '../arts/flyingstars/home.ts'
import { chartSummary, flyingStarsReading } from '../arts/flyingstars/reading.ts'
import type { GroupId } from './groups.ts'
import { STARS, nineStarChart, solarYearMonth, yearPeriod } from '../arts/ninestar/ninestar.ts'
import { nineStarReading } from '../arts/ninestar/reading.ts'
import type { NameEntry } from '../arts/numerology/names.ts'
import { cycleLabel, label as numLabel } from '../arts/numerology/numerology.ts'
import { numerologyChart, numerologyReading } from '../arts/numerology/reading.ts'
import { gzKo } from '../arts/saju/korean.ts'
import { nextSamjae, sajuReading, sajuYearOf } from '../arts/saju/reading.ts'
import { sajuChart } from '../arts/saju/chart.ts'
import { systemText } from './systems.ts'
import { thaiChart } from '../arts/thai/thai.ts'
import { thaiReading } from '../arts/thai/reading.ts'
import { cheiroPlanet, TOGETHER_WORDS, type DirEl, type TogetherWords, type WesternLink } from './togetherWords.ts'
import type { ZwMains } from '../arts/ziwei/togetherWords.ts'
import { vedicExtras, vedicFromChart, vedicReading } from '../arts/vedic/reading.ts'
import { westernChart, type ElementW } from '../arts/western/western.ts'
import { westernReading } from '../arts/western/reading.ts'
import { MAIN_STAR_TEXT } from '../arts/ziwei/texts.ts'
import { ziweiReading } from '../arts/ziwei/reading.ts'
import { lunarOf, mainStarsAt, ziweiChart, type ZiweiChart } from '../arts/ziwei/chart.ts'
import { mod, type MainStar } from '../arts/ziwei/stars.ts'
import { periodFor } from '../arts/ziwei/flow.ts'
import type { ArtId } from '../arts/types.ts'

export interface Fact {
  label: string
  value: string
}

export interface ArtSummary {
  id: ArtId
  name: string
  native: string
  headline: string
  facts: Fact[]
}

export type NoteKind = 'agree' | 'differ' | 'note'

export interface TogetherNote {
  kind: NoteKind
  title: string
  text: string
}

export interface Together {
  arts: ArtSummary[]
  notes: TogetherNote[]
}

export interface TogetherOptions {
  today?: Date
  personId?: string
  /** Numerology names for this person, as the numerology page keeps them. */
  names?: NameEntry
}

const capital = (s: string) => (s.charAt(0).toUpperCase() + s.slice(1)) as Element

// ---------- Elements and directions (shared by the Chinese arts) ----------

/** The classical directions of each element (Later Heaven trigrams; Earth also holds the centre). */
export const ELEMENT_PALACES: Record<Element, Palace[]> = {
  Wood: ['E', 'SE'],
  Fire: ['S'],
  Earth: ['SW', 'NE'],
  Metal: ['W', 'NW'],
  Water: ['N'],
}

/** Everything an art's summary might need, built once and only when asked for. */
class Context {
  private cache = new Map<string, unknown>()
  readonly base: ChartResult
  readonly today: Date
  readonly opts: TogetherOptions
  readonly lang: Lang
  readonly w: TogetherWords
  constructor(base: ChartResult, today: Date, opts: TogetherOptions, lang: Lang) {
    this.base = base
    this.today = today
    this.opts = opts
    this.lang = lang
    this.w = pick(TOGETHER_WORDS, lang)
  }
  private once<T>(key: string, make: () => T): T {
    if (!this.cache.has(key)) this.cache.set(key, make())
    return this.cache.get(key) as T
  }
  bazi = () => this.once('bazi', () => baziReading(this.base, undefined, this.lang))
  strength = () => this.base.analysis.strength
  luckNow = () =>
    this.once('luck', () => {
      const y = this.today.getFullYear()
      const l = this.base.luck?.pillars.find((p) => y >= p.startYear && y <= p.endYear)
      if (!l) return null
      const simple = this.base.pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch }))
      return { l, a: assessPillar(l.stem, l.branch, simple, this.strength()) }
    })
  ziwei = () => this.once('ziwei', () => ziweiChart(this.base))
  ziweiNow = () =>
    this.once('ziweiNow', () => {
      const c = this.ziwei()
      if (!c) return null
      const t = this.today
      return periodFor(c, lunarOf(t.getFullYear(), t.getMonth() + 1, t.getDate()).year)
    })
  kua = () => this.once('kua', () => kuaProfile(solarYearMonth(this.base.utcMillis).year, this.base.input.gender === 'female' ? 'female' : 'male'))
  homes = () => this.once('homes', () => (this.opts.personId ? loadHomes(this.opts.personId) : []))
  nineStar = () => this.once('ns', () => nineStarChart(this.base))
  saju = () => this.once('saju', () => sajuChart(this.base))
  thai = () => this.once('thai', () => thaiChart(this.base, this.today))
  vedic = () => this.once('vedic', () => vedicFromChart(this.base))
  vedicEx = () => this.once('vedicEx', () => vedicExtras(this.vedic(), this.today))
  western = () =>
    this.once('western', () =>
      westernChart(this.base.utcMillis, { timeKnown: !!this.base.input.time, latitude: this.base.input.latitude, longitude: this.base.input.longitude }),
    )
  numerology = () => this.once('num', () => numerologyChart(this.base, this.opts.names ?? {}, this.today))
}

// ---------- One art at a time ----------

const zwMains = (c: ZiweiChart, pos: number): ZwMains => {
  const own = mainStarsAt(c, pos).map((s) => s.name as MainStar)
  if (own.length) return { stars: own, borrowed: false }
  return { stars: mainStarsAt(c, mod(pos + 6)).map((s) => s.name as MainStar), borrowed: true }
}

function summaryOf(id: ArtId, x: Context): Omit<ArtSummary, 'id' | 'name' | 'native'> {
  const base = x.base
  const w = x.w
  switch (id) {
    case 'bazi': {
      const s = x.strength()
      const dm = base.dayMaster
      const luck = x.luckNow()
      const b = w.bazi
      const facts: Fact[] = [
        { label: b.dm, value: b.dmValue(dm.stem, dm.polarity, dm.element) },
        { label: b.strength, value: b.strengthValue(s.label, s.supportPercent) },
        { label: b.useful, value: b.elements(s.favourable) },
        { label: b.unhelpful, value: b.elements(s.unfavourable) },
      ]
      if (luck) facts.push({ label: b.luck, value: b.luckValue({ gz: `${luck.l.stem}${luck.l.branch}`, start: luck.l.startYear, end: luck.l.endYear, verdict: luck.a.verdict }) })
      return { headline: x.bazi().headline, facts }
    }
    case 'ziwei': {
      const c = x.ziwei()
      const z = w.ziwei
      if (!c) return { headline: z.noTime, facts: [] }
      const ming = c.palaces[c.ming]
      const now = x.ziweiNow()
      const facts: Fact[] = [
        { label: z.life, value: z.lifeValue(`${ming.stem}${ming.branch}`, zwMains(c, c.ming)) },
        { label: z.body, value: z.palace(c.palaces[c.body].name) },
        { label: z.bureau, value: z.bureauValue(c.bureau) },
      ]
      if (now?.decade) {
        const p = c.palaces[now.decade.pos]
        facts.push({ label: z.decade, value: z.decadeValue({ palace: p.name, start: now.decade.start, end: now.decade.end, m: zwMains(c, p.pos) }) })
      }
      if (now) facts.push({ label: z.year, value: z.yearValue(`${now.yearStem}${now.yearBranch}`, c.palaces[now.year].name) })
      return { headline: ziweiReading(c, x.today, x.lang).headline, facts }
    }
    case 'flyingstars': {
      const k = x.kua()
      const homes = x.homes()
      const f = w.flyingstars
      const facts: Fact[] = []
      facts.push({ label: f.gua, value: f.guaValue(k.kua, k.group) })
      facts.push({ label: f.good, value: f.mansions(GOOD_MANSIONS.map((m) => ({ dir: k.dirs[m], m }))) })
      facts.push({ label: f.avoid, value: f.mansions(BAD_MANSIONS.map((m) => ({ dir: k.dirs[m], m }))) })
      for (const h of homes.slice(0, 2)) facts.push({ label: h.name, value: chartSummary(homeChart(h), x.lang) })
      if (!homes.length) facts.push({ label: f.home, value: f.noHome })
      return { headline: flyingStarsReading({ kua: k, homes, today: x.today }, x.lang).headline, facts }
    }
    case 'ninestar': {
      const c = x.nineStar()
      const n = w.ninestar
      const yp = yearPeriod(c, solarYearMonth(x.today.getTime()).year)
      const best = yp.dirs.filter((d) => d.status === 'best' || d.status === 'good').map((d) => d.palace as Palace)
      return {
        headline: nineStarReading(c, x.today, x.lang).headline,
        facts: [
          { label: n.main, value: n.star(c.honmei) },
          { label: n.month, value: n.star(c.getsumei) },
          { label: n.tilt, value: n.tiltValue(c.keisha ? (c.keisha as Palace) : null) },
          { label: n.dirs(yp.solarYear), value: n.dirsValue(best) },
        ],
      }
    }
    case 'saju': {
      const c = x.saju()
      const k = w.saju
      const day = c.pillars.find((p) => p.key === 'day')!
      const year = sajuYearOf(x.today)
      const cur = c.daeun?.pillars.find((p) => year >= p.startYear && year <= p.endYear)
      const sam = nextSamjae(c, year)
      const facts: Fact[] = [
        { label: k.day, value: gzKo(day.stem, day.branch) },
        { label: k.strength, value: `${c.strength.ko} (${c.strength.hanja})` },
        { label: k.useful, value: k.usefulValue({ yongsin: c.yongsin.yongsin, method: c.yongsin.method, huisin: c.yongsin.huisin, gisin: c.yongsin.gisin }) },
      ]
      if (cur) facts.push({ label: k.luck, value: k.luckValue({ gz: gzKo(cur.stem, cur.branch), start: cur.startYear, end: cur.endYear, verdict: cur.verdict }) })
      if (sam.length) facts.push({ label: k.samjae, value: k.samjaeValue(sam[0].year, sam[sam.length - 1].year) })
      return { headline: sajuReading(c, x.today, x.lang).headline, facts }
    }
    case 'thai': {
      const c = x.thai()
      const t = w.thai
      const moon = c.planets.find((p) => p.key === 'moon')
      const facts: Fact[] = [{ label: t.born, value: t.bornValue(c.weekday.planet) }]
      if (c.lagna) facts.push({ label: t.rising, value: t.sign(c.lagna.sign) })
      if (moon) facts.push({ label: t.moon, value: t.sign(moon.sign) })
      facts.push({ label: t.maha, value: t.mahaValue(c.maha.lord.planet, c.maha.lord.start, c.maha.lord.end) })
      facts.push({ label: t.animal, value: t.animalValue(c.animalEn, c.animal) })
      return { headline: thaiReading(c, x.lang).headline, facts }
    }
    case 'vedic': {
      const c = x.vedic()
      const v = w.vedic
      const ex = x.vedicEx()
      const moon = c.grahas.find((g) => g.key === 'Moon')!
      const at = x.today.getTime()
      const facts: Fact[] = [
        { label: v.lagna(c.lagnaKnown), value: v.sign(c.lagna.sign) },
        { label: v.nak, value: v.nakValue(moon.nak, moon.sign) },
      ]
      if (ex.now) facts.push({ label: v.dasha, value: v.dashaValue(ex.now.maha.lord, ex.now.antar.lord, ex.now.antar.end) })
      const ss = ex.phases.find((p) => p.kind === 'sade-sati' && p.end > at)
      if (ss) facts.push({ label: v.sadeSati, value: ss.start <= at ? v.sadeSatiNow(ss.end) : v.sadeSatiNext(ss.start, ss.end) })
      return { headline: vedicReading(c, { gender: base.input.gender, today: x.today, extras: ex }, x.lang).headline, facts }
    }
    case 'western': {
      const c = x.western()
      const ww = w.western
      const p = (k: string) => c.planets.find((q) => q.key === k)!
      const facts: Fact[] = [
        { label: ww.sun, value: ww.sign(p('Sun').sign) },
        { label: ww.moon, value: ww.sign(p('Moon').sign) },
      ]
      if (c.asc) facts.push({ label: ww.rising, value: ww.sign(c.asc.sign) })
      if (c.chartRuler) facts.push({ label: ww.ruler, value: ww.point(c.chartRuler) })
      const els = (Object.entries(c.elements) as [ElementW, number][]).sort((a, b) => b[1] - a[1])
      facts.push({ label: ww.strongest, value: ww.element(els[0][0]) })
      return { headline: westernReading(c, undefined, x.lang).headline, facts }
    }
    case 'numerology': {
      const c = x.numerology()
      const n = w.numerology
      const facts: Fact[] = [{ label: n.lifePath, value: numLabel(c.date.lifePath) }]
      if (c.full) facts.push({ label: n.expression, value: numLabel(c.full.expression) })
      facts.push({ label: n.birthday, value: numLabel(c.date.birthday) })
      if (c.years[0]) facts.push({ label: n.year(c.years[0].year), value: cycleLabel(c.years[0].py) })
      facts.push({ label: n.cheiro, value: n.cheiroValue(c.chaldean.birth.birthNumber) })
      return { headline: numerologyReading(c, x.lang).headline, facts }
    }
  }
}

// ---------- Where the arts in a group meet ----------

function chineseNotes(x: Context): TogetherNote[] {
  const out: TogetherNote[] = []
  const w = x.w.notes
  const s = x.strength()
  const k = x.kua()
  if (k) {
    const good = new Set(GOOD_MANSIONS.map((m) => k.dirs[m]))
    const bad = new Set(BAD_MANSIONS.map((m) => k.dirs[m]))
    const useDirs: DirEl[] = s.favourable.flatMap((e) => ELEMENT_PALACES[e].map((p) => ({ e, p })))
    const meet = useDirs.filter((d) => good.has(d.p))
    const clash = useDirs.filter((d) => bad.has(d.p))
    if (meet.length && !clash.length) {
      out.push({ kind: 'agree', title: w.dirAgreeTitle, text: w.dirAgree({ fav: s.favourable, meet, kua: k.kua }) })
    } else if (meet.length) {
      out.push({ kind: 'note', title: w.dirPartlyTitle, text: w.dirPartly({ meet, clash, kua: k.kua }) })
    } else if (clash.length) {
      out.push({ kind: 'differ', title: w.dirDifferTitle, text: w.dirDiffer({ fav: s.favourable, clash, kua: k.kua, good: GOOD_MANSIONS.map((m) => k.dirs[m]) }) })
    }
    const fav = new Set(s.favourable)
    const guaEl = capital(STARS[k.kua].element)
    const state = fav.has(guaEl) ? 'useful' : s.unfavourable.includes(guaEl) ? 'unhelpful' : 'neutral'
    out.push({
      kind: state === 'useful' ? 'agree' : state === 'unhelpful' ? 'differ' : 'note',
      title: w.trigramTitle,
      text: w.trigram({ kua: k.kua, el: guaEl, state }),
    })
  }
  const c = x.ziwei()
  if (c) {
    const m = zwMains(c, c.ming)
    // The element rule reads the English table, whatever the language.
    const els = m.stars.map((st) => ({ st, el: MAIN_STAR_TEXT[st].element.split(' and ') as Element[] }))
    const good = els.filter((e) => e.el.some((y) => s.favourable.includes(y)))
    const bad = els.filter((e) => e.el.some((y) => s.unfavourable.includes(y)))
    if (els.length) {
      out.push({
        kind: good.length && !bad.length ? 'agree' : bad.length && !good.length ? 'differ' : 'note',
        title: w.lifeStarsTitle,
        text: w.lifeStars({ borrowed: m.borrowed, all: m.stars, good: good.map((e) => e.st), bad: bad.map((e) => e.st) }),
      })
    }
    const luck = x.luckNow()
    const now = x.ziweiNow()
    if (luck && now?.decade) {
      const p = c.palaces[now.decade.pos]
      const huaJi = now.yearHua.find((h) => h.hua === '忌')
      out.push({
        kind: 'note',
        title: w.stageTitle,
        text: w.stage({
          gz: `${luck.l.stem}${luck.l.branch}`,
          start: luck.l.startYear,
          end: luck.l.endYear,
          verdict: luck.a.verdict,
          palace: p.name,
          m: zwMains(c, p.pos),
          ji: huaJi && huaJi.pos >= 0 ? c.palaces[huaJi.pos].name : null,
        }),
      })
    }
  }
  return out
}

function japaneseNotes(x: Context): TogetherNote[] {
  const out: TogetherNote[] = []
  const w = x.w.notes
  const c = x.nineStar()
  const h = STARS[c.honmei]
  const dm = x.base.dayMaster.element
  const nsEl = capital(h.element)
  out.push({
    kind: nsEl === dm ? 'agree' : 'note',
    title: w.elementTitle,
    text: w.element({ ja: h.ja, nsEl, stem: x.base.dayMaster.stem, dm }),
  })
  const k = x.kua()
  if (k) {
    const yp = yearPeriod(c, solarYearMonth(x.today.getTime()).year)
    const nsGood = yp.dirs.filter((d) => d.status === 'best' || d.status === 'good').map((d) => d.palace as Palace)
    const guaGood = GOOD_MANSIONS.map((m) => k.dirs[m])
    const both = nsGood.filter((p) => guaGood.includes(p))
    out.push({ kind: both.length ? 'agree' : 'note', title: w.nsDirsTitle(yp.solarYear), text: w.nsDirs({ both, kua: k.kua }) })
  }
  return out
}

function koreanNotes(x: Context): TogetherNote[] {
  const w = x.w.notes
  const c = x.saju()
  const s = x.strength()
  const y = c.yongsin.yongsin
  const agree = s.favourable.includes(y)
  const out: TogetherNote[] = [
    { kind: agree ? 'agree' : 'differ', title: w.sajuTitle, text: w.saju({ yongsin: y, method: c.yongsin.method, fav: s.favourable, agree }) },
  ]
  const year = sajuYearOf(x.today)
  const cur = c.daeun?.pillars.find((p) => year >= p.startYear && year <= p.endYear)
  const luck = x.luckNow()
  if (cur && luck) {
    out.push({
      kind: cur.verdict === luck.a.verdict ? 'agree' : 'note',
      title: w.sajuLuckTitle,
      text: w.sajuLuck({ gzKo: gzKo(cur.stem, cur.branch), verdictKo: cur.verdict, gz: `${luck.l.stem}${luck.l.branch}`, verdict: luck.a.verdict }),
    })
  }
  return out
}

/** Thai and Indian astrology are cousins: compare their rising and Moon signs. */
function siderealNotes(x: Context, from: 'thai' | 'vedic'): TogetherNote[] {
  const w = x.w.notes
  const t = x.thai()
  const v = x.vedic()
  const out: TogetherNote[] = []
  if (t.lagna && v.lagnaKnown) {
    out.push({ kind: t.lagna.sign === v.lagna.sign ? 'agree' : 'differ', title: w.risingTitle, text: w.rising({ thai: t.lagna.sign, vedic: v.lagna.sign, from }) })
  }
  const tm = t.planets.find((p) => p.key === 'moon')
  const vm = v.grahas.find((g) => g.key === 'Moon')
  if (tm && vm) {
    out.push({ kind: tm.sign === vm.sign ? 'agree' : 'differ', title: w.moonTitle, text: w.moon({ thai: tm.sign, vedic: vm.sign }) })
  }
  return out
}

const RULERS: Record<Sign, Point> = { Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon', Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars', Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter' }

function westernNotes(x: Context): TogetherNote[] {
  const w = x.w.notes
  const wc = x.western()
  const n = x.numerology()
  const out: TogetherNote[] = []
  const sun = wc.planets.find((p) => p.key === 'Sun')!
  const sunRuler = RULERS[sun.sign]
  const toSingle = (v: number) => (v > 9 ? ((v - 1) % 9) + 1 : v)
  const lp = toSingle(n.date.lifePath.value)
  const pairs: ['lifePath' | 'cheiro', number][] = [['lifePath', lp]]
  if (n.chaldean.birth.birthNumber !== lp) pairs.push(['cheiro', n.chaldean.birth.birthNumber])
  for (const [what, single] of pairs) {
    const planet = cheiroPlanet(single)
    const row = wc.planets.find((p) => p.key === planet)
    if (!row) continue
    const links: WesternLink[] = []
    if (planet === sunRuler) links.push({ kind: 'sun', sign: sun.sign })
    if (wc.chartRuler === planet) links.push({ kind: 'ruler' })
    if (row.dignity === 'domicile' || row.dignity === 'exaltation') links.push({ kind: 'strong', sign: row.sign, own: row.dignity === 'domicile' })
    out.push({
      kind: links.length ? 'agree' : 'note',
      title: w.westernTitle({ what, single, planet }),
      text: w.western({ single, planet, sign: row.sign, house: row.house, dignity: row.dignity, links }),
    })
  }
  return out
}

function notesFor(g: GroupId, x: Context): TogetherNote[] {
  if (g === 'chinese') return chineseNotes(x)
  if (g === 'japanese') return japaneseNotes(x)
  if (g === 'korean') return koreanNotes(x)
  if (g === 'thai') return siderealNotes(x, 'thai')
  if (g === 'indian') return siderealNotes(x, 'vedic')
  return westernNotes(x)
}

/** Summaries of every art in a group and the points where they meet, in the reader's language. A failing art is skipped, not fatal. */
export function readTogether(group: GroupId, arts: ArtId[], base: ChartResult, opts: TogetherOptions = {}, lang: Lang = 'en'): Together {
  const x = new Context(base, opts.today ?? new Date(), opts, lang)
  const out: ArtSummary[] = []
  for (const id of arts) {
    const info = systemText(id, lang)
    const native = info.native.split(' · ')[0]
    try {
      out.push({ id, name: info.name, native, ...summaryOf(id, x) })
    } catch (e) {
      out.push({ id, name: info.name, native, headline: x.w.couldNot((e as Error).message), facts: [] })
    }
  }
  let notes: TogetherNote[] = []
  try {
    notes = notesFor(group, x)
  } catch {
    notes = []
  }
  return { arts: out, notes }
}
