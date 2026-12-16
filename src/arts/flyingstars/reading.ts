import type { Reading, ReadingSection } from '../../reading/types.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { solarYearMonth } from '../../core/luoshu/index.ts'
import {
  BAD_MANSIONS,
  BRANCHES,
  FLIGHT,
  GOOD_MANSIONS,
  monthOverlay,
  timely,
  periodStart,
  ROWS,
  yearOverlay,
  type KuaProfile,
  type NatalChart,
  type Overlay,
  type Palace,
  type Star,
} from './flyingstars.ts'
import { homeChart, houseFit, readSectors, visitNote, type Home, type Sector } from './home.ts'
import { KUA_TEXT, MANSION_TEXT, FORMATION_TEXT, PALACE_EN, STAR_FS } from './texts.ts'
import { FLYINGSTARS_WORDS, deg, type FlyingStarsWords, type GoodFor } from './words.ts'

export const starName = (s: Star) => `${s} ${STAR_FS[s].zh.slice(0, 2)}`
const uniq = <T,>(xs: T[]) => [...new Set(xs)]
/** What a part of the home is good for: a rule, worded by the word set. */
function goodFor(s: Sector): GoodFor {
  const work = timely(s.facingState)
  const rest = timely(s.mountainState)
  return work && rest ? 'both' : work ? 'work' : rest ? 'rest' : 'everyday'
}

export function kuaSections(k: KuaProfile, lang: Lang = 'en'): ReadingSection[] {
  const w = pick(FLYINGSTARS_WORDS, lang)
  const d = k.dirs
  const core: ReadingSection = {
    id: 'kua',
    title: w.kuaCore.title,
    native: '命卦 · 八宅',
    tone: 'favourable',
    paragraphs: [w.kuaCore.p1({ kua: k.kua, solarYear: k.solarYear }), ...(k.raw === 5 ? [w.kuaCore.tie] : []), w.kuaCore.group(k.group)],
    bullets: [...GOOD_MANSIONS, ...BAD_MANSIONS].map((m) => w.kuaCore.bullet(m, d[m])),
    plainTitle: w.kuaCore.plainTitle,
    plain: [w.kuaCore.plain1(k.kua, d.shengQi), w.kuaCore.plain2(d), ...(k.raw === 5 ? [w.kuaCore.plainTie] : [])],
  }
  const use: ReadingSection = {
    id: 'kua-use',
    title: w.kuaUse.title,
    native: '坐向 · 床頭 · 門',
    paragraphs: w.kuaUse.paragraphs(d),
    plainTitle: w.kuaUse.plainTitle,
    plain: w.kuaUse.plain(d),
  }
  return [core, use]
}

function sectorLine(s: Sector, w: FlyingStarsWords): string {
  return w.sectorLine({
    palace: s.palace,
    base: s.base,
    mountain: s.mountain,
    facing: s.facing,
    mountainState: s.mountainState,
    facingState: s.facingState,
    mountainText: timely(s.mountainState) ? w.starFs[s.mountain].timely : w.starFs[s.mountain].untimely,
    facingText: timely(s.facingState) ? w.starFs[s.facing].timely : w.starFs[s.facing].untimely,
    pair: s.pair,
    bothNote: timely(s.mountainState) && timely(s.facingState) && s.mountain !== s.facing,
    suits: s.suits,
    cures: s.cures,
  })
}

function overlayLines(c: NatalChart, o: Overlay, w: FlyingStarsWords, lang: Lang): string[] {
  return FLIGHT.filter((p) => p !== 'C').map((p) => {
    const v = o.board[p]
    return w.overlayLine(p, starName(v), visitNote(c, p, v, o.afflictions, o.solarMonth ? 'month' : 'year', lang))
  })
}

function afflictionLine(o: Overlay, what: 'year' | 'month', w: FlyingStarsWords): string {
  const a = o.afflictions
  return w.affliction({ what, branch: a.branch, branchIndex: BRANCHES.indexOf(a.branch), centre: starName(o.center), five: a.five, two: a.two, taiSui: a.taiSui, breaker: a.breaker, sanSha: a.sanSha })
}

