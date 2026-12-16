import { Lunar } from 'lunar-typescript'
import { pick, type Lang } from '../../i18n/lang.ts'
import type { Reading, ReadingSection } from '../../reading/types.ts'
import { findPatterns } from './patterns.ts'
import { NOTABLE_MINOR } from './texts.ts'
import { EN, ZIWEI_WORDS, type ZiweiWords } from './words.ts'
import { PALACE_NAMES, lunarOf, sanFang, type ZiweiChart, type ZiweiPalace } from './chart.ts'
import { HUAS, MAIN_STARS, mod, type MainStar, type StarPlacement } from './stars.ts'
import { huaOf, periodFor, type HuaPlace, type Period } from './flow.ts'

const isMain = (s: StarPlacement): s is StarPlacement & { name: MainStar } => s.kind === 'main'

export const SCHOOL_NOTE = EN.schoolNote

export const palaceLabel = (p: ZiweiPalace, w: ZiweiWords = EN) => w.palaceLabel(p.name)
export const starLabel = (s: StarPlacement, w: ZiweiWords = EN) => {
  const en = isMain(s) ? w.mainStar[s.name].en : w.aux[s.name]?.en
  return `${s.name}${en ? ` (${en})` : ''}`
}

function brightNote(s: StarPlacement, w: ZiweiWords): string {
  if (!s.brightness) return ''
  if (s.brightness === '廟' || s.brightness === '旺') return w.brightNote('strong', w.bright[s.brightness])
  if (s.brightness === '陷' || s.brightness === '不') return w.brightNote('weak', w.bright[s.brightness])
  return ''
}

const mains = (p: ZiweiPalace) => p.stars.filter(isMain)

// ---------- Plain-language helpers ----------

const area = (p: ZiweiPalace, w: ZiweiWords) => w.plainArea[p.name].area
/** The main stars that speak for a palace: its own, or the opposite palace's when it has none. */
const speaking = (c: ZiweiChart, p: ZiweiPalace) => (mains(p).length ? mains(p) : mains(c.palaces[mod(p.pos + 6)]))
const coreOf = (c: ZiweiChart) => speaking(c, c.palaces[c.ming])
const who = (core: StarPlacement[], w: ZiweiWords) => w.who(core.filter(isMain).map((s) => w.plainStar[s.name].like))
/** "drive", or "drive, as well as clear thinking": keeps two gift lists apart. */
const gifts = (core: StarPlacement[], w: ZiweiWords) => w.gifts(core.filter(isMain).map((s) => w.plainStar[s.name].gift))
const strong = (s?: StarPlacement) => s?.brightness === '廟' || s?.brightness === '旺'
const weak = (s?: StarPlacement) => s?.brightness === '陷' || s?.brightness === '不'
/** One plain sentence on what this person brings to an area of life. */
function areaLine(c: ZiweiChart, p: ZiweiPalace, w: ZiweiWords): string {
  const s = speaking(c, p).find(isMain)
  return s ? w.plainIn(s.name, p.name) : w.areaNone
}
/** A rough score for how easy an area of life is, from the same stars the detailed text lists. */
function areaScore(p: ZiweiPalace): number {
  let n = 0
  for (const s of p.stars) {
    if (s.kind === 'lucky' || s.kind === 'lu' || s.kind === 'horse') n++
    if (s.kind === 'malefic') n--
    if (s.hua === '祿') n += 2
    if (s.hua === '權' || s.hua === '科') n++
    if (s.hua === '忌') n -= 2
  }
  const m = mains(p)[0]
  if (strong(m)) n++
  if (weak(m)) n--
  return n
}

function pairKey(ms: MainStar[], w: ZiweiWords): string | undefined {
  if (ms.length !== 2) return undefined
  const order = MAIN_STARS
  const [a, b] = [...ms].sort((x, y) => order.indexOf(x) - order.indexOf(y))
  return w.pair[a + b] ? a + b : w.pair[b + a] ? b + a : undefined
}

