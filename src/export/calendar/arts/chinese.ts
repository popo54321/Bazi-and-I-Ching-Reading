// Calendar export for the Chinese arts: Bazi with the Chinese almanac and Flying Stars. Zi Wei Dou
// Shu's section is in src/arts/ziwei/export.ts.
import { almanacFor, enActivity, OFFICER_EN } from '../../../calendar/almanac'
import { getCalendar, type CalendarDay } from '../../../calendar/days'
import { zoneOffsetMinutes, localToUtc } from '../../../chart/engine/time'
import { toExportChart } from '../../../chart/engine/toExport'
import { baziReading } from '../../../reading/baziReading'
import { assessPillar, type FlowAssessment } from '../../../shared/flow'
import { TEN_GOD_EN, pillarText } from '../../../core/ganzhi'
import { formatChartForClaude } from '../../formatForClaude'
import { ACTIVITY_EN as FS_ACTIVITY, fsMonth, type Activity, type FsDay } from '../../../systems/flyingstars/calendarDays'
import { BAD_MANSIONS, BRANCH_ANIMAL, BRANCHES, GOOD_MANSIONS, kuaProfile, monthOverlay, yearOverlay, type Overlay, type Palace } from '../../../systems/flyingstars/flyingstars'
import { homeChart } from '../../../systems/flyingstars/home'
import { flyingStarsReading, flyingStarsText } from '../../../systems/flyingstars/reading'
import { MANSION_TEXT, OFFICER_TEXT, PALACE_EN, STAR_FS } from '../../../systems/flyingstars/texts'
import { solarYearMonth } from '../../../core/luoshu'
import { byMonths, cached, offsetLabel, type ExportCtx, type ExportPerson } from '../context'
import { dashList as list } from '../../../core/text'
import { WEEKDAY, type DayRef } from '../range'
import { isoOf } from '../../../core/time'
import type { ArtExport } from './types'

const pillarsOf = (p: ExportPerson) => p.chart.pillars.map((x) => ({ key: x.key, stem: x.stem, branch: x.branch }))
const flow = (p: ExportPerson, stem: string, branch: string): FlowAssessment => assessPillar(stem as never, branch as never, pillarsOf(p), p.chart.analysis.strength)
const flowShort = (a: FlowAssessment) => `${a.verdict} (${a.stemTenGod} ${TEN_GOD_EN[a.stemTenGod]} / ${a.branchTenGod} ${TEN_GOD_EN[a.branchTenGod]}${a.relations.length ? `; ${a.relations.map((r) => `${r.zh} ${r.with.join('+')}`).join(', ')}` : ''})`
const wd = (d: DayRef) => `${d.iso} ${WEEKDAY[d.weekday]}`
const utcHours = (ctx: ExportCtx) => zoneOffsetMinutes(ctx.place.timeZone, Date.UTC(ctx.from.year, ctx.from.month - 1, ctx.from.day, 12)) / 60

/** The Chinese calendar days of the range, for the place's UTC offset (solar-term times). */
function chineseDays(ctx: ExportCtx): Map<string, CalendarDay> {
  const off = utcHours(ctx)
  return byMonths(ctx, (y, m) => getCalendar(y, { utcOffset: off, month: m }), (d) => d.date)
}

// ---------- Bazi with the Chinese almanac ----------

