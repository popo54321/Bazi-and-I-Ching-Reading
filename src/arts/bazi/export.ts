// Bazi's section of the calendar export: the Bazi chart with the Chinese almanac. Zi Wei Dou Shu's
// section is in src/arts/ziwei/export.ts and Flying Stars' in src/arts/flyingstars/export.ts.
import { almanacFor, enActivity, OFFICER_EN } from '../../core/almanac/almanac.ts'
import { getCalendar, type CalendarDay } from '../../core/almanac/days.ts'
import { zoneOffsetMinutes } from '../../chart/engine/time.ts'
import { toExportChart } from '../../chart/engine/toExport.ts'
import { baziReading } from './reading.ts'
import { assessPillar, type FlowAssessment } from './flow.ts'
import { TEN_GOD_EN, pillarText } from '../../core/ganzhi/index.ts'
import { formatChartForClaude } from './claude/formatForClaude.ts'
import { byMonths, offsetLabel, type ExportCtx, type ExportPerson } from '../../export/calendar/context.ts'
import { dashList as list } from '../../core/text/index.ts'
import { WEEKDAY, type DayRef } from '../../export/calendar/range.ts'
import { isoOf } from '../../core/time/index.ts'
import type { ArtExport } from '../../export/calendar/arts/types.ts'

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
