import type { Reading, ReadingSection } from '../../reading/types.ts'
import {
  FLIGHT,
  PALACE_EN,
  PALACE_JA,
  SOLAR_MONTH_START,
  STARS,
  monthPeriod,
  relation,
  solarYearMonth,
  yearPeriod,
  type DirectionInfo,
  type NineStarChart,
  type Palace,
  type Star,
} from './ninestar.ts'
import { PALACE_TONE } from './texts.ts'
import { EN, NINESTAR_WORDS, type NineStarWords, type PeriodDirs } from './words.ts'
import { pick, type Lang } from '../../i18n/lang.ts'

const list = EN.list
export const starName = (s: Star, w: NineStarWords = EN) => `${STARS[s].ja} (${w.starEn[s]})`

function dirSummary(dirs: DirectionInfo[], w: NineStarWords = EN): PeriodDirs {
  const best = dirs.filter((d) => d.status === 'best').map((d) => w.palace[d.palace])
  const good = dirs.filter((d) => d.status === 'good').map((d) => w.palace[d.palace])
  const bad = dirs.filter((d) => d.status === 'bad').map((d) => `${w.palace[d.palace]} (${d.reasons.map((r) => r.split(' ')[0]).join(', ')})`)
  const badNames = dirs.filter((d) => d.status === 'bad').map((d) => w.palace[d.palace])
  return { best, good, bad, badNames }
}

export function nineStarReading(c: NineStarChart, today: Date = new Date(), lang: Lang = 'en'): Reading {
  const w = pick(NINESTAR_WORDS, lang)
  const sections: ReadingSection[] = []
  const h = STARS[c.honmei]
  const ht = w.starText[c.honmei]
  const g = STARS[c.getsumei]
  const name = (s: Star) => starName(s, w)

  sections.push({
    id: 'core',
    title: w.core.title,
    native: '本命星 · 月命星',
    paragraphs: [
      w.core.main({ year: c.solarYear, star: name(c.honmei), element: w.element[h.element], trigram: h.trigram, home: w.palace[h.home], image: ht.image }),
      w.core.month({ star: name(c.getsumei), element: w.element[g.element] }),
      w.core.day(name(c.nichimei)),
    ],
    tone: 'favourable',
    plainTitle: w.core.plainTitle,
    plain: [
      w.core.plainMain({ number: w.numberWord[c.honmei], name: w.starEn[c.honmei], image: ht.image }),
      w.core.plainMonth({ number: w.numberWord[c.getsumei], name: w.starEn[c.getsumei] }),
    ],
  })

  sections.push({
    id: 'character',
    title: w.character.title,
    native: '性格',
    paragraphs: [
      w.character.as(h.ja, ht.nature),
      w.character.strengths(ht.strengths),
      w.character.watch(ht.watch),
      w.character.inner(g.ja, w.natureBrief(c.getsumei)),
      ...(c.keisha ? [w.character.tilt({ palace: w.palace[c.keisha], ja: PALACE_JA[c.keisha], text: w.keisha[c.keisha] })] : [w.character.noTilt]),
    ],
    plainTitle: w.character.plainTitle,
    plain: [
      w.character.plainNature(ht.nature),
      w.character.plainStrengths(ht.strengths, ht.watch),
      c.keisha ? w.character.plainDeep(w.character.keishaPlain(w.keisha[c.keisha])) : w.character.plainDeepNature(w.natureBrief(c.getsumei)),
    ],
  })

  sections.push({
    id: 'life',
    title: w.life.title,
    native: '仕事 · 恋愛 · 健康',
    paragraphs: [w.life.work(ht.work), w.life.love(ht.love), w.life.body(h.ja, ht.body)],
    plainTitle: w.life.plainTitle,
    plain: [w.life.plainWork(ht.work), w.life.plainLove(ht.love), w.life.plainBody(ht.body)],
  })

  const rel = ([1, 2, 3, 4, 5, 6, 7, 8, 9] as Star[]).map((s) => ({ s, r: relation(c.honmei, s) }))
  const by = (k: string) => rel.filter((x) => x.r === k).map((x) => STARS[x.s].ja)
  const en = (k: string) => rel.filter((x) => x.r === k).map((x) => w.starEn[x.s])
  sections.push({
    id: 'compat',
    title: w.compat.title,
    native: '相性',
    paragraphs: [
      w.compat.p1({ feeds: w.list(by('supports-you')), same: w.list(by('same')) }),
      w.compat.p2({ youFeed: w.list(by('you-support')), control: w.list([...by('you-control'), ...by('controls-you')]) }),
    ],
    bullets: rel.map((x) => w.compat.bullet(name(x.s), w.relation[x.r])),
    plainTitle: w.compat.plainTitle,
    plain: [
      w.compat.plain1({ feeds: w.list(en('supports-you')), same: w.list(en('same')) }),
      w.compat.plain2({ youFeed: w.list(en('you-support')), control: w.list([...en('you-control'), ...en('controls-you')]) }),
    ],
  })

  const now = solarYearMonth(today.getTime())
  for (const y of [now.year, now.year + 1]) {
    const p = yearPeriod(c, y)
    const d = dirSummary(p.dirs, w)
    const thisYear = y === now.year
    sections.push({
      id: thisYear ? 'year' : 'nextyear',
      title: w.year.title(thisYear, y),
      native: `${y}年 · ${STARS[p.center].ja}年`,
      tone: PALACE_TONE[p.mine],
      paragraphs: [w.year.p1({ y, centre: name(p.center), palaceName: w.palaceTheme[p.mine].name, palaceText: w.palaceTheme[p.mine].text }), w.year.dirs(d)],
      plainTitle: w.year.plainTitle(thisYear),
      plain: [w.year.plain1({ y, short: w.periodPlain[p.mine].short, text: w.periodPlain[p.mine].text }), w.year.plain2(d)],
    })
  }

  const months: string[] = []
  const tones: { start: string; palace: Palace }[] = []
  for (let i = 0; i < 12; i++) {
    const m = ((now.month - 1 + i) % 12) + 1
    const y = now.year + Math.floor((now.month - 1 + i) / 12)
    const p = monthPeriod(c, y, m)
    const d = dirSummary(p.dirs, w)
    const gy = m === 12 ? y + 1 : y
    tones.push({ start: w.monthStart(SOLAR_MONTH_START[m - 1], gy), palace: p.mine })
    months.push(
      w.months.bullet({
        start: w.monthStartShort(SOLAR_MONTH_START[m - 1], gy),
        branch: p.branch,
        centre: STARS[p.center].ja,
        palace: w.palaceShort(p.mine),
        text: w.palaceBrief(p.mine),
        best: d.best,
        good: d.good,
      }),
    )
  }
  const at = (f: (pl: Palace) => boolean) => tones.filter((t) => f(t.palace)).map((t) => t.start)
  const bright = at((pl) => PALACE_TONE[pl] === 'favourable')
  const low = at((pl) => pl === 'N')
  const turn = at((pl) => pl === 'C')
  sections.push({
    id: 'months',
    title: w.months.title,
    native: '月運',
    paragraphs: [w.months.intro],
    bullets: months,
    plainTitle: w.months.plainTitle,
    plain: [w.months.plainIntro(bright), ...(low.length ? [w.months.plainLow(low)] : []), ...(turn.length ? [w.months.plainTurn(turn)] : [])],
  })

  const yp = yearPeriod(c, now.year)
  const bestDir = yp.dirs.find((d) => d.status === 'best') ?? yp.dirs.find((d) => d.status === 'good')
  const dir = bestDir ? w.palace[bestDir.palace] : null
  sections.push({
    id: 'advice',
    title: w.advice.title,
    native: '開運',
    paragraphs: [w.advice.colour(w.colour[c.honmei], w.palace[h.home]), w.advice.trip(dir), w.advice.moving, w.advice.measure],
    plainTitle: w.advice.plainTitle,
    plain: [w.advice.plainColour(w.colour[c.honmei], w.homeSpot(w.palace[h.home])), w.advice.plainTrip(dir), w.advice.plainMoving],
  })

  const headline = w.headline({ ja: h.ja, en: w.starEn[c.honmei], month: g.ja, tilt: c.keisha ? PALACE_JA[c.keisha] : null, palace: w.palaceShort(yp.mine) })
  const plainHeadline = w.plainHeadline(w.natureBrief(c.honmei), w.periodPlain[yp.mine].short)
  return { system: 'ninestar', headline, plainHeadline, sections }
}