export const baziExport: ArtExport = {
  id: 'bazi',
  title: 'Bazi 八字 with the Chinese almanac 通勝',
  school: (p) =>
    `Ziping (子平) school; the year starts at 立春 (Start of Spring) and each month at its exact 節 solar term; the day changes at ${p.chart.input.ziHourRule === 'next-day' ? '23:00 (the 子 hour starts the next day)' : 'midnight (late 子 hour kept on the same day)'}; birth pillars from ${p.chart.input.useTrueSolarTime ? 'true solar time' : 'clock time'}; almanac (宜/忌, officers, gods, mansions) as lunar-typescript gives it.`,
  timing: (ctx) => `Day pillars and the almanac follow the calendar date. Solar-term times are local time in ${ctx.place.timeZone} (${offsetLabel(ctx.place.timeZone, Date.UTC(ctx.from.year, ctx.from.month - 1, ctx.from.day, 12))}). 黃道 (Yellow Path) hours are given by branch: 子 23–01, 丑 01–03, 寅 03–05, 卯 05–07, 辰 07–09, 巳 09–11, 午 11–13, 未 13–15, 申 15–17, 酉 17–19, 戌 19–21, 亥 21–23.`,
  profile: (p, today) => {
    const full = formatChartForClaude(toExportChart(p.chart, { name: p.name, latitude: p.chart.input.latitude }), { asOf: today })
    const a = full.indexOf('## My Bazi chart')
    const b = full.indexOf('### Machine-readable data')
    return full
      .slice(a < 0 ? 0 : a, b < 0 ? undefined : b)
      .replace('## My Bazi chart\n\n', '')
      .trim()
  },
  reading: (p) => baziReading(p.chart),
  periods: (ctx) => {
    const p = ctx.person
    const out: string[] = []
    const { luck } = p.chart
    const fromY = ctx.from.year
    const toY = ctx.to.year
    for (const l of luck.pillars) {
      if (l.endYear < fromY || l.startYear > toY) continue
      const a = flow(p, l.stem, l.branch)
      out.push(`Luck pillar 大運 ${l.stem}${l.branch} from ${isoOf({ year: l.startYear, month: luck.startDate.month, day: luck.startDate.day })} to ${isoOf({ year: l.endYear + 1, month: luck.startDate.month, day: luck.startDate.day })} (age ${l.startAge}): ${flowShort(a)}`)
    }
    const days = [...chineseDays(ctx).values()].filter((d) => d.date >= isoOf(ctx.from) && d.date <= isoOf(ctx.to))
    if (!days.length) return out
    const seenY = new Set<string>()
    const addYear = (y: string, since: string) => {
      if (seenY.has(y)) return
      seenY.add(y)
      out.push(`Year pillar 流年 ${y} ${since}: ${flowShort(flow(p, y[0], y[1]))}`)
    }
    const first = days[0]
    addYear(pillarText(first.year), 'in force at the start')
    out.push(`Month pillar 流月 ${pillarText(first.month)} in force at the start: ${flowShort(flow(p, first.month.stem, first.month.branch))}`)
    for (const d of days) {
      if (!d.monthChange) continue
      addYear(pillarText(d.monthChange.year), `from ${d.date} ${d.monthChange.at.slice(-5)}`)
      out.push(`Month pillar 流月 ${pillarText(d.monthChange.month)} from ${d.date} ${d.monthChange.at.slice(-5)}: ${flowShort(flow(p, d.monthChange.month.stem, d.monthChange.month.branch))}`)
    }
    return out
  },
  dayFields: 'date weekday | day pillar (納音) | month pillar | lunar date | 建除 officer | 黃道/黑道 day and its god | 28 mansion (lucky + / unlucky -) | clash and 煞 direction | 宜 suitable | 忌 avoid | 黃道 hours | solar term | for you (verdict; day stem / branch Ten Gods; links to your pillars)',
  days: (ctx, state) => {
    const cal = chineseDays(ctx)
    const terms = (state.terms ??= new Set<string>()) as Set<string>
    return ctx.days.map((d) => {
      const c = cal.get(d.iso)
      if (!c) return `${wd(d)} | outside the calendar's range`
      const a = almanacFor(d.year, d.month, d.day)
      a.yi.forEach((x) => terms.add(x))
      a.ji.forEach((x) => terms.add(x))
      const month = c.monthChange ? `${pillarText(c.month)}→${pillarText(c.monthChange.month)} ${c.monthChange.at.slice(-5)}` : pillarText(c.month)
      const lucky = a.hours.filter((h) => h.lucky).map((h) => h.branch).join('')
      return [
        wd(d),
        `${pillarText(c.day)} (${c.naYin})`,
        month,
        `${c.lunar.leap ? '闰' : ''}${c.lunar.month}月${c.lunar.day}`,
        `${a.officer} ${a.officerEn}`,
        `${a.yellowPath ? '黃道' : '黑道'} ${a.god}`,
        `${a.mansion}${a.mansionLucky ? '+' : '-'}`,
        `冲${c.clash} 煞${a.shaDirection}`,
        `宜 ${list(a.yi, ' ')}`,
        `忌 ${list(a.ji, ' ')}`,
        lucky,
        list(c.terms.map((t) => `${t.zh} ${t.en} ${t.time.slice(-5)}`)),
        flowShort(flow(ctx.person, c.day.stem, c.day.branch)),
      ].join(' | ')
    })
  },
  notes: (_ctx, state) => {
    const terms = [...((state.terms as Set<string>) ?? [])].sort()
    const officers = Object.entries(OFFICER_EN).map(([k, v]) => `${k} ${v.en}`).join(', ')
    return [
      `Almanac words used above: ${terms.map((t) => `${t} ${enActivity(t)}`).join('; ')}.`,
      `建除 officers: ${officers}.`,
      'Verdicts weigh the day pillar\'s elements against your useful elements and its clashes and combinations with your pillars (the same rule as the app\'s luck and year tables).',
    ]
  },
}

// ---------- Feng shui Flying Stars ----------

const kuaOf = (p: ExportPerson) => cached(p.chart, 'kua', () => kuaProfile(solarYearMonth(p.chart.utcMillis).year, p.chart.input.gender))
const ACTS: Activity[] = ['move', 'renovate', 'start']
const overlayText = (o: Overlay, year: boolean) =>
  `centre ${o.center} ${STAR_FS[o.center].zh}; 五黃 ${PALACE_EN[o.afflictions.five]}, 二黑 ${PALACE_EN[o.afflictions.two]}; ${year ? `太歲 ${o.afflictions.taiSui.zh}, 歲破` : '月破'} ${o.afflictions.breaker.zh}; 三煞 ${PALACE_EN[o.afflictions.sanSha.palace]} (${o.afflictions.sanSha.mountains})`

