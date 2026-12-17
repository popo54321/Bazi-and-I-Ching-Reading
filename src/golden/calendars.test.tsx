// Golden output of the nine calendars for December 2026 and February 2027: each
// calendar's month data, and each calendar page rendered to HTML in English and
// Thai (Po saved as "me"; the pages open on the current month, December 2026).
// See fixtures.ts for how to update after a meant change.
import { describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  ;(globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.TZ = 'UTC'
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { renderToString } from 'react-dom/server'
import { getCalendar, getSolarTerms, parseChart, toCsv, toMarkdown } from '../core/almanac/index.ts'
import CalendarPage from '../pages/calendar/CalendarPage.tsx'
import { fsMonth } from '../arts/flyingstars/calendarDays.ts'
import { nineStarMonth } from '../arts/ninestar/ninestar.ts'
import { numerologyMonth } from '../arts/numerology/calendarDays.ts'
import { koreanMonth } from '../arts/saju/almanac.ts'
import { thaiMonth, yamAttakan } from '../arts/thai/thaiDays.ts'
import { BANGKOK, panchangMonth, type Place } from '../arts/vedic/panchang.ts'
import { planetaryHours, retroPeriods, westernMonth } from '../arts/western/westernDays.ts'
import { ziweiChart } from '../arts/ziwei/chart.ts'
import { dayReasonText, flowMonth } from '../arts/ziwei/flow.ts'
import { LANGS, PEOPLE, chartOf, gdOf, head, htmlLines, inLang, savePeople, stable } from './fixtures.ts'

const MONTHS = [
  { year: 2026, month: 12 },
  { year: 2027, month: 2 },
]
const tag = (ym: { year: number; month: number }) => `${ym.year}-${String(ym.month).padStart(2, '0')}`
const po = PEOPLE[0]
const poChart = () => {
  const by = Object.fromEntries(chartOf(po).pillars.map((p) => [p.key, `${p.stem}${p.branch}`]))
  return parseChart({ year: by.year, month: by.month, day: by.day, hour: by.hour })
}
const birthPlace = (p: (typeof PEOPLE)[number]): Place => ({ name: p.form.place!.name, latitude: p.input.latitude!, longitude: p.input.longitude!, timeZone: p.input.timeZone })

describe('golden: calendar month data', () => {
  for (const ym of MONTHS) {
    it(`Chinese almanac ${tag(ym)}`, async () => {
      const days = getCalendar(ym.year, { utcOffset: 7, month: ym.month })
      const terms = getSolarTerms(ym.year, 7).filter((t) => t.at.month === ym.month)
      const plainIn = { year: ym.year, utcOffset: 7, days, terms }
      const withChart = { ...plainIn, chart: poChart() }
      const out = [head('Markdown, no chart'), toMarkdown(plainIn), head('Markdown, Po'), toMarkdown(withChart), head('CSV, Po'), toCsv(withChart), head('Days'), stable(days)]
      await expect(out.join('\n')).toMatchFileSnapshot(`__snapshots__/calendar-chinese-${tag(ym)}.txt`)
    })

    it(`Thai, Western, Japanese, Korean ${tag(ym)}`, async () => {
      const mid = { year: ym.year, month: ym.month, day: 15 }
      const out = [
        head('Thai: thaiMonth'),
        stable(thaiMonth(ym.year, ym.month)),
        head('Thai: ยามอัฐกาล on the 1st and 15th'),
        stable([yamAttakan({ ...mid, day: 1 }), yamAttakan(mid)]),
        head('Western: westernMonth'),
        stable(westernMonth(ym.year, ym.month)),
        head('Western: retrograde periods of the year'),
        stable(retroPeriods(ym.year)),
        head('Western: planetary hours on the 15th, Bangkok'),
        stable(planetaryHours(new Date(Date.UTC(ym.year, ym.month - 1, 15, 5)), BANGKOK.latitude, BANGKOK.longitude)),
        head('Japanese: nineStarMonth'),
        stable(nineStarMonth(ym.year, ym.month)),
        head('Korean: koreanMonth'),
        stable(koreanMonth(ym.year, ym.month)),
      ]
      await expect(out.join('\n')).toMatchFileSnapshot(`__snapshots__/calendar-thai-western-japanese-korean-${tag(ym)}.txt`)
    })

    it(`Numerology, Flying Stars, Zi Wei ${tag(ym)}`, async () => {
      const out = [head('Numerology: nobody'), stable(numerologyMonth(ym.year, ym.month))]
      for (const p of PEOPLE) {
        const g = gdOf(p)
        out.push(head(`Numerology: ${p.name}`), stable(numerologyMonth(ym.year, ym.month, { birth: g.birth, date: g.numerology! })))
      }
      for (const lang of LANGS) out.push(head(`Flying Stars: fsMonth (${lang})`), stable(fsMonth(ym.year, ym.month, lang)))
      for (const p of PEOPLE) {
        const zw = ziweiChart(chartOf(p))
        out.push(head(`Zi Wei: ${p.name}`))
        if (!zw) {
          out.push('no Zi Wei chart')
          continue
        }
        const days = flowMonth(zw, ym.year, ym.month)
        out.push(stable(days), '', ...days.map((d) => `${d.date.day}: ${d.feel} ${d.score}: ${d.why.map(dayReasonText).join('; ')}`))
      }
      await expect(out.join('\n')).toMatchFileSnapshot(`__snapshots__/calendar-numerology-flyingstars-ziwei-${tag(ym)}.txt`)
    })

    it(`Hindu panchang ${tag(ym)}`, async () => {
      const out = [head('Bangkok'), stable(panchangMonth(ym.year, ym.month, BANGKOK))]
      for (const p of PEOPLE.slice(1)) out.push(head(`Birth place of ${p.name}`), stable(panchangMonth(ym.year, ym.month, birthPlace(p))))
      await expect(out.join('\n')).toMatchFileSnapshot(`__snapshots__/calendar-vedic-${tag(ym)}.txt`)
    })
  }
})

describe('golden: calendar pages', () => {
  const ARTS = ['bazi', 'thai', 'western', 'ninestar', 'saju', 'numerology', 'flyingstars', 'ziwei', 'vedic']
  for (const art of ARTS) {
    it(`${art} page, December 2026`, async () => {
      savePeople()
      localStorage.setItem('bazi.calendarArt', art)
      localStorage.setItem('bazi.calendarView.v1', 'arts')
      const out: string[] = []
      for (const lang of LANGS) out.push(head(lang), htmlLines(inLang(lang, () => renderToString(<CalendarPage />))))
      localStorage.removeItem('bazi.calendarArt')
      localStorage.removeItem('bazi.calendarView.v1')
      await expect(out.join('\n')).toMatchFileSnapshot(`__snapshots__/page-calendar-${art}.html.txt`)
    })
  }
})
