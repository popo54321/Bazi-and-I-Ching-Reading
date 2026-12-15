// "Read together": the headline results of each art in a group side by side, and
// the points where they agree or differ. Everything comes from the arts' own
// calculation and reading modules; nothing here recomputes a chart.
import type { ChartResult } from '../chart/engine/chart'
import { baziReading } from '../reading/baziReading'
import { assessPillar } from '../shared/flow'
import type { Element } from '../shared/ganzhi'
import { flyingStarsReading } from './flyingstars/reading'
import { BAD_MANSIONS, GOOD_MANSIONS, kuaProfile, type KuaProfile, type MansionStar, type Palace } from './flyingstars/flyingstars'
import { homeChart, loadHomes } from './flyingstars/home'
import { chartSummary } from './flyingstars/reading'
import { KUA_TEXT, MANSION_TEXT, PALACE_EN } from './flyingstars/texts'
import type { GroupId } from './groups'
import { PALACE_JA, STARS, nineStarChart, solarYearMonth, yearPeriod } from './ninestar/ninestar'
import { nineStarReading, starName } from './ninestar/reading'
import type { NameEntry } from './numerology/names'
import { cycleLabel, label as numLabel } from './numerology/numerology'
import { numerologyChart, numerologyReading } from './numerology/reading'
import { CHEIRO_SINGLE } from './numerology/texts'
import { elKo, gzKo } from './saju/korean'
import { nextSamjae, sajuReading, sajuYearOf } from './saju/reading'
import { sajuChart } from './saju/saju'
import { VERDICT_KO } from './saju/texts'
import { SYSTEMS, type SystemId } from './systems'
import { DAY_PLANET_EN, SIGN_EN as THAI_SIGN_EN, thaiChart } from './thai/thai'
import { fmtDate as thaiDate, thaiReading } from './thai/reading'
import { WEEKDAY_TEXT } from './thai/texts'
import { NAKSHATRAS, RASHI, SIGN_EN as VEDIC_SIGN_EN } from './vedic/vedic'
import { vedicExtras, vedicFromChart, vedicReading } from './vedic/reading'
import { westernChart } from './western/western'
import { westernReading } from './western/reading'
import { MAIN_STAR_TEXT, PALACE_TEXT } from './ziwei/texts'
import { ziweiReading } from './ziwei/reading'
import { lunarOf, mainStarsAt, mod, periodFor, ziweiChart, type MainStar, type ZiweiChart } from './ziwei/ziwei'

export interface Fact {
  label: string
  value: string
}

export interface ArtSummary {
  id: SystemId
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
  /** Male or female count for the Gua number when the birth details give neither. */
  guaGender?: 'male' | 'female' | null
}

const list = (xs: string[]): string => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const capital = (s: string) => (s.charAt(0).toUpperCase() + s.slice(1)) as Element
const fmtDate = (ms: number) => new Date(ms).toISOString().slice(0, 10)

// ---------- Elements and directions (shared by the Chinese arts) ----------

/** The classical directions of each element (Later Heaven trigrams; Earth also holds the centre). */
export const ELEMENT_PALACES: Record<Element, Palace[]> = {
  Wood: ['E', 'SE'],
  Fire: ['S'],
  Earth: ['SW', 'NE'],
  Metal: ['W', 'NW'],
  Water: ['N'],
}
const dirName = (p: Palace) => PALACE_EN[p]