export const flyingStarsExport: ArtExport = {
  id: 'flyingstars',
  title: 'Feng shui Flying Stars 玄空飛星',
  school: () => 'Shen school (沈氏玄空) for the stars, with replacement charts (替卦) past 4.5° from a mountain\'s middle; Eight Mansions (八宅) for the Gua number (Gua 5 counts as 2 for men, 8 for women); years from 立春, months from the 節 solar terms; the daily star (日家紫白) switches at the 甲子 day nearest each solstice.',
  timing: () => 'Day lines follow the calendar date; year and month charts change at the 節 solar terms (around the 4th to 8th of each month).',
  profile: (p, today) => flyingStarsText({ kua: kuaOf(p), homes: p.homes ?? [], today }, p.name),
  reading: (p, today) => flyingStarsReading({ kua: kuaOf(p), homes: p.homes ?? [], today }),
  periods: (ctx) => {
    const kua = kuaOf(ctx.person)
    const out: string[] = []
    const seenY = new Set<number>()
    const seenM = new Set<string>()
    for (const d of ctx.days) {
      const s = solarYearMonth(localToUtc({ year: d.year, month: d.month, day: d.day, hour: 12, minute: 0 }, 'Asia/Shanghai'))
      if (!seenY.has(s.year)) {
        seenY.add(s.year)
        out.push(`Year from 立春 ${s.year} (${s.yearBranch}, ${BRANCH_ANIMAL[BRANCHES.indexOf(s.yearBranch)]}): ${overlayText(yearOverlay(s.year), true)}`)
      }
      const k = `${s.year}-${s.month}`
      if (seenM.has(k)) continue
      seenM.add(k)
      const y = yearOverlay(s.year)
      const m = monthOverlay(s.year, s.month)
      const hit = (pl: Palace) => [y.afflictions.five, y.afflictions.sanSha.palace, m.afflictions.five, m.afflictions.two, m.afflictions.sanSha.palace].includes(pl)
      const clear = GOOD_MANSIONS.filter((g) => !hit(kua.dirs[g])).map((g) => `${MANSION_TEXT[g].zh} ${PALACE_EN[kua.dirs[g]]}`)
      out.push(`Month ${s.monthBranch} (in force on ${d.iso}): ${overlayText(m, false)}; your good Gua directions free of the year and month afflictions: ${list(clear)}`)
      for (const h of ctx.person.homes ?? []) {
        const c = homeChart(h)
        const at = (pl: Palace) => (pl === 'C' ? 'centre' : `${PALACE_EN[pl]} (natal ${c.mountainStars[pl]}/${c.facingStars[pl]})`)
        out.push(`  Home "${h.name}": yearly 5 at ${at(y.afflictions.five)}, monthly 5 at ${at(m.afflictions.five)}, monthly 2 at ${at(m.afflictions.two)}`)
      }
    }
    out.push(`Your Gua ${kua.kua} directions: good ${GOOD_MANSIONS.map((g) => `${MANSION_TEXT[g].zh} ${PALACE_EN[kua.dirs[g]]}`).join(', ')}; bad ${BAD_MANSIONS.map((g) => `${MANSION_TEXT[g].zh} ${PALACE_EN[kua.dirs[g]]}`).join(', ')}`)
    return out
  },
  dayFields: 'date weekday | day stem-branch | daily star in the centre | 建除 officer | moving house / building work / starting work (good, avoid or -) | animal the day clashes | clashes your birth animal?',
  days: (ctx) => {
    const all: Map<string, FsDay> = byMonths(ctx, fsMonth, (f) => isoOf(f.date))
    const yb = solarYearMonth(ctx.person.chart.utcMillis).yearBranch
    return ctx.days.map((d) => {
      const f = all.get(d.iso)!
      const v = (a: Activity) => {
        const x = f.verdicts[a]
        return `${FS_ACTIVITY[a].split(' ')[0].toLowerCase()} ${x.verdict === 'good' ? 'good' : x.verdict === 'bad' ? 'avoid' : '-'}`
      }
      return [
        wd(d),
        f.ganzhi,
        `${f.star} ${STAR_FS[f.star].zh}`,
        `${f.officer} ${OFFICER_TEXT[f.officer]?.en ?? ''}`.trim(),
        ACTS.map(v).join(', '),
        `${BRANCH_ANIMAL[BRANCHES.indexOf(f.clash)]} (${f.clash})`,
        f.clash === yb ? 'yes, avoid big steps' : 'no',
      ].join(' | ')
    })
  },
}

