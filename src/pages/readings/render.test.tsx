// Renders every group page, the All systems page and every themed calendar to
// HTML, to be sure nothing throws. localStorage is a simple in-memory stand-in.
import { beforeAll, describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../../chart/engine/chart.ts'
import CalendarPage from '../calendar/CalendarPage.tsx'
import GroupPage from './GroupPage.tsx'
import { GROUPS } from '../../systems/groups.ts'
import SystemsPage from './SystemsPage.tsx'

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
  gender: 'male',
  useTrueSolarTime: false,
  ziHourRule: 'next-day',
})

describe('group pages render', () => {
  for (const g of GROUPS) {
    it(g.id, () => {
      const html = renderToString(<GroupPage group={g} chart={po} name="Po" personId="p1" />)
      expect(html).toContain(`together-${g.id}`)
      for (const a of g.arts) expect(html).toContain(`id="art-${a}"`)
      expect(html).toContain('--accent:')
    })
  }
  it('an art asked for is shown on its own, open, with no long scroll', () => {
    const g = GROUPS[0]
    const html = renderToString(<GroupPage group={g} chart={po} name="Po" personId="p1" focus={g.arts[1]} />)
    expect(html).toContain(`id="art-body-${g.arts[1]}"`)
    for (const a of g.arts.filter((x) => x !== g.arts[1])) expect(html).not.toContain(`id="art-${a}"`)
    expect(html).not.toContain(`together-${g.id}`)
  })
  it('closed sections leave the art out', () => {
    mem.set('bazi.groupOpen.v1', JSON.stringify(['ziwei']))
    const html = renderToString(<GroupPage group={GROUPS[0]} chart={po} personId="p1" />)
    expect(html).toContain('id="art-ziwei"')
    expect(html).not.toContain('id="art-body-ziwei"')
    expect(html).toContain('id="art-body-bazi"')
    mem.delete('bazi.groupOpen.v1')
  })
  it('All systems page lists every group', () => {
    const html = renderToString(<SystemsPage onPick={() => {}} onPickGroup={() => {}} />)
    for (const g of GROUPS) expect(html).toContain(`<h2>${g.name}`)
  })
})

describe('calendars render in their theme', () => {
  for (const art of GROUPS.flatMap((g) => g.arts)) {
    it(art, () => {
      mem.set('bazi.calendarArt', art)
      mem.set('bazi.calendarView.v1', 'arts')
      const html = renderToString(<CalendarPage />)
      expect(html).toContain('cal-theme')
    })
  }
})