/** Everything an art's summary might need, built once and only when asked for. */
class Context {
  private cache = new Map<string, unknown>()
  readonly base: ChartResult
  readonly today: Date
  readonly opts: TogetherOptions
  constructor(base: ChartResult, today: Date, opts: TogetherOptions) {
    this.base = base
    this.today = today
    this.opts = opts
  }
  private once<T>(key: string, make: () => T): T {
    if (!this.cache.has(key)) this.cache.set(key, make())
    return this.cache.get(key) as T
  }
  bazi = () => this.once('bazi', () => baziReading(this.base))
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
  guaGender = (): 'male' | 'female' | null => {
    const g = this.base.input.gender
    return g === 'male' || g === 'female' ? g : (this.opts.guaGender ?? null)
  }
  kua = () =>
    this.once('kua', () => {
      const g = this.guaGender()
      return g ? kuaProfile(solarYearMonth(this.base.utcMillis).year, g) : null
    })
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

const zwMains = (c: ZiweiChart, pos: number): { stars: MainStar[]; borrowed: boolean } => {
  const own = mainStarsAt(c, pos).map((s) => s.name as MainStar)
  if (own.length) return { stars: own, borrowed: false }
  return { stars: mainStarsAt(c, mod(pos + 6)).map((s) => s.name as MainStar), borrowed: true }
}
const zwStarsText = (m: { stars: MainStar[]; borrowed: boolean }) =>
  m.stars.length ? `${m.stars.join(' ')}${m.borrowed ? ' (borrowed from the opposite palace)' : ''}` : 'no main star'

function summaryOf(id: SystemId, x: Context): Omit<ArtSummary, 'id' | 'name' | 'native'> {
  const base = x.base
  switch (id) {
    case 'bazi': {
      const s = x.strength()
      const dm = base.dayMaster
      const luck = x.luckNow()
      const facts: Fact[] = [
        { label: 'Day Master 日主', value: `${dm.stem}, ${dm.polarity.toLowerCase()} ${dm.element}` },
        { label: 'Strength 旺衰', value: `${s.label} (${Math.round(s.supportPercent)}% support)` },
        { label: 'Useful elements 喜用', value: list(s.favourable) },
        { label: 'Unhelpful elements 忌', value: list(s.unfavourable) },
      ]
      if (luck) facts.push({ label: 'Luck pillar now 大運', value: `${luck.l.stem}${luck.l.branch}, ${luck.l.startYear} to ${luck.l.endYear}: ${luck.a.verdict}` })
      return { headline: x.bazi().headline, facts }
    }
    case 'ziwei': {
      const c = x.ziwei()
      if (!c) return { headline: 'Zi Wei Dou Shu needs the birth time.', facts: [] }
      const ming = c.palaces[c.ming]
      const now = x.ziweiNow()
      const facts: Fact[] = [
        { label: '命宮 Life palace', value: `${ming.stem}${ming.branch}: ${zwStarsText(zwMains(c, c.ming))}` },
        { label: '身宮 Body palace', value: `${c.palaces[c.body].name} ${PALACE_TEXT[c.palaces[c.body].name].en}` },
        { label: '五行局 Bureau', value: `${c.bureau.name} (${c.bureau.en})` },
      ]
      if (now?.decade) {
        const p = c.palaces[now.decade.pos]
        facts.push({
          label: '大限 Decade now',
          value: `${p.name} ${PALACE_TEXT[p.name].en} palace${now.decade.start ? `, ages ${now.decade.start} to ${now.decade.end}` : ' (childhood rule)'}: ${zwStarsText(zwMains(c, p.pos))}`,
        })
      }
      if (now) facts.push({ label: '流年 This year', value: `${now.yearStem}${now.yearBranch} year in the ${c.palaces[now.year].name} ${PALACE_TEXT[c.palaces[now.year].name].en} palace` })
      return { headline: ziweiReading(c, x.today).headline, facts }
    }
    case 'flyingstars': {
      const k = x.kua()
      const homes = x.homes()
      const facts: Fact[] = []
      if (k) {
        facts.push({ label: '命卦 Gua number', value: `${k.kua}, ${KUA_TEXT[k.kua].trigram}, ${k.group} group` })
        facts.push({ label: 'Good directions', value: mansionList(k, GOOD_MANSIONS) })
        facts.push({ label: 'Directions to avoid', value: mansionList(k, BAD_MANSIONS) })
      } else facts.push({ label: '命卦 Gua number', value: 'Pick the male or female count in the Feng shui section to see it.' })
      for (const h of homes.slice(0, 2)) facts.push({ label: h.name, value: chartSummary(homeChart(h)) })
      if (!homes.length) facts.push({ label: 'Home', value: 'No home added yet. Add one in the Feng shui section for its Flying Star chart.' })
      return { headline: flyingStarsReading({ kua: k, homes, today: x.today }).headline, facts }
    }
    case 'ninestar': {
      const c = x.nineStar()
      const yp = yearPeriod(c, solarYearMonth(x.today.getTime()).year)
      const best = yp.dirs.filter((d) => d.status === 'best' || d.status === 'good').map((d) => PALACE_EN_NS(d.palace))
      return {
        headline: nineStarReading(c, x.today).headline,
        facts: [
          { label: '本命星 Main star', value: starName(c.honmei) },
          { label: '月命星 Month star', value: starName(c.getsumei) },
          { label: '傾斜 Tilt palace', value: c.keisha ? `${PALACE_JA[c.keisha]} (${PALACE_EN_NS(c.keisha)})` : 'none (both stars are 五黄)' },
          { label: `Good directions for moves and travel in ${yp.solarYear}`, value: best.length ? list(best) : 'none this year; stay close to home for big moves' },
        ],
      }
    }
    case 'saju': {
      const c = x.saju()
      const day = c.pillars.find((p) => p.key === 'day')!
      const year = sajuYearOf(x.today)
      const cur = c.daeun?.pillars.find((p) => year >= p.startYear && year <= p.endYear)
      const sam = nextSamjae(c, year)
      const facts: Fact[] = [
        { label: '일주 Day pillar', value: gzKo(day.stem, day.branch) },
        { label: '신강/신약 Strength', value: `${c.strength.ko} (${c.strength.hanja})` },
        { label: '용신 Useful element', value: `${elKo(c.yongsin.yongsin)} by ${c.yongsin.method}; 희신 ${elKo(c.yongsin.huisin)}, 기신 ${elKo(c.yongsin.gisin)}` },
      ]
      if (cur) facts.push({ label: '대운 Luck now', value: `${gzKo(cur.stem, cur.branch)}, ${cur.startYear} to ${cur.endYear}: ${VERDICT_KO[cur.verdict]}` })
      if (sam.length) facts.push({ label: '삼재 Three troubles', value: `${sam[0].year} to ${sam[sam.length - 1].year}` })
      return { headline: sajuReading(c, x.today).headline, facts }
    }
    case 'thai': {
      const c = x.thai()
      const wd = WEEKDAY_TEXT[c.weekday.planet]
      const moon = c.planets.find((p) => p.key === 'moon')
      const facts: Fact[] = [{ label: 'Born on', value: `${wd.day} (${DAY_PLANET_EN[c.weekday.planet]}), lucky colour ${wd.colour}` }]
      if (c.lagna) facts.push({ label: 'ลัคนา Rising sign', value: `${THAI_SIGN_EN[c.lagna.sign]}` })
      if (moon) facts.push({ label: 'Moon', value: THAI_SIGN_EN[moon.sign] })
      facts.push({ label: 'มหาทักษา Life period', value: `${DAY_PLANET_EN[c.maha.lord.planet]} period, ${thaiDate(c.maha.lord.start)} to ${thaiDate(c.maha.lord.end)}` })
      facts.push({ label: 'Year animal', value: `${c.animalEn} (ปี${c.animal})` })
      return { headline: thaiReading(c).headline, facts }
    }
    case 'vedic': {
      const c = x.vedic()
      const ex = x.vedicEx()
      const moon = c.grahas.find((g) => g.key === 'Moon')!
      const at = x.today.getTime()
      const facts: Fact[] = [
        { label: c.lagnaKnown ? 'Lagna (rising sign)' : 'Chandra lagna (Moon as first house)', value: `${RASHI[c.lagna.sign]} (${VEDIC_SIGN_EN[c.lagna.sign]})` },
        { label: 'Moon nakshatra', value: `${NAKSHATRAS[moon.nak]}, in ${RASHI[moon.sign]}` },
      ]
      if (ex.now) facts.push({ label: 'Dasha now', value: `${ex.now.maha.lord}–${ex.now.antar.lord}, until ${fmtDate(ex.now.antar.end)}` })
      const ss = ex.phases.find((p) => p.kind === 'sade-sati' && p.end > at)
      if (ss) facts.push({ label: 'Sade Sati', value: ss.start <= at ? `running until ${fmtDate(ss.end)}` : `next from ${fmtDate(ss.start).slice(0, 7)} to ${fmtDate(ss.end).slice(0, 7)}` })
      return { headline: vedicReading(c, { gender: base.input.gender, today: x.today, extras: ex }).headline, facts }
    }
    case 'western': {
      const c = x.western()
      const p = (k: string) => c.planets.find((q) => q.key === k)!
      const facts: Fact[] = [
        { label: 'Sun', value: p('Sun').sign },
        { label: 'Moon', value: p('Moon').sign },
      ]
      if (c.asc) facts.push({ label: 'Rising sign', value: c.asc.sign })
      if (c.chartRuler) facts.push({ label: 'Chart ruler', value: c.chartRuler })
      const els = Object.entries(c.elements).sort((a, b) => b[1] - a[1])
      facts.push({ label: 'Strongest element', value: els[0][0] })
      return { headline: westernReading(c).headline, facts }
    }
    case 'numerology': {
      const c = x.numerology()
      const facts: Fact[] = [{ label: 'Life Path', value: numLabel(c.date.lifePath) }]
      if (c.full) facts.push({ label: 'Expression', value: numLabel(c.full.expression) })
      facts.push({ label: 'Birthday number', value: numLabel(c.date.birthday) })
      if (c.years[0]) facts.push({ label: `Personal Year ${c.years[0].year}`, value: cycleLabel(c.years[0].py) })
      facts.push({ label: 'Cheiro birth number', value: `${c.chaldean.birth.birthNumber}, ${CHEIRO_SINGLE[c.chaldean.birth.birthNumber].split(':')[0]}` })
      return { headline: numerologyReading(c).headline, facts }
    }
  }
}

// Small helpers kept apart so the switch stays readable.
const PALACE_EN_NS = (p: string) => PALACE_EN[p as Palace]
function mansionList(k: KuaProfile, stars: MansionStar[]): string {
  return stars.map((m) => `${PALACE_EN[k.dirs[m]]} (${MANSION_TEXT[m].zh} ${MANSION_TEXT[m].en})`).join(', ')
}

// ---------- Where the arts in a group meet ----------

function chineseNotes(x: Context): TogetherNote[] {
  const out: TogetherNote[] = []
  const s = x.strength()
  const k = x.kua()
  if (k) {
    const good = new Set(GOOD_MANSIONS.map((m) => k.dirs[m]))
    const bad = new Set(BAD_MANSIONS.map((m) => k.dirs[m]))
    const useDirs = s.favourable.flatMap((e) => ELEMENT_PALACES[e].map((p) => ({ e, p })))
    const meet = useDirs.filter((d) => good.has(d.p))
    const clash = useDirs.filter((d) => bad.has(d.p))
    const describe = (ds: typeof useDirs) => list(ds.map((d) => `${dirName(d.p)} (${d.e})`))
    if (meet.length && !clash.length) {
      out.push({
        kind: 'agree',
        title: 'Directions: Bazi and Feng shui agree',
        text: `Your Bazi useful elements (${list(s.favourable)}) belong to the ${describe(meet)}, and these are good directions for Gua ${k.kua} too. Facing, sitting or sleeping towards them is backed by both arts.`,
      })
    } else if (meet.length) {
      out.push({
        kind: 'note',
        title: 'Directions: partly the same',
        text: `Bazi and Feng shui agree on the ${describe(meet)}. They part on the ${describe(clash)}: your useful element lives there, but it is a weak direction for Gua ${k.kua}. Use the shared direction first.`,
      })
    } else if (clash.length) {
      out.push({
        kind: 'differ',
        title: 'Directions: Bazi and Feng shui differ',
        text: `Your Bazi useful elements (${list(s.favourable)}) belong to the ${describe(clash)}, but these are weak directions for Gua ${k.kua}, whose good directions are ${list(GOOD_MANSIONS.map((m) => dirName(k.dirs[m])))}. Many teachers settle this by using the Gua directions for where you face and sleep, and bringing in the useful elements through colour, materials, work and surroundings instead.`,
      })
    }
    const fav = new Set(s.favourable)
    const guaEl = capital(STARS[k.kua].element)
    {
      out.push({
        kind: fav.has(guaEl) ? 'agree' : s.unfavourable.includes(guaEl) ? 'differ' : 'note',
        title: 'Your trigram and your useful elements',
        text: `Gua ${k.kua} is the ${KUA_TEXT[k.kua].trigram.split(',')[0]} trigram, of ${guaEl}. In Bazi ${guaEl} is ${fav.has(guaEl) ? 'one of your useful elements, so your own direction (伏位) suits you doubly' : s.unfavourable.includes(guaEl) ? 'an element you already have too much of, so lean on the other good directions more than your own trigram\'s' : 'neither useful nor harmful'}.`,
      })
    }
  }
  const c = x.ziwei()
  if (c) {
    const m = zwMains(c, c.ming)
    const els = m.stars.map((st) => ({ st, text: MAIN_STAR_TEXT[st].element, el: MAIN_STAR_TEXT[st].element.split(' and ') as Element[] }))
    const good = els.filter((e) => e.el.some((y) => s.favourable.includes(y)))
    const bad = els.filter((e) => e.el.some((y) => s.unfavourable.includes(y)))
    if (els.length) {
      const desc = (xs: typeof els) => list(xs.map((e) => `${e.st} (${e.text})`))
      out.push({
        kind: good.length && !bad.length ? 'agree' : bad.length && !good.length ? 'differ' : 'note',
        title: 'Life palace stars and Bazi elements',
        text: `Your Zi Wei Life palace ${m.borrowed ? 'borrows' : 'holds'} ${desc(els)}. ${good.length ? `${desc(good)} ${good.length > 1 ? 'carry' : 'carries'} a Bazi useful element, so this side of your nature works for you.` : ''} ${bad.length ? `${desc(bad)} ${bad.length > 1 ? 'carry' : 'carries'} an element Bazi says you have enough of, so that side needs a lighter touch.` : ''}`.replace(/\s+/g, ' ').trim(),
      })
    }
    const luck = x.luckNow()
    const now = x.ziweiNow()
    if (luck && now?.decade) {
      const p = c.palaces[now.decade.pos]
      const ms = zwMains(c, p.pos)
      const huaJi = now.yearHua.find((h) => h.hua === '忌')
      out.push({
        kind: 'note',
        title: 'This stage of life, two ways',
        text: `Bazi: the ${luck.l.stem}${luck.l.branch} luck pillar (${luck.l.startYear} to ${luck.l.endYear}) reads as ${luck.a.verdict} for you. Zi Wei: your decade runs through the ${p.name} ${PALACE_TEXT[p.name].en} palace (${PALACE_TEXT[p.name].theme}), with ${zwStarsText(ms)}.${huaJi && huaJi.pos >= 0 ? ` This year's 化忌 (the year's trouble spot) falls in your ${c.palaces[huaJi.pos].name} ${PALACE_TEXT[c.palaces[huaJi.pos].name].en} palace.` : ''} Bazi says how favourable the stage is; Zi Wei says which part of life it centres on.`,
      })
    }
  }
  return out
}

