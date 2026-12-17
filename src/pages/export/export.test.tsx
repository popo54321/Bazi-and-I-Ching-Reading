// The calendar export: Po over 15–21 December 2026 with every art, the date ranges,
// the size estimate, and the Export page rendered to HTML.
import { beforeAll, describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../../chart/engine/chart.ts'
import { DEFAULT_FORM } from '../../chart/formState.ts'
import { _resetPeopleCache, addPerson, setActive } from '../../people/people.ts'
import ExportPage from './ExportPage.tsx'
import { EXPORT_ARTS, buildExport, checkRequest, estimateChars, exportTasks, type ExportRequest } from '../../export/calendar/document.ts'
import { presetRange, spanDays } from '../../export/calendar/range.ts'

const mem = new Map<string, string>()
beforeAll(() => {
  globalThis.localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, String(v)),
    removeItem: (k: string) => void mem.delete(k),
    clear: () => mem.clear(),
    key: (i: number) => [...mem.keys()][i] ?? null,
    get length() {
      return mem.size
    },
  } as Storage
})

const po = computeChart({
  date: { year: 1994, month: 4, day: 15 },
  time: { hour: 9, minute: 31 },
  timeZone: 'Asia/Bangkok',
  longitude: 100.5,
  latitude: 13.75,
  placeName: 'Bangkok',
  gender: 'male',
  useTrueSolarTime: false,
  ziHourRule: 'next-day',
})

const ALL = EXPORT_ARTS.map((a) => a.id)
const today = new Date(Date.UTC(2026, 11, 15, 5))
const week: ExportRequest = {
  person: { id: 'po', name: 'Po', chart: po },
  arts: ALL,
  from: { year: 2026, month: 12, day: 15 },
  to: { year: 2026, month: 12, day: 21 },
  include: { profile: true, reading: false, periods: true, days: true, goodDays: null },
  place: 'birth',
  today,
}
const DATES = ['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21']

/** The text of one art's section: from its heading to the next level-2 heading. */
function section(doc: string, title: string): string {
  const start = doc.indexOf(`\n## ${title}\n`)
  expect(start, title).toBeGreaterThanOrEqual(0)
  const end = doc.indexOf('\n## ', start + 4)
  return doc.slice(start, end < 0 ? undefined : end)
}
const dayLine = (text: string, iso: string) => text.split('\n').find((l) => l.startsWith(`- ${iso} `)) ?? ''