export function chartSummary(c: NatalChart, lang: Lang = 'en'): string {
  return pick(FLYINGSTARS_WORDS, lang).chartSummary(c)
}

function sectorsPlain(sectors: Sector[], w: FlyingStarsWords): string[] {
  const ranked = sectors.filter((s) => s.palace !== 'C').sort((a, b) => b.score - a.score)
  const [b1, b2] = ranked
  const x = ranked[ranked.length - 1]
  const heavy = x.mountain === 5 || x.facing === 5 || x.mountain === 2 || x.facing === 2
  return w.sectorsPlain({ b1: b1.palace, b2: b2.palace, use: goodFor(b1), weakest: x.palace, weak: x.tone === 'challenging', heavy })
}

function yearPlain(c: NatalChart, o: Overlay, year: number, w: FlyingStarsWords): string[] {
  const a = o.afflictions
  const avoid = uniq([a.sanSha.palace, a.breaker.palace]).filter((p) => p !== a.five)
  const lift = FLIGHT.filter((p) => p !== 'C' && o.board[p] === c.period)
  return w.yearPlain({ year, five: a.five, two: a.two, avoid, taiSui: a.taiSui.palace, sanSha: a.sanSha.palace, lift })
}

function monthPlain(mo: Overlay, yo: Overlay, start: number, w: FlyingStarsWords): string[] {
  const touchy = [yo.afflictions.five, yo.afflictions.two]
  const overlap = uniq([mo.afflictions.five, mo.afflictions.two]).filter((p) => touchy.includes(p))
  return w.monthPlain({ start, five: mo.afflictions.five, two: mo.afflictions.two, overlap })
}