function japaneseNotes(x: Context): TogetherNote[] {
  const out: TogetherNote[] = []
  const c = x.nineStar()
  const h = STARS[c.honmei]
  const dm = x.base.dayMaster.element
  const nsEl = capital(h.element)
  out.push({
    kind: nsEl === dm ? 'agree' : 'note',
    title: 'Across traditions: your element',
    text: `Your main star ${h.ja} is ${nsEl}, from your birth year. Your Chinese Bazi Day Master ${x.base.dayMaster.stem}, from your birth day, is ${dm}. ${nsEl === dm ? 'Both arts give you the same element, so its qualities run deep in you.' : 'Nine Star Ki speaks of your outer, year-born nature and Bazi of your inner self, so both elements show in you.'}`,
  })
  const k = x.kua()
  if (k) {
    const yp = yearPeriod(c, solarYearMonth(x.today.getTime()).year)
    const nsGood = yp.dirs.filter((d) => d.status === 'best' || d.status === 'good').map((d) => d.palace as Palace)
    const guaGood = GOOD_MANSIONS.map((m) => k.dirs[m])
    const both = nsGood.filter((p) => guaGood.includes(p))
    out.push({
      kind: both.length ? 'agree' : 'note',
      title: `Across traditions: directions in ${yp.solarYear}`,
      text: both.length
        ? `This year's good Nine Star Ki directions for travel and moves include the ${list(both.map(dirName))}, which are also good for your Chinese Feng shui Gua ${k.kua}. A move or trip that way has both on its side.`
        : `This year's Nine Star Ki directions and your Chinese Feng shui Gua ${k.kua} directions do not overlap. Nine Star Ki is for travel and moves in this year; the Gua directions are for the way you face and sleep, all your life.`,
    })
  }
  return out
}

