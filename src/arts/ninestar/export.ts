// Nine Star Ki's section of the calendar export, with the Japanese almanac.
import { localToUtc } from '../../chart/engine/time.ts'
import { byMonths, cached, type ExportPerson } from '../../export/calendar/context.ts'
import { WEEKDAY, type DayRef } from '../../export/calendar/range.ts'
import type { ArtExport } from '../../export/calendar/arts/types.ts'
import { dashList as list } from '../../core/text/index.ts'
import { isoOf } from '../../core/time/index.ts'
import { dayDirections, monthPeriod, nineStarChart, nineStarMonth, PALACE_EN, relation, solarYearMonth, yearPeriod, type DayInfo, type DirectionInfo, type NineStarChart, type Period } from './ninestar.ts'
import { nineStarReading, nineStarText, starName } from './reading.ts'
import { MARK_TEXT, PALACE_THEME, ROKUYO_TEXT } from './texts.ts'

const wd = (d: DayRef) => `${d.iso} ${WEEKDAY[d.weekday]}`
const noonIn = (d: DayRef, tz: string) => localToUtc({ year: d.year, month: d.month, day: d.day, hour: 12, minute: 0 }, tz)

const ns = (p: ExportPerson): NineStarChart => cached(p.chart, 'ninestar', () => nineStarChart(p.chart))
const dirLine = (dirs: DirectionInfo[]) => {
  const pick = (s: DirectionInfo['status']) => dirs.filter((d) => d.status === s).map((d) => PALACE_EN[d.palace])
  return `best ${list(pick('best'))}; good ${list(pick('good'))}; avoid ${list(pick('bad'))}`
}
const periodLine = (p: Period) => `centre ${starName(p.center)}; your star in ${PALACE_THEME[p.mine].name}; directions: ${dirLine(p.dirs)}`

export const nineStarExport: ArtExport = {
  id: 'ninestar',
  title: 'Nine Star Ki 九星気学 with the Japanese almanac 暦',
  school: () => 'Modern Nine Star Ki (九星気学, as set by Sonoda Shinjirō): years from 立春 and months from the 節 solar terms; day stars switch at the 甲子 day nearest each solstice (no special rule for the rare 240-day gap); 六曜 from the lunar date; 天赦日, 一粒万倍日, 不成就日, 寅の日, 巳の日 and 三隣亡 by the usual almanac tables.',
  timing: () => 'Day lines follow the calendar date (Japanese almanac days, midnight to midnight). Year and month boards change at the 節 solar terms.',
  profile: (p, today) => nineStarText(ns(p), p.name, today),
  reading: (p) => nineStarReading(ns(p)),
  periods: (ctx) => {
    const c = ns(ctx.person)
    const out: string[] = []
    const seenY = new Set<number>()
    const seenM = new Set<string>()
    for (const d of ctx.days) {
      const s = solarYearMonth(noonIn(d, 'Asia/Tokyo'))
      if (!seenY.has(s.year)) {
        seenY.add(s.year)
        out.push(`Year from 立春 ${s.year} (${s.yearBranch}): ${periodLine(yearPeriod(c, s.year))}`)
      }
      const k = `${s.year}-${s.month}`
      if (seenM.has(k)) continue
      seenM.add(k)
      out.push(`Month ${s.monthBranch} (in force on ${d.iso}): ${periodLine(monthPeriod(c, s.year, s.month))}`)
    }
    return out
  },
  dayFields: 'date weekday | day stem-branch | lunar month/day | 六曜 | day star | special days | day star against your main star | your day directions (for short trips and errands)',
  days: (ctx) => {
    const c = ns(ctx.person)
    const all: Map<string, DayInfo> = byMonths(ctx, nineStarMonth, (x) => isoOf(x.date))
    return ctx.days.map((d) => {
      const x = all.get(d.iso)!
      return [
        wd(d),
        x.ganzhi,
        `${x.lunar.month}/${x.lunar.day}`,
        `${x.rokuyo} ${ROKUYO_TEXT[x.rokuyo].en}`,
        starName(x.star),
        list(x.marks.map((m) => `${m} ${MARK_TEXT[m].en} (${MARK_TEXT[m].good ? 'good' : 'bad'})`)),
        relation(c.honmei, x.star),
        dirLine(dayDirections(c, x)),
      ].join(' | ')
    })
  },
  notes: () => [`六曜: ${Object.entries(ROKUYO_TEXT).map(([k, v]) => `${k} ${v.en}: ${v.text}`).join('; ')}.`, 'Relations: same, supports-you and you-support are easy; you-control is workable; controls-you is the hard one.'],
}