/** One short paragraph for a palace. */
export function palaceParagraph(c: ZiweiChart, p: ZiweiPalace, w: ZiweiWords = EN): string {
  const P = w.palaceP
  const parts: string[] = [P.head(palaceLabel(p, w), `${p.stem}${p.branch}`, w.palace[p.name].theme)]
  const ms = mains(p)
  if (ms.length) {
    for (const s of ms) parts.push(P.star(starLabel(s, w), s.brightness, w.mainStar[s.name].in[p.name], brightNote(s, w)))
  } else {
    const opp = c.palaces[mod(p.pos + 6)]
    parts.push(P.borrowed(opp.name, mains(opp).map((s) => P.star(starLabel(s, w), undefined, w.mainStar[s.name].in[p.name], ''))))
  }
  const aux = (s: StarPlacement) => P.auxItem(s.name, w.aux[s.name].en, w.aux[s.name].text)
  const lucky = p.stars.filter((s) => s.kind === 'lucky' || s.kind === 'lu' || s.kind === 'horse')
  if (lucky.length) parts.push(P.helpful(lucky.map(aux)))
  const harsh = p.stars.filter((s) => s.kind === 'malefic')
  if (harsh.length) parts.push(P.testing(harsh.map(aux)))
  for (const s of p.stars.filter((x) => x.hua)) parts.push(P.hua(s.name, s.hua!, w.hua[s.hua!].en, w.palace[p.name].hua[s.hua!]))
  const minor = p.stars.filter((s) => s.kind === 'minor' && NOTABLE_MINOR.has(s.name))
  if (minor.length) parts.push(P.minor(minor.map((s) => P.minorItem(s.name, w.minor[s.name]))))
  if (p.isBody) parts.push(P.body)
  return parts.join(' ')
}

function lifeSection(c: ZiweiChart, w: ZiweiWords): ReadingSection {
  const L = w.life
  const p = c.palaces[c.ming]
  const ms = mains(p)
  const paragraphs: string[] = []
  let core = ms
  if (!ms.length) {
    const opp = c.palaces[mod(c.ming + 6)]
    core = mains(opp)
    paragraphs.push(L.empty({ gz: `${p.stem}${p.branch}`, oppLabel: palaceLabel(opp, w), oppBranch: opp.branch, stars: core.map((s) => starLabel(s, w)) }))
  } else {
    paragraphs.push(L.holds(`${p.stem}${p.branch}`, ms.map((s) => `${starLabel(s, w)}${s.brightness ? ` ${s.brightness}` : ''}`)))
  }
  const pk = pairKey(core.map((s) => s.name), w)
  if (pk) paragraphs.push(w.pair[pk])
  for (const s of core) {
    const t = w.mainStar[s.name]
    paragraphs.push(L.star({ label: starLabel(s, w), gloss: t.gloss, nature: t.nature, strengths: t.strengths, watch: t.watch, note: brightNote(s, w) }))
  }
  const aux = p.stars.filter((s) => s.kind !== 'main' && s.kind !== 'minor')
  if (aux.length) paragraphs.push(L.aux(aux.map((s) => L.auxItem(s.name, w.aux[s.name].en, w.aux[s.name].text))))
  const tri = sanFang(c.ming).slice(1)
  const facing = tri.map((pos) => {
    const q = c.palaces[pos]
    return L.facing(q.name, mains(q).map((s) => s.name))
  })
  paragraphs.push(L.trines(facing))
  paragraphs.push(L.rulers(c.mingZhu, c.shenZhu))

  const cs = core.map((s) => w.plainStar[s.name])
  const first = core[0]
  const plain = [
    L.plain1({ who: who(core, w), nature: cs[0]?.nature, borrowed: !ms.length }),
    L.plain2({ gifts: gifts(core, w), watch: cs[0]?.watch, tone: strong(first) ? 'strong' : weak(first) ? 'weak' : null }),
    [...new Set([cs[0]?.tip ?? '', ...aux.map((s) => w.auxPlain[s.name] ?? (s.kind === 'lucky' ? w.luckyPlain : ''))])].filter(Boolean).slice(0, 3).join(' '),
  ].filter(Boolean)
  return { id: 'life', title: L.title, native: '命宮', paragraphs, plainTitle: L.plainTitle, plain }
}