function koreanNotes(x: Context): TogetherNote[] {
  const c = x.saju()
  const s = x.strength()
  const y = c.yongsin.yongsin
  const out: TogetherNote[] = [
    {
      kind: s.favourable.includes(y) ? 'agree' : 'differ',
      title: 'Across traditions: Saju and Chinese Bazi',
      text: `Saju reads the same eight characters as Bazi. Its 용신 (useful element) is ${elKo(y)}, found by ${c.yongsin.method === '조후' ? '조후 (climate balance)' : '억부 (strengthen or weaken)'}. Bazi's useful elements are ${list(s.favourable)}. ${s.favourable.includes(y) ? 'The two agree.' : 'They differ because Saju lets the season decide in summer and winter months; both views are classical.'}`,
    },
  ]
  const year = sajuYearOf(x.today)
  const cur = c.daeun?.pillars.find((p) => year >= p.startYear && year <= p.endYear)
  const luck = x.luckNow()
  if (cur && luck) {
    out.push({
      kind: cur.verdict === luck.a.verdict ? 'agree' : 'note',
      title: 'Across traditions: luck now',
      text: `The Korean 대운 ${gzKo(cur.stem, cur.branch)} reads as ${VERDICT_KO[cur.verdict]}; the Chinese luck pillar ${luck.l.stem}${luck.l.branch} reads as ${luck.a.verdict}. ${cur.verdict === luck.a.verdict ? 'They agree.' : 'They weigh it differently because Saju measures it against its 용신.'}`,
    })
  }
  return out
}

