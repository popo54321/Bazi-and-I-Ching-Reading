// Golden output of the calendar export (every art, profile, reading, periods, seven
// day lines and Good days, at the birth place and at Bangkok) for each person, one
// export with a second person, and the Bazi chart copied for Claude.
// See fixtures.ts for how to update after a meant change.
import { describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  ;(globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.TZ = 'UTC'
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { toExportChart } from '../chart/engine/toExport.ts'
import { formatChartForClaude } from '../arts/bazi/claude/index.ts'
import type { ExportPerson } from '../export/calendar/context.ts'
import { EXPORT_ARTS, buildExport, type ExportRequest } from '../export/calendar/document.ts'
import type { Home } from '../arts/flyingstars/home.ts'
import { PEOPLE, TODAY, chartOf, head, type GoldenPerson } from './fixtures.ts'

const HOME: Home = { id: 'h', name: 'Family house', facing: 52, period: 7, year: 1998 }
const ALL = EXPORT_ARTS.map((a) => a.id)
const exportPerson = (p: GoldenPerson): ExportPerson => ({ id: p.id, name: p.name, chart: chartOf(p), names: { birth: p.birthName }, homes: [HOME] })
const request = (p: GoldenPerson, place: ExportRequest['place'], second?: GoldenPerson): ExportRequest => ({
  person: exportPerson(p),
  second: second ? exportPerson(second) : null,
  arts: ALL,
  from: { year: 2026, month: 12, day: 15 },
  to: { year: 2026, month: 12, day: 21 },
  include: { profile: true, reading: true, periods: true, days: true, goodDays: 'any' },
  place,
  today: TODAY,
})

describe('golden: export', () => {
  for (const p of PEOPLE) {
    it(`calendar export: ${p.name}`, async () => {
      const out = [head('place: birth'), buildExport(request(p, 'birth')), head('place: bangkok'), buildExport(request(p, 'bangkok'))]
      await expect(out.join('\n')).toMatchFileSnapshot(`__snapshots__/export-${p.id}.txt`)
    }, 60_000)
  }

  it('calendar export with a second person', async () => {
    await expect(buildExport({ ...request(PEOPLE[0], 'bangkok', PEOPLE[1]), include: { profile: true, reading: false, periods: true, days: false, goodDays: null } })).toMatchFileSnapshot('__snapshots__/export-po-with-london.txt')
  }, 60_000)

  it('formatChartForClaude', async () => {
    const out: string[] = []
    for (const p of PEOPLE)
      for (const replyLanguage of ['en', 'th'] as const) out.push(head(`${p.name}, reply in ${replyLanguage}`), formatChartForClaude(toExportChart(chartOf(p), { name: p.name }), { asOf: TODAY, replyLanguage, question: 'What does 2027 hold?' }))
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/export-claude.txt')
  })
})
