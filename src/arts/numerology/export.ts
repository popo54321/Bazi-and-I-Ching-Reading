// Numerology's section of the calendar export.
import { byMonths, cached, type ExportPerson } from '../../export/calendar/context.ts'
import { WEEKDAY, monthsOf, type DayRef } from '../../export/calendar/range.ts'
import type { ArtExport } from '../../export/calendar/arts/types.ts'
import { isoOf } from '../../core/time/index.ts'
import { numerologyMonth, type NumDay } from './calendarDays.ts'
import { ageOn, cycleAt, cycleLabel, dateNumbers, label, personalMonth, personalYear, universalMonth, universalYear, type DateNumbers } from './numerology.ts'
import { numerologyChart, numerologyReading, numerologyText } from './reading.ts'
import { DAY_SUITS, PERSONAL_MONTH, PERSONAL_YEAR, THEME } from './texts.ts'

const wd = (d: DayRef) => `${d.iso} ${WEEKDAY[d.weekday]}`

const nums = (p: ExportPerson): DateNumbers => cached(p.chart, 'numerology', () => dateNumbers(p.chart.input.date))
const numChart = (p: ExportPerson, today: Date) => numerologyChart(p.chart, { ...p.names, birth: p.names?.birth ?? p.name }, today)

export const numerologyExport: ArtExport = {
  id: 'numerology',
  title: 'Numerology',
  school: () => 'Pythagorean numerology by Hans Decoz\'s method: month, day and year reduced separately; masters 11, 22 and 33 kept; karmic debts 13, 14, 16 and 19; the Personal Year runs 1 January to 31 December; Chaldean numbers by Cheiro\'s table; Thai เลขศาสตร์ by the common letter table.',
  timing: () => 'Calendar dates only: numerology has no time of day.',
  profile: (p, today) => numerologyText(numChart(p, today), p.name),
  reading: (p, today) => numerologyReading(numChart(p, today)),
  periods: (ctx) => {
    const dn = nums(ctx.person)
    const birth = dn.birth
    const out: string[] = []
    const ages = new Set([ageOn(birth, ctx.from), ageOn(birth, ctx.to)])
    for (const age of ages) {
      const pi = cycleAt(dn.pinnacles, age)
      const ci = cycleAt(dn.challenges, age)
      const p = dn.pinnacles[pi]
      out.push(`At age ${age}: Pinnacle ${pi + 1} = ${label(p.number)} (ages ${p.from}${p.to === null ? ' on' : `–${p.to}`}), Challenge ${ci + 1} = ${dn.challenges[ci].number.value}`)
    }
    for (let y = ctx.from.year; y <= ctx.to.year; y++) {
      const py = personalYear(birth, y)
      out.push(`${y}: Personal Year ${cycleLabel(py)} (${PERSONAL_YEAR[py.value].theme}); Universal Year ${cycleLabel(universalYear(y))}`)
    }
    for (const { year, month } of monthsOf(ctx.from, ctx.to)) {
      const pm = personalMonth(birth, year, month)
      out.push(`${year}-${String(month).padStart(2, '0')}: Personal Month ${cycleLabel(pm)} (${PERSONAL_MONTH[pm.value]}); Universal Month ${cycleLabel(universalMonth(year, month))}`)
    }
    return out
  },
  dayFields: 'date weekday | Universal Day | Personal Day | how the day meets your Life Path (mine = your own number, good = same family, test = your current Challenge, neutral) | Personal Day theme | suits / less good for',
  days: (ctx) => {
    const dn = nums(ctx.person)
    const all: Map<string, NumDay> = byMonths(ctx, (y, m) => numerologyMonth(y, m, { birth: dn.birth, date: dn }), (x) => isoOf(x.date))
    return ctx.days.map((d) => {
      const x = all.get(d.iso)!
      const pd = x.pd!
      return [wd(d), cycleLabel(x.ud), cycleLabel(pd), x.feel, THEME[pd.value], `suits ${DAY_SUITS[pd.value].suits}; less good for ${DAY_SUITS[pd.value].avoid}`].join(' | ')
    })
  },
}