/** Thai and Indian astrology are cousins: compare their rising and Moon signs. */
function siderealNotes(x: Context, from: 'thai' | 'vedic'): TogetherNote[] {
  const t = x.thai()
  const v = x.vedic()
  const out: TogetherNote[] = []
  const other = from === 'thai' ? 'Indian Vedic' : 'Thai'
  if (t.lagna && v.lagnaKnown) {
    const same = t.lagna.sign === v.lagna.sign
    out.push({
      kind: same ? 'agree' : 'differ',
      title: `Across traditions: rising sign`,
      text: `Thai astrology puts your ลัคนา in ${THAI_SIGN_EN[t.lagna.sign]}; Vedic astrology puts your lagna in ${VEDIC_SIGN_EN[v.lagna.sign]}. ${same ? `The ${other} chart agrees.` : 'They differ because Thai astrology uses the สุริยยาตร์ star positions and Vedic the Lahiri ayanamsa, a few degrees apart, which matters near a sign edge.'}`,
    })
  }
  const tm = t.planets.find((p) => p.key === 'moon')
  const vm = v.grahas.find((g) => g.key === 'Moon')
  if (tm && vm) {
    out.push({
      kind: tm.sign === vm.sign ? 'agree' : 'differ',
      title: 'Across traditions: Moon sign',
      text: `Your Moon is in ${THAI_SIGN_EN[tm.sign]} in the Thai chart and ${VEDIC_SIGN_EN[vm.sign]} in the Vedic chart${tm.sign === vm.sign ? ', so both read your feelings the same way' : ''}.`,
    })
  }
  return out
}