function huaSection(c: ZiweiChart, w: ZiweiWords): ReadingSection {
  const H = w.sihua
  const placed = HUAS.map((h) => {
    const p = c.palaces.find((x) => x.stars.some((s) => s.hua === h))!
    const s = p.stars.find((x) => x.hua === h)!
    return { h, p, s }
  })
  return {
    id: 'sihua',
    title: H.title,
    native: '生年四化',
    paragraphs: [
      H.intro(c.input.yearStem),
      ...placed.map(({ h, p, s }) => H.line({ hua: h, en: w.hua[h].en, star: s.name, label: palaceLabel(p, w), text: w.palace[p.name].hua[h], general: w.hua[h].text })),
      H.together(placed[0].p.name, placed[3].p.name),
    ],
    plainTitle: H.plainTitle,
    plain: [
      H.plain1(area(placed[0].p, w), w.plainGood(placed[0].p.name)),
      H.plain2(area(placed[1].p, w), area(placed[2].p, w)),
      H.plain3(area(placed[3].p, w), w.plainCare(placed[3].p.name)),
    ],
  }
}

const yearsOf = (c: ZiweiChart, a: number, b: number, w: ZiweiWords) => w.years(c.input.lunarYear + a - 1, c.input.lunarYear + b - 1)

function decadeText(c: ZiweiChart, pos: number, w: ZiweiWords): string[] {
  const D = w.decade
  const p = c.palaces[pos]
  const d = p.decade!
  const ms = mains(p)
  const starTone = ms.length ? D.tone(ms.map((s) => `${s.name}${s.brightness ? ` ${s.brightness}` : ''} (${w.mainStar[s.name].gloss})`)) : D.toneEmpty(c.palaces[mod(pos + 6)].name)
  const hua = huaOf(c, p.stem)
  const where = (h: HuaPlace) => (h.pos >= 0 ? w.palaceRef(c.palaces[h.pos].name) : D.outside)
  const lu = hua[0]
  const ji = hua[3]
  return [
    D.p1({ start: d.start, end: d.end, years: yearsOf(c, d.start, d.end, w), label: palaceLabel(p, w), gz: `${p.stem}${p.branch}`, period: w.palace[p.name].period, tone: starTone }),
    D.p2({ stem: p.stem, luStar: lu.star, luWhere: where(lu), luText: w.palace[c.palaces[lu.pos].name].hua['祿'], jiStar: ji.star, jiWhere: where(ji), jiText: w.palace[c.palaces[ji.pos].name].hua['忌'] }),
  ]
}

function decadePlain(c: ZiweiChart, pos: number, w: ZiweiWords): string[] {
  const p = c.palaces[pos]
  const d = p.decade!
  const s = mains(p)[0]
  const hua = huaOf(c, p.stem)
  const lu = hua[0].pos >= 0 ? c.palaces[hua[0].pos] : undefined
  const ji = hua[3].pos >= 0 ? c.palaces[hua[3].pos] : undefined
  return [
    w.decade.plain1({ years: yearsOf(c, d.start, d.end, w), period: w.plainPeriod(p.name), gift: s ? w.plainStar[s.name].gift : undefined }),
    w.decade.plain2(lu ? area(lu, w) : undefined, ji ? area(ji, w) : undefined),
  ]
}

function yearTone(c: ZiweiChart, per: Period): 'favourable' | 'challenging' | 'mixed' {
  const tri = sanFang(per.year)
  let s = 0
  const lu = per.yearHua[0]
  const ji = per.yearHua[3]
  if (tri.includes(lu.pos)) s++
  if (ji.pos === per.year) s -= 2
  else if (tri.includes(ji.pos)) s--
  if (c.palaces[per.year].stars.some((x) => x.hua === '忌')) s--
  return s > 0 ? 'favourable' : s < 0 ? 'challenging' : 'mixed'
}

