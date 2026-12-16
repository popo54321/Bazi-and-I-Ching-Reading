// Golden output of the calendar command line tool, built here from the same
// functions scripts/calendar.ts calls, with the same steps. The saved file is
// byte for byte what this prints:
//   node scripts/calendar.ts 2027 --month 1 --chart "庚午 戊寅 甲子 丙寅"
// To check the script itself against it:
//   node scripts/calendar.ts 2027 --month 1 --chart "庚午 戊寅 甲子 丙寅" | diff - src/golden/__snapshots__/cli.txt
import { describe, expect, it } from 'vitest'
import { getCalendar, getSolarTerms, parseChart, toMarkdown } from '../core/almanac/index.ts'

describe('golden: calendar command line tool', () => {
  it('2027 --month 1 --chart "庚午 戊寅 甲子 丙寅"', async () => {
    const year = 2027
    const month = 1
    const utcOffset = 7
    const [y, m, d, h] = '庚午 戊寅 甲子 丙寅'.trim().split(/\s+/)
    const chart = parseChart({ year: y, month: m, day: d, hour: h })
    const days = getCalendar(year, { utcOffset, month })
    const terms = getSolarTerms(year, utcOffset).filter((t) => !month || t.at.month === month)
    await expect(toMarkdown({ year, utcOffset, days, terms, chart })).toMatchFileSnapshot('__snapshots__/cli.txt')
  })
})
