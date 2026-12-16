// Flying Stars feng shui's section of the calendar export: the year and month charts, the
// person's Gua directions, their homes and the daily star with the almanac's verdicts.
import { localToUtc } from '../../chart/engine/time.ts'
import { byMonths, cached, type ExportPerson } from '../../export/calendar/context.ts'
import { WEEKDAY, type DayRef } from '../../export/calendar/range.ts'
import type { ArtExport } from '../../export/calendar/arts/types.ts'
import { solarYearMonth } from '../../core/luoshu/index.ts'
import { dashList as list } from '../../core/text/index.ts'
import { isoOf } from '../../core/time/index.ts'
import { ACTIVITY_EN as FS_ACTIVITY, fsMonth, type Activity, type FsDay } from './calendarDays.ts'
import { BAD_MANSIONS, BRANCH_ANIMAL, BRANCHES, GOOD_MANSIONS, kuaProfile, monthOverlay, yearOverlay, type Overlay, type Palace } from './flyingstars.ts'
import { homeChart } from './home.ts'
import { flyingStarsReading, flyingStarsText } from './reading.ts'
import { MANSION_TEXT, OFFICER_TEXT, PALACE_EN, STAR_FS } from './texts.ts'

const wd = (d: DayRef) => `${d.iso} ${WEEKDAY[d.weekday]}`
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