function yearSection(c: ZiweiChart, per: Period, id: string, thisYear: boolean, w: ZiweiWords): ReadingSection {
  const Y = w.year
  const p = c.palaces[per.year]
  const start = Lunar.fromYmd(per.lunarYear, 1, 1).getSolar()
  const end = Lunar.fromYmd(per.lunarYear + 1, 1, 1).getSolar().next(-1)
  const fmt = (s: typeof start) => w.date(s.getDay(), s.getMonth(), s.getYear())
  const ms = mains(p)
  const gz = `${per.yearStem}${per.yearBranch}`
  const paragraphs = [
    Y.p1({ gz, start: fmt(start), end: fmt(end), age: per.age, label: palaceLabel(p, w), branch: p.branch, period: w.palace[p.name].period, stars: ms.map((s) => s.name), colour: ms.length ? w.mainStar[ms[0].name].in['命宮'] : '' }),
    Y.hua(per.yearStem, per.yearHua.map((h) => Y.huaItem(h.hua, h.star, c.palaces[h.pos].name, w.palace[c.palaces[h.pos].name].hua[h.hua]))),
  ]
  if (per.minor !== undefined) paragraphs.push(Y.minor(palaceLabel(c.palaces[per.minor], w), w.palace[c.palaces[per.minor].name].period))
  if (per.decade) paragraphs.push(Y.inDecade(!!per.decade.childhood, c.palaces[per.decade.pos].name))
  const tone = yearTone(c, per)
  const lu = c.palaces[per.yearHua[0].pos]
  const ji = c.palaces[per.yearHua[3].pos]
  const plain = [Y.plain1({ start: fmt(start), end: fmt(end), period: w.plainPeriod(p.name), tone }), Y.plain2(area(lu, w), area(ji, w), w.plainCare(ji.name))]
  if (per.minor !== undefined && per.minor !== per.year) plain.push(Y.plainMinor(area(c.palaces[per.minor], w)))
  return { id, title: Y.title(thisYear, gz), native: `流年 ${per.lunarYear}`, paragraphs, tone, plainTitle: Y.plainTitle(thisYear), plain }
}