/** Cheiro's planets for the single numbers. */
const CHEIRO_PLANET: Record<number, string> = { 1: 'Sun', 2: 'Moon', 3: 'Jupiter', 4: 'Uranus', 5: 'Mercury', 6: 'Venus', 7: 'Neptune', 8: 'Saturn', 9: 'Mars' }

function westernNotes(x: Context): TogetherNote[] {
  const w = x.western()
  const n = x.numerology()
  const out: TogetherNote[] = []
  const sun = w.planets.find((p) => p.key === 'Sun')!
  const RULERS: Record<string, string> = { Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon', Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars', Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter' }
  const sunRuler = RULERS[sun.sign]
  const toSingle = (v: number) => (v > 9 ? ((v - 1) % 9) + 1 : v)
  const lp = toSingle(n.date.lifePath.value)
  const pairs: [string, number][] = [['Life Path', lp]]
  if (n.chaldean.birth.birthNumber !== lp) pairs.push(['Cheiro birth number', n.chaldean.birth.birthNumber])
  for (const [what, single] of pairs) {
    const planet = CHEIRO_PLANET[single]
    const row = w.planets.find((p) => p.key === planet)
    if (!row) continue
    const links: string[] = []
    if (planet === sunRuler) links.push(`it rules your Sun sign ${sun.sign}`)
    if (w.chartRuler === planet) links.push('it is your chart ruler')
    if (row.dignity === 'domicile' || row.dignity === 'exaltation') links.push(`it is strong in ${row.sign} (${row.dignity === 'domicile' ? 'its own sign' : 'exalted'})`)
    out.push({
      kind: links.length ? 'agree' : 'note',
      title: `Your ${what} ${single} and ${planet}`,
      text: `Cheiro links ${single} to ${planet}. In your birth chart ${planet} is in ${row.sign}${row.house ? `, house ${row.house}` : ''}${row.dignity === 'detriment' || row.dignity === 'fall' ? ` (in ${row.dignity}, so its gifts come with effort)` : ''}. ${links.length ? `Astrology backs the number up: ${list(links)}.` : 'Read the number’s themes through that placement.'}`,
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

/** Summaries of every art in a group and the points where they meet. A failing art is skipped, not fatal. */
export function readTogether(group: GroupId, arts: SystemId[], base: ChartResult, opts: TogetherOptions = {}): Together {
  const x = new Context(base, opts.today ?? new Date(), opts)
  const out: ArtSummary[] = []
  for (const id of arts) {
    const info = SYSTEMS.find((s) => s.id === id)!
    try {
      out.push({ id, name: info.name, native: info.native.split(' · ')[0], ...summaryOf(id, x) })
    } catch (e) {
      out.push({ id, name: info.name, native: info.native.split(' · ')[0], headline: `Could not summarise: ${(e as Error).message}`, facts: [] })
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
