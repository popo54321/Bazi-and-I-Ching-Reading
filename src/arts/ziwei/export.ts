// Zi Wei Dou Shu's section of the calendar export (src/export/calendar): the chart and reading,
// the periods in force (大限, 流年, 小限 and each 流月) and one line per day (流日 and the day's 四化).
import { SCHOOL_NOTE, ziweiReading, ziweiText } from './reading.ts'
import { HUA_TEXT, PALACE_TEXT } from './texts.ts'
import { lunarOf, ziweiChart, type ZiweiChart } from './chart.ts'
import { flowMonth, periodFor, type FlowDay } from './flow.ts'
import { byMonths, cached, type ExportPerson } from '../../export/calendar/context.ts'
import { WEEKDAY, type DayRef } from '../../export/calendar/range.ts'
import { isoOf } from '../../core/time/index.ts'
import type { ArtExport } from '../../export/calendar/arts/types.ts'

const wd = (d: DayRef) => `${d.iso} ${WEEKDAY[d.weekday]}`

const zw = (p: ExportPerson): ZiweiChart | null => cached(p.chart, 'ziwei', () => ziweiChart(p.chart))
const palaceName = (c: ZiweiChart, pos: number) => `${c.palaces[pos].name} ${PALACE_TEXT[c.palaces[pos].name].en} (${c.palaces[pos].branch})`

export const ziweiExport: ArtExport = {
  id: 'ziwei',
  title: 'Zi Wei Dou Shu 紫微斗數',
  school: () => `${SCHOOL_NOTE} Ages are nominal (虛歲); 流月 by the 斗君 rule; 流日 counted from the month palace.`,
  timing: () => 'Day lines follow the calendar date and the Chinese lunar date (lunar-typescript, Beijing time).',
  profile: (p, today) => {
    const c = zw(p)
    return c ? ziweiText(c, p.name, today) : 'Zi Wei Dou Shu needs a birth time; none was given, so this art is left out.'
  },
  reading: (p, today) => {
    const c = zw(p)
    return c ? ziweiReading(c, today) : null
  },
  periods: (ctx) => {
    const c = zw(ctx.person)
    if (!c) return []
    const out: string[] = []
    const y0 = lunarOf(ctx.from.year, ctx.from.month, ctx.from.day).year
    const y1 = lunarOf(ctx.to.year, ctx.to.month, ctx.to.day).year
    for (let y = y0; y <= y1; y++) {
      const per = periodFor(c, y)
      const dec = per.decade ? `${per.decade.childhood ? '童限' : '大限'} ${palaceName(c, per.decade.pos)}${per.decade.start ? ` (ages ${per.decade.start}–${per.decade.end})` : ''}` : '大限 -'
      out.push(
        `Lunar year ${y} ${per.yearStem}${per.yearBranch} (age ${per.age}): ${dec}; 流年 ${palaceName(c, per.year)}; 小限 ${per.minor != null ? palaceName(c, per.minor) : '-'}; year 四化 ${per.yearHua.map((h) => `${h.star}化${h.hua} in ${h.pos >= 0 ? c.palaces[h.pos].name : 'not in chart'}`).join(', ')}`,
      )
    }
    // 流月: one line per lunar month met in the range.
    const seen = new Set<string>()
    const all = byMonths(ctx, (y, m) => flowMonth(c, y, m), (f) => isoOf(f.date))
    for (const d of ctx.days) {
      const f = all.get(d.iso)!
      const k = `${f.lunar.year}-${f.lunar.isLeap ? 'L' : ''}${f.lunar.month}`
      if (seen.has(k)) continue
      seen.add(k)
      out.push(`流月 lunar ${f.lunar.isLeap ? 'leap ' : ''}month ${f.lunar.month} (in force on ${d.iso}${f.lunar.day > 1 ? `, began ${f.lunar.day - 1} days before` : ''}): ${palaceName(c, f.monthPos)}`)
    }
    return out
  },
  dayFields: 'date weekday | day stem-branch | lunar month/day | 流日 day palace | 流月 month palace | day-stem 四化 (star, transformation, natal palace) | tone and why',
  days: (ctx) => {
    const c = zw(ctx.person)
    if (!c) return []
    const all: Map<string, FlowDay> = byMonths(ctx, (y, m) => flowMonth(c, y, m), (f) => isoOf(f.date))
    return ctx.days.map((d) => {
      const f = all.get(d.iso)!
      return [
        wd(d),
        `${f.dayStem}${f.dayBranch}`,
        `${f.lunar.isLeap ? 'leap ' : ''}${f.lunar.month}/${f.lunar.day}`,
        palaceName(c, f.dayPos),
        palaceName(c, f.monthPos),
        f.hua.map((h) => `${h.star}化${h.hua} ${HUA_TEXT[h.hua].short}→${h.pos >= 0 ? c.palaces[h.pos].name : '-'}`).join(', '),
        `${f.feel}${f.reasons.length ? `: ${f.reasons.join('; ')}` : ''}`,
      ].join(' | ')
    })
  },
}