export function ziweiReading(c: ZiweiChart, today: Date = new Date(), lang: Lang = 'en'): Reading {
  const w = pick(ZIWEI_WORDS, lang)
  const sections: ReadingSection[] = []
  const ming = c.palaces[c.ming]
  const body = c.palaces[c.body]
  const now = lunarOf(today.getFullYear(), today.getMonth() + 1, today.getDate())
  const core = coreOf(c)
  const firstDecadeYear = c.input.lunarYear + c.bureau.n - 1
  const later = body.name === '命宮' ? w.core.laterSame : w.core.later(area(body, w))
  const i = c.input
  sections.push({
    id: 'core',
    title: w.core.title,
    native: '命盤',
    paragraphs: [
      w.core.p1({
        lunar: c.birth ? w.lunarText({ yearStem: i.yearStem, yearBranch: i.yearBranch, month: i.lunarMonth, day: i.lunarDay, isLeap: i.isLeap }) : undefined,
        hour: i.hourBranch,
        gz: `${ming.stem}${ming.branch}`,
        bodyBranch: body.branch,
        body: body.name,
        bureau: c.bureau.name,
        bureauEn: w.bureau[c.bureau.n],
        ziweiBranch: c.palaces[c.ziwei].branch,
        n: c.bureau.n,
      }),
      w.core.p2,
      ...c.noteFacts.map(w.note),
      w.schoolNote,
    ],
    plainTitle: w.core.plainTitle,
    plain: [w.core.plain1, w.core.plain2(who(core, w), later), w.core.plain3({ year: firstDecadeYear, began: firstDecadeYear <= now.year, notes: c.noteFacts.length > 0 })],
  })
  sections.push(lifeSection(c, w))
  const bodyLine = body.name === '命宮' ? w.body.sameLine : areaLine(c, body, w)
  sections.push({
    id: 'body',
    title: w.body.title,
    native: '身宮',
    paragraphs: [w.bodyTheme[body.name] ?? w.body.themeFallback(body.name), palaceParagraph(c, body, w)],
    plainTitle: w.body.plainTitle,
    plain: [w.body.plain1(w.plainBody[body.name] ?? w.body.plainFallback(area(body, w))), bodyLine],
  })

  const ranked = c.palaces.filter((p) => p.name !== '命宮').map((p) => ({ p, n: areaScore(p) })).sort((a, b) => b.n - a.n)
  const good = ranked.filter((x) => x.n > 0).slice(0, 2).map((x) => x.p)
  const hard = ranked.filter((x) => x.n < 0).slice(-1).map((x) => x.p)
  const spouse = c.palaces.find((p) => p.name === '夫妻')!
  const career = c.palaces.find((p) => p.name === '官祿')!
  sections.push({
    id: 'palaces',
    title: w.palaces.title,
    native: '十二宮',
    paragraphs: PALACE_NAMES.map((n) => palaceParagraph(c, c.palaces.find((p) => p.name === n)!, w)),
    plainTitle: w.palaces.plainTitle,
    plain: [
      good.length ? w.palaces.strong(area(good[0], w), good[1] ? area(good[1], w) : undefined, areaLine(c, good[0], w)) : w.palaces.noStrong,
      hard.length ? w.palaces.hard(area(hard[0], w), w.plainCare(hard[0].name)) : w.palaces.noHard,
      w.palaces.loveWork(areaLine(c, spouse, w), areaLine(c, career, w)),
    ],
  })
  sections.push(huaSection(c, w))

  const T = w.patterns
  const pats = findPatterns(c)
  const harsh = sanFang(c.ming).flatMap((pos) => c.palaces[pos].stars.filter((s) => s.kind === 'malefic' || s.hua === '忌').map((s) => (s.hua === '忌' ? `${s.name}化忌` : s.name)))
  const weakened = pats.some((x) => x.good) && harsh.length > 0
  const patLines = [...new Set([...pats.filter((x) => x.good), ...pats.filter((x) => !x.good)].map(w.plainPattern))]
  const patPlain = pats.length
    ? [[T.plainCount(pats.length), ...patLines.slice(0, 2)].join(' '), patLines.slice(2, 5).join(' '), weakened ? T.plainWeakened : patLines.slice(5, 8).join(' ')].filter(Boolean)
    : [T.plainNone]
  sections.push({
    id: 'patterns',
    title: T.title,
    native: '格局',
    paragraphs: pats.length ? [T.intro] : [T.none],
    bullets: pats.map((x) => T.bullet(x.name, w.patternName(x), w.patternText(x))),
    plainTitle: T.plainTitle,
    plain: patPlain,
  })
  if (weakened) sections[sections.length - 1].paragraphs.push(T.weakened(harsh))

  const D = w.decade
  const per = periodFor(c, now.year)
  if (per.decade && !per.decade.childhood) {
    const next = c.palaces.find((x) => x.decade && x.decade.start === per.decade!.end! + 1)
    sections.push({
      id: 'decade',
      title: D.title,
      native: '大限',
      paragraphs: [...decadeText(c, per.decade.pos, w), ...(next ? [D.next, ...decadeText(c, next.pos, w)] : [])],
      plainTitle: D.plainTitle,
      plain: [...decadePlain(c, per.decade.pos, w), ...(next ? [D.plainNext(c.input.lunarYear + next.decade!.start - 1, w.plainPeriod(next.name))] : [])],
    })
  } else if (per.decade?.childhood) {
    sections.push({
      id: 'decade',
      title: D.childTitle,
      native: '童限',
      paragraphs: [D.child(c.bureau.n, c.palaces[per.decade.pos].name)],
      plainTitle: D.childPlainTitle,
      plain: [D.childPlain(firstDecadeYear, area(c.palaces[per.decade.pos], w))],
    })
  }
  sections.push(yearSection(c, per, 'year', true, w))
  sections.push(yearSection(c, periodFor(c, now.year + 1), 'nextyear', false, w))

  const A = w.advice
  const lu = c.palaces.find((p) => p.stars.some((s) => s.hua === '祿'))!
  const ji = c.palaces.find((p) => p.stars.some((s) => s.hua === '忌'))!
  const cs = core.map((s) => w.plainStar[s.name])
  sections.push({
    id: 'advice',
    title: A.title,
    native: '建議',
    paragraphs: [A.build(core.map((s) => A.buildItem(s.name, w.strengthBrief[s.name]))), A.luck(lu.name, w.palace[lu.name].theme), A.lesson(ji.name, w.palace[ji.name].theme), A.note],
    plainTitle: A.plainTitle,
    plain: [A.plain1(gifts(core, w)), A.plain2(area(lu, w), area(ji, w)), A.plain3(cs[0]?.tip)],
  })

  const borrowed = !mains(ming).length
  const headline = w.headline({ branch: ming.branch, stars: core.map((s) => s.name).join(' '), borrowed, bureau: c.bureau.name, body: body.name })
  const plainHeadline = w.plainHeadline({ borrowed, who: who(core, w), body: body.name })
  return { system: 'ziwei', headline, plainHeadline, sections }
}