export function nineStarText(c: NineStarChart, name?: string, today: Date = new Date()): string {
  const now = solarYearMonth(today.getTime())
  const lines = [`Nine Star Ki (九星気学) profile${name ? ` for ${name}` : ''}`]
  lines.push(`Main star 本命星: ${starName(c.honmei)} (birth solar year ${c.solarYear})`)
  lines.push(`Month star 月命星: ${starName(c.getsumei)}`)
  lines.push(`Day star 日命星: ${starName(c.nichimei)}`)
  if (c.keisha) lines.push(`Tilt palace 傾斜宮: ${PALACE_JA[c.keisha]} (${PALACE_EN[c.keisha]})`)
  lines.push(`Birth month board: ${FLIGHT.map((p) => `${p} ${c.monthBoard[p]}`).join(', ')}`)
  for (const y of [now.year, now.year + 1]) {
    const p = yearPeriod(c, y)
    const d = dirSummary(p.dirs)
    lines.push(`Year from 4 Feb ${y}: centre ${STARS[p.center].ja}, my star in ${PALACE_EN[p.mine]}; best ${list(d.best) || 'none'}; good ${list(d.good) || 'none'}; avoid ${list(d.bad)}`)
  }
  for (let i = 0; i < 6; i++) {
    const m = ((now.month - 1 + i) % 12) + 1
    const y = now.year + Math.floor((now.month - 1 + i) / 12)
    const p = monthPeriod(c, y, m)
    const d = dirSummary(p.dirs)
    lines.push(`Month ${p.branch} (from ${SOLAR_MONTH_START[m - 1]}): centre ${STARS[p.center].ja}, my star in ${PALACE_EN[p.mine]}; best ${list(d.best) || 'none'}; avoid ${list(d.bad)}`)
  }
  return lines.join('\n')
}