export function homeSections(h: Home, k: KuaProfile, today: Date, lang: Lang = 'en'): ReadingSection[] {
  const w = pick(FLYINGSTARS_WORDS, lang)
  const c = homeChart(h)
  const sectors = readSectors(c, lang)
  const id = `home-${h.id}`
  const out: ReadingSection[] = []
  const forms = c.formations.map((f) => w.formation[f])
  const start = periodStart(c.period, h.year ?? today.getFullYear())
  const overview: string[] = [w.natal.facing({ name: h.name, c, start }), w.natal.method(c), ...(c.voidLine ? [w.natal.voidLine(c)] : []), w.natal.forms(c.formations)]
  const natalTone: ReadingSection['tone'] = forms.some((f) => f.good === false) ? 'challenging' : forms.some((f) => f.good) ? 'favourable' : 'mixed'
  out.push({
    id,
    title: w.natal.title(h.name),
    native: `${c.sitting.zh}山${c.facing.zh}向 · ${c.period}運`,
    paragraphs: [...overview, ...c.formations.map((f) => w.natal.formLine(f))],
    tone: natalTone,
    plainTitle: w.natal.plainTitle(h.name),
    plain: [w.natal.plain({ name: h.name, facing: c.facing.palace, voidLine: !!c.voidLine, tone: natalTone }), ...c.formations.slice(0, 2).map((f) => w.plainFormation[f])],
  })

  out.push({
    id: `${id}-sectors`,
    title: w.rooms.title(h.name),
    native: '九宮',
    paragraphs: [w.rooms.intro],
    bullets: sectors.map((s) => sectorLine(s, w)),
    plainTitle: w.rooms.plainTitle(h.name),
    plain: sectorsPlain(sectors, w),
  })

  const outer = sectors.filter((s) => s.palace !== 'C')
  const best = [...outer].sort((a, b) => b.score - a.score)
  const money = outer.filter((s) => s.facingState === 'prosperous').map((s) => s.palace)
  const people = outer.filter((s) => s.mountainState === 'prosperous').map((s) => s.palace)
  const worst = outer.filter((s) => s.mountain === 5 || s.facing === 5).map((s) => s.palace)
  const fit = houseFit(k, c)
  const mine = (s: Sector) => GOOD_MANSIONS.some((m) => k.dirs[m] === s.palace)
  const bed = outer.filter((s) => (s.mountainState === 'prosperous' || s.mountainState === 'growing') && mine(s)).map((s) => s.palace)
  const desk = outer.filter((s) => (s.facingState === 'prosperous' || s.facingState === 'growing') && mine(s)).map((s) => s.palace)
  out.push({
    id: `${id}-layout`,
    title: w.layout.title(h.name),
    native: '佈局',
    paragraphs: [
      w.layout.money(c.period, money),
      w.layout.people(c.period, people),
      w.layout.quiet(worst),
      w.layout.overall(best.slice(0, 3).map((s) => s.palace), best.slice(-2).map((s) => s.palace)),
      w.layout.house({ sitting: c.sitting.palace, houseGroup: fit.houseGroup, houseGua: fit.houseGua, group: k.group, fits: fit.fits, back: fit.sittingMansion, front: fit.facingMansion }),
      w.layout.both(bed, desk),
    ],
    plainTitle: w.layout.plainTitle(h.name),
    plain: w.layout.plain({ money, desk, people, bed, quiet: worst, fits: fit.fits }),
  })

  const now = solarYearMonth(today.getTime())
  const yo = yearOverlay(now.year)
  const mo = monthOverlay(now.year, now.month)
  const ny = yearOverlay(now.year + 1)
  out.push({
    id: `${id}-year`,
    title: w.year.title(h.name, now.year),
    native: `${now.year} 流年`,
    tone: 'mixed',
    paragraphs: [afflictionLine(yo, 'year', w), w.year.intro],
    bullets: overlayLines(c, yo, w, lang),
    plainTitle: w.year.plainTitle(h.name),
    plain: yearPlain(c, yo, now.year, w),
  })
  out.push({
    id: `${id}-month`,
    title: w.month.title(h.name, now.month - 1),
    native: w.month.native(mo.afflictions.branch),
    paragraphs: [afflictionLine(mo, 'month', w), w.month.intro],
    bullets: overlayLines(c, mo, w, lang),
    plainTitle: w.month.plainTitle(h.name),
    plain: monthPlain(mo, yo, now.month - 1, w),
  })
  const n = ny.afflictions
  out.push({
    id: `${id}-next`,
    title: w.next.title(h.name, now.year + 1),
    native: `${now.year + 1} 流年`,
    paragraphs: [
      afflictionLine(ny, 'year', w),
      w.next.p({ five: n.five, two: n.two, m5: c.mountainStars[n.five], f5: c.facingStars[n.five], m2: c.mountainStars[n.two], f2: c.facingStars[n.two], sanSha: n.sanSha.palace }),
    ],
    plainTitle: w.next.plainTitle(h.name),
    plain: w.next.plain({ year: now.year + 1, five: n.five, two: n.two, sanSha: n.sanSha.palace, sanShaCovered: [n.five, n.two].includes(n.sanSha.palace) }),
  })
  return out
}

export interface FlyingStarsReadingInput {
  kua: KuaProfile
  homes: Home[]
  today?: Date
}

