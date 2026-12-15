import { computeChart, type ChartInput, type ChartResult } from '../chart/engine/chart'
import { formToInput, type FormState } from '../chart/formState'
import { BRANCH_INFO } from '../shared/ganzhi'
import type { ZiHourRule } from '../shared/settings'

export function personInput(form: FormState, ziHourRule: ZiHourRule): ChartInput {
  return formToInput({ ...form, ziHourRule })
}

export function chartFor(form: FormState, ziHourRule: ZiHourRule): { chart?: ChartResult; input?: ChartInput; error?: string } {
  try {
    const input = personInput(form, ziHourRule)
    return { chart: computeChart(input), input }
  } catch (e) {
    return { error: (e as Error).message }
  }
}

const HOUR_RANGE: Record<string, string> = {
  子: '23:00 to 01:00', 丑: '01:00 to 03:00', 寅: '03:00 to 05:00', 卯: '05:00 to 07:00', 辰: '07:00 to 09:00', 巳: '09:00 to 11:00',
  午: '11:00 to 13:00', 未: '13:00 to 15:00', 申: '15:00 to 17:00', 酉: '17:00 to 19:00', 戌: '19:00 to 21:00', 亥: '21:00 to 23:00',
}
const pad = (n: number) => String(n).padStart(2, '0')
const hhmm = (h: number, m: number) => `${pad(h)}:${pad(m)}`
const pillarText = (c: ChartResult, k: 'day' | 'hour') => {
  const p = c.pillars.find((x) => x.key === k)
  return p ? `${p.stem}${p.branch}` : ''
}

/** Plain-English notes on whether sun time and the 23:00 rule change this birth's chart. */
export function timeNotes(form: FormState, ziHourRule: ZiHourRule): { solar?: string; zi?: string } {
  if (form.timeUnknown) return { solar: 'Birth time unknown, so this setting has no effect.' }
  const out: { solar?: string; zi?: string } = {}
  try {
    const clock = computeChart(personInput({ ...form, useTrueSolarTime: false }, ziHourRule))
    const sun = computeChart(personInput({ ...form, useTrueSolarTime: true }, ziHourRule))
    if (sun.input.longitude === undefined) {
      out.solar = 'Sun time needs the birth place longitude. Pick a city or enter the longitude.'
    } else {
      const t = sun.usedLocalTime
      const diff = Math.round(sun.solarCorrectionMinutes)
      const hClock = clock.pillars.find((p) => p.key === 'hour')
      const hSun = sun.pillars.find((p) => p.key === 'hour')
      const same = pillarText(clock, 'hour') === pillarText(sun, 'hour') && pillarText(clock, 'day') === pillarText(sun, 'day')
      const base = `For this birth, clock time ${form.time} is ${hhmm(t.hour, t.minute)} by the sun (${Math.abs(diff)} minutes ${diff < 0 ? 'earlier' : 'later'}).`
      out.solar = same
        ? `${base} Both fall in the ${hSun!.branch} ${BRANCH_INFO[hSun!.branch].animal} hour (${HOUR_RANGE[hSun!.branch]}), so this choice does not change the chart.`
        : `${base} This changes the chart: clock time gives the ${pillarText(clock, 'day')} day and ${hClock!.stem}${hClock!.branch} hour; sun time gives the ${pillarText(sun, 'day')} day and ${hSun!.stem}${hSun!.branch} hour. Traditional practice uses sun time.`
    }
    const used = (form.useTrueSolarTime ? sun : clock).usedLocalTime
    if (used.hour === 23) {
      const other = computeChart(personInput(form, ziHourRule === 'next-day' ? 'same-day' : 'next-day'))
      const mine = form.useTrueSolarTime ? sun : clock
      out.zi = `This birth is in the 23:00 hour, so the choice matters: the next-day rule gives the ${pillarText(ziHourRule === 'next-day' ? mine : other, 'day')} day, the same-day rule the ${pillarText(ziHourRule === 'same-day' ? mine : other, 'day')} day.`
    } else {
      out.zi = 'This birth is not between 23:00 and midnight, so this choice does not affect it.'
    }
  } catch {
    /* form not complete yet */
  }
  return out
}

import type { MyChart } from '../shared/myChart'

export function toMyChart(c: ChartResult, name?: string): MyChart {
  const gz = (k: 'year' | 'month' | 'day' | 'hour') => {
    const p = c.pillars.find((x) => x.key === k)
    return p ? p.stem + p.branch : null
  }
  const t = c.input.time
  return {
    name: name || undefined,
    gender: c.input.gender,
    birthYear: c.input.date.year,
    birth: `${c.input.date.year}-${pad(c.input.date.month)}-${pad(c.input.date.day)}${t ? ` ${pad(t.hour)}:${pad(t.minute)}` : ''}`,
    pillars: { year: gz('year')!, month: gz('month')!, day: gz('day')!, hour: gz('hour') },
  }
}