describe('Po, 15–21 December 2026, all arts', () => {
  const doc = buildExport(week)

  it('has the header, birth details and school choices', () => {
    expect(doc.startsWith('# Divination calendar for Po: 2026-12-15 to 2026-12-21')).toBe(true)
    expect(doc).toContain('- Born: 1994-04-15 09:31, Asia/Bangkok (UTC+07:00)')
    expect(doc).toContain('Bangkok (Asia/Bangkok, UTC+07:00)')
    expect(doc).toContain('## School choices')
    for (const a of EXPORT_ARTS) expect(doc).toContain(`- ${a.title}: `)
  })

  it('has every art with seven day lines in date order', () => {
    for (const a of EXPORT_ARTS) {
      const s = section(doc, a.title)
      expect(s).toContain('### Profile chart data')
      expect(s).toContain('### Periods in this range')
      expect(s).toContain(`Fields: ${a.dayFields}`)
      const lines = s.split('\n').filter((l) => /^- \d{4}-\d{2}-\d{2} /.test(l))
      expect(lines.map((l) => l.slice(2, 12)), a.id).toEqual(DATES)
      for (const l of lines) expect(l, a.id).not.toMatch(/undefined|NaN|\[object/)
    }
  })

  it('agrees with the arts’ own calendars', () => {
    const japan = section(doc, EXPORT_ARTS.find((a) => a.id === 'ninestar')!.title)
    expect(dayLine(japan, '2026-12-15')).toContain('大安')
    expect(dayLine(japan, '2026-12-16')).toContain('天赦日')
    expect(dayLine(japan, '2026-12-16')).toContain('一白')
    const vedic = section(doc, EXPORT_ARTS.find((a) => a.id === 'vedic')!.title)
    expect(dayLine(vedic, '2026-12-15')).toContain('Shukla Shashthi')
    const bazi = section(doc, EXPORT_ARTS.find((a) => a.id === 'bazi')!.title)
    expect(dayLine(bazi, '2026-12-15')).toContain('癸亥')
    const thai = section(doc, EXPORT_ARTS.find((a) => a.id === 'thai')!.title)
    // The Moon is in อุตตรภัททะ (Uttara Bhadrapada) on the morning of 18 December, as the panchang says.
    expect(dayLine(thai, '2026-12-18')).toContain('อุตตรภัททะ ราชาฤกษ์')
  })

  it('keeps the profile headings under their section and ends with the prompt', () => {
    expect(doc).not.toContain('######')
    expect(doc).toContain('#### Luck pillars')
    expect(doc).toContain('## Suggested prompt (edit before sending)')
    expect(doc.trimEnd().endsWith('```')).toBe(true)
  })

  it('builds the same text step by step, tagging each art', () => {
    const tasks = exportTasks(week)
    expect(tasks.map((t) => t.run()).join('\n')).toBe(doc)
    expect(new Set(tasks.filter((t) => t.art).map((t) => t.art))).toEqual(new Set(ALL))
  })

  it('estimates the size within a third', () => {
    const est = estimateChars(week)
    expect(est).toBeGreaterThan(doc.length * 0.67)
    expect(est).toBeLessThan(doc.length * 1.33)
  })
})

describe('options', () => {
  it('adds good days, readings and a second person', () => {
    const other = computeChart({ ...po.input, date: { year: 1995, month: 8, day: 3 } })
    const doc = buildExport({ ...week, arts: ['bazi', 'numerology'], second: { id: 'qq', name: 'Qiqi', chart: other }, include: { profile: true, reading: true, periods: true, days: true, goodDays: 'wedding' } })
    expect(doc).toContain('## Second person: Qiqi')
    expect(doc).toContain('### Profile chart data (Qiqi)')
    expect(doc).toContain('### Profile reading (Po)')
    expect(doc).toContain('## Good days for: Wedding')
    const gd = section(doc, 'Good days for: Wedding')
    expect(gd.split('\n').filter((l) => /^- 2026-12-\d\d \w{3} \| /.test(l))).toHaveLength(7)
    expect(gd).toContain('Best days, best first:')
    expect(doc).toContain("Compare Qiqi's charts with mine")
  })

  it('copes with an unknown birth time', () => {
    const noTime = computeChart({ ...po.input, time: null })
    const doc = buildExport({ ...week, person: { id: 'x', name: 'X', chart: noTime }, to: { year: 2026, month: 12, day: 17 } })
    expect(doc).toContain('time unknown')
    for (const a of EXPORT_ARTS) expect(doc).toContain(`## ${a.title}`)
  })

  it('uses Bangkok when asked, and says so', () => {
    const london = computeChart({ ...po.input, timeZone: 'Europe/London', longitude: -0.13, latitude: 51.51, placeName: 'London' })
    const req = { ...week, arts: ['vedic' as const], person: { id: 'l', name: 'L', chart: london }, to: week.from }
    expect(buildExport(req)).toContain('London (Europe/London, UTC+00:00)')
    expect(buildExport({ ...req, place: 'bangkok' })).toContain('Bangkok (Asia/Bangkok, UTC+07:00)')
  })
})

describe('ranges', () => {
  const t = { year: 2026, month: 12, day: 15 }
  it('counts presets from today', () => {
    expect(presetRange('today', t)).toEqual({ from: t, to: t })
    // Weeks run Sunday to Saturday, as on the calendars.
    expect(presetRange('week', t)).toEqual({ from: { year: 2026, month: 12, day: 13 }, to: { year: 2026, month: 12, day: 19 } })
    expect(presetRange('week', { year: 2026, month: 12, day: 13 }).from).toEqual({ year: 2026, month: 12, day: 13 })
    expect(presetRange('month', t)).toEqual({ from: { year: 2026, month: 12, day: 1 }, to: { year: 2026, month: 12, day: 31 } })
    expect(presetRange('next30', t).to).toEqual({ year: 2027, month: 1, day: 13 })
    expect(presetRange('next3m', t).to).toEqual({ year: 2027, month: 3, day: 14 })
    expect(spanDays(presetRange('year', { year: 2028, month: 2, day: 1 }).from, presetRange('year', { year: 2028, month: 2, day: 1 }).to)).toBe(366)
    const y = presetRange('next12m', t)
    expect(spanDays(y.from, y.to)).toBe(365)
  })
  it('caps the range and needs an art', () => {
    expect(checkRequest({ ...week })).toBeNull()
    expect(checkRequest({ ...week, to: { year: 2027, month: 12, day: 17 } })).toBeNull()
    expect(checkRequest({ ...week, to: { year: 2036, month: 12, day: 14 } })).toBeNull()
    expect(checkRequest({ ...week, to: { year: 2036, month: 12, day: 15 } })).toMatch(/most is 10 years/)
    expect(checkRequest({ ...week, to: { year: 2026, month: 12, day: 1 } })).toMatch(/before the start/)
    expect(checkRequest({ ...week, arts: [] })).toMatch(/Tick at least one art/)
    expect(() => exportTasks({ ...week, arts: [] })).toThrow()
  })
})

describe('Export page renders', () => {
  it('with the saved person and every art ticked', () => {
    _resetPeopleCache()
    const id = addPerson({ ...DEFAULT_FORM, name: 'Po', date: '1994-04-15', time: '09:31' })
    setActive(id)
    const html = renderToString(<ExportPage />)
    expect(html).toContain('Export for Claude')
    expect(html).toMatch(/Whose calendar: <b>Po<\/b> · <!-- -->1994-04-15<!-- --> 09:31/)
    for (const label of ['Bazi', 'Zi Wei', 'Feng shui', 'Nine Star Ki', 'Saju', 'Thai', 'Vedic', 'Western', 'Numerology']) expect(html).toContain(label)
    for (const p of ['This week', 'Next 12 months', 'Custom']) expect(html).toContain(p)
    expect(html).toContain('Make the export')
    expect(html).toMatch(/About [\d,]+ characters/)
    expect(html).toContain('Copy for Claude')
    expect(html).toContain('--accent:')
  })
  it('shows the problem when no art is ticked', () => {
    mem.set('bazi.calendarExport.v1', JSON.stringify({ arts: [], preset: 'custom', from: '2026-12-15', to: '2026-12-21' }))
    const html = renderToString(<ExportPage />)
    expect(html).toContain('Tick at least one art.')
    expect(html).toContain('value="2026-12-15"')
  })
})