export function flyingStarsReading({ kua, homes, today = new Date() }: FlyingStarsReadingInput, lang: Lang = 'en'): Reading {
  const w = pick(FLYINGSTARS_WORDS, lang)
  const sections: ReadingSection[] = []
  sections.push(...kuaSections(kua, lang))
  if (!homes.length) {
    sections.push({ id: 'home-none', title: w.none.title, native: '玄空飛星', paragraphs: [w.none.p], plainTitle: w.none.plainTitle, plain: [w.none.plain] })
  }
  for (const h of homes) sections.push(...homeSections(h, kua, today, lang))
  const now = solarYearMonth(today.getTime())
  const yo = yearOverlay(now.year)
  sections.push({
    id: 'notes',
    title: w.notes.title,
    native: '說明',
    paragraphs: w.notes.paragraphs(starName(yo.center)),
    plainTitle: w.notes.plainTitle,
    plain: w.plainNotes,
  })
  const head = [w.headKua({ kua: kua.kua, group: kua.group, best: kua.dirs.shengQi }), ...homes.map((h) => w.headHome({ name: h.name, c: homeChart(h) }))]
  const firstHome = homes[0]
  const bestSpot = firstHome ? readSectors(homeChart(firstHome)).filter((s) => s.palace !== 'C').sort((a, b) => b.score - a.score)[0] : undefined
  const plainHeadline = w.plainHeadline({ kua: kua.kua, best: kua.dirs.shengQi, home: firstHome && bestSpot ? { name: firstHome.name, spot: bestSpot.palace } : undefined })
  return { system: 'flyingstars', headline: w.headJoin(head), plainHeadline, sections }
}

const grid = (b: Record<Palace, Star>) => ROWS.map((r) => r.map((p) => b[p]).join(' ')).join(' / ')

export function flyingStarsText({ kua, homes, today = new Date() }: FlyingStarsReadingInput, name?: string): string {
  const lines = [`Feng shui Flying Stars (玄空飛星) and Eight Mansions (八宅)${name ? ` for ${name}` : ''}`]
  lines.push(`Ming Gua 命卦: ${kua.kua} ${KUA_TEXT[kua.kua].trigram}, ${kua.group} group (solar year ${kua.solarYear}, ${kua.gender})`)
  lines.push(`Good: ${GOOD_MANSIONS.map((m) => `${MANSION_TEXT[m].zh} ${PALACE_EN[kua.dirs[m]]}`).join(', ')}`)
  lines.push(`Bad: ${BAD_MANSIONS.map((m) => `${MANSION_TEXT[m].zh} ${PALACE_EN[kua.dirs[m]]}`).join(', ')}`)
  const now = solarYearMonth(today.getTime())
  const yo = yearOverlay(now.year)
  const mo = monthOverlay(now.year, now.month)
  for (const h of homes) {
    const c = homeChart(h)
    lines.push('')
    lines.push(`Home "${h.name}": facing ${deg(c.facingDeg)}, ${chartSummary(c)}`)
    if (c.voidLine) lines.push(`On a void line (${c.voidLine === 'major' ? '大空亡' : '小空亡'})`)
    lines.push(`Formations: ${c.formations.map((f) => `${FORMATION_TEXT[f].zh} ${FORMATION_TEXT[f].en}`).join(', ') || 'none'}`)
    lines.push('Grid rows (south at top: SE S SW / E C W / NE N NW):')
    lines.push(`  Base 運星: ${grid(c.base)}`)
    lines.push(`  Mountain 山星: ${grid(c.mountainStars)}`)
    lines.push(`  Facing 向星: ${grid(c.facingStars)}`)
    lines.push(`  Year ${now.year} 年星: ${grid(yo.board)}`)
    lines.push(`  Month ${mo.afflictions.branch} 月星: ${grid(mo.board)}`)
  }
  lines.push('')
  lines.push(`Year from 4 Feb ${now.year}: 太歲 ${yo.afflictions.taiSui.zh}, 歲破 ${yo.afflictions.breaker.zh}, 三煞 ${PALACE_EN[yo.afflictions.sanSha.palace]}, 五黃 ${PALACE_EN[yo.afflictions.five]}, 二黑 ${PALACE_EN[yo.afflictions.two]}`)
  lines.push(`Month ${mo.afflictions.branch}: centre ${starName(mo.center)}, 五黃 ${PALACE_EN[mo.afflictions.five]}, 二黑 ${PALACE_EN[mo.afflictions.two]}, 月破 ${mo.afflictions.breaker.zh}, 三煞 ${PALACE_EN[mo.afflictions.sanSha.palace]}`)
  return lines.join('\n')
}