export function ziweiText(c: ZiweiChart, name?: string, today: Date = new Date()): string {
  const lines = [`Zi Wei Dou Shu (紫微斗數) chart${name ? ` for ${name}` : ''}, 三合 school`]
  if (c.birth) lines.push(`Birth: ${c.birth.solar} ${c.birth.clock}; lunar ${c.birth.lunarText}; hour ${c.input.hourBranch}; ${c.input.gender}`)
  lines.push(`命宮 Life palace: ${c.palaces[c.ming].stem}${c.palaces[c.ming].branch}; 身宮 Body palace: ${c.palaces[c.body].branch} (${c.palaces[c.body].name}); 五行局: ${c.bureau.name}; 命主 ${c.mingZhu}; 身主 ${c.shenZhu}`)
  lines.push(`Birth 四化 (stem ${c.input.yearStem}): ${huaOf(c, c.input.yearStem).map((h) => `${h.star}化${h.hua} in ${c.palaces[h.pos].name}`).join(', ')}`)
  for (const n of PALACE_NAMES) {
    const p = c.palaces.find((x) => x.name === n)!
    const stars = p.stars.map((s) => `${s.name}${s.brightness ?? ''}${s.hua ? `化${s.hua}` : ''}`).join(' ')
    lines.push(`${p.name} ${p.stem}${p.branch}${p.isBody ? ' (身宮)' : ''}${p.decade ? ` 大限 ${p.decade.start}-${p.decade.end}` : ''}${p.changsheng ? ` ${p.changsheng}` : ''}: ${stars}`)
  }
  const pats = findPatterns(c)
  if (pats.length) lines.push(`Patterns 格局: ${pats.map((x) => x.name).join(', ')}`)
  const now = lunarOf(today.getFullYear(), today.getMonth() + 1, today.getDate())
  for (const y of [now.year, now.year + 1]) {
    const per = periodFor(c, y)
    lines.push(
      `Lunar year ${y} ${per.yearStem}${per.yearBranch} (nominal age ${per.age}): 流年 palace ${c.palaces[per.year].name} (${c.palaces[per.year].branch})${per.decade ? `; 大限 in ${c.palaces[per.decade.pos].name}` : ''}${per.minor !== undefined ? `; 小限 in ${c.palaces[per.minor].name}` : ''}; 流年四化 ${per.yearHua.map((h) => `${h.star}化${h.hua}→${c.palaces[h.pos].name}`).join(', ')}`,
    )
  }
  return lines.join('\n')
}
