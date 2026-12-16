import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../../chart/engine/chart.ts'
import HomePage from '../home/HomePage.tsx'
import GroupPage from './GroupPage.tsx'
import { GROUPS, groupText } from '../../systems/groups.ts'
import { SYSTEMS, systemText } from '../../systems/systems.ts'
import SystemsPage from './SystemsPage.tsx'
import { readTogether } from '../../systems/together.ts'

// Server rendering reads the language from the server snapshot (always English), so the page tests force Thai here.
vi.mock('../../i18n/lang.ts', async (orig) => {
  const real = await orig<typeof import('../../i18n/lang.ts')>()
  return { ...real, useLang: () => ['th', real.setLang] as const }
})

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
afterAll(() => mem.clear())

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
const noTime = computeChart({ date: { year: 1994, month: 4, day: 15 }, time: null, timeZone: 'Asia/Bangkok', gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' })
const today = new Date('2026-12-15T05:00:00Z')

const ENGLISH = /\b(the|and|your|you|is|are|of|to|with|from|in|on|at|year|day|month|chart|could|not|summarise|undefined|NaN)\b/i
const hasThai = (s: string) => /[฀-๿]/.test(s)

describe('shared pages in Thai', () => {
  it('gives every art and every culture its Thai words, and keeps English as it was', () => {
    for (const s of SYSTEMS) {
      const th = systemText(s.id, 'th')
      for (const f of ['name', 'origin', 'how', 'goodAt', 'limits', 'needs'] as const) {
        const v = [th[f]].flat().join(' ')
        expect(hasThai(v), `${s.id}.${f}`).toBe(true)
        expect(v, `${s.id}.${f}`).not.toMatch(ENGLISH)
      }
      expect(systemText(s.id, 'en')).toEqual(s)
    }
    for (const g of GROUPS) {
      const th = groupText(g, 'th')
      expect(hasThai(th.name) && hasThai(th.origin), g.id).toBe(true)
      expect(groupText(g, 'en')).toEqual(g)
    }
    expect(systemText('bazi', 'th').name).toBe('ดวงจีน')
    expect(systemText('western', 'th').name).toBe('โหราศาสตร์ตะวันตก')
  })

  it('reads every culture together in Thai, with and without a birth time', () => {
    for (const chart of [po, noTime]) {
      for (const g of GROUPS) {
        const t = readTogether(g.id, g.arts, chart, { today, names: { birth: 'Po' } }, 'th')
        expect(t.arts).toHaveLength(g.arts.length)
        for (const a of t.arts) {
          expect(a.name).toBe(systemText(a.id, 'th').name)
          expect(a.headline, `${g.id} ${a.id}`).not.toMatch(/ไม่สามารถ|ไม่ได้สรุป/)
          expect(hasThai(a.headline), `${g.id} ${a.id}: ${a.headline}`).toBe(true)
          for (const f of a.facts) {
            expect(hasThai(f.label), `${a.id}: ${f.label}`).toBe(true)
            expect(`${f.label} ${f.value}`, a.id).not.toMatch(ENGLISH)
          }
        }
        for (const n of t.notes) {
          expect(hasThai(n.title) && hasThai(n.text), `${g.id}: ${n.title}`).toBe(true)
          expect(`${n.title} ${n.text}`, g.id).not.toMatch(ENGLISH)
        }
      }
    }
  })

  it('leaves the English reading as it was', () => {
    const en = readTogether('chinese', GROUPS[0].arts, po, { today })
    expect(en).toEqual(readTogether('chinese', GROUPS[0].arts, po, { today }, 'en'))
    expect(en.arts[0].name).toBe('Bazi')
  })

  it('shows the All systems page, the culture pages and the home page in Thai', () => {
    mem.set('bazi.lang.v1', 'th')
    const all = renderToString(<SystemsPage onPick={() => {}} onPickGroup={() => {}} />)
    for (const g of GROUPS) expect(all).toContain(groupText(g, 'th').name)
    for (const t of ['ที่มา', 'ทำงานอย่างไร', 'ข้อจำกัด']) expect(all).toContain(t)
    for (const t of ['Choose a tradition', 'How it works', 'Good at', 'Coming soon']) expect(all).not.toContain(t)

    const group = renderToString(<GroupPage group={GROUPS[0]} chart={po} name="Po" personId="p1" />)
    for (const t of ['อ่านรวมกัน', 'แสดง:', 'จุดที่มาบรรจบกัน']) expect(group).toContain(t)
    for (const t of ['Read together', 'Show:', 'Where they meet']) expect(group).not.toContain(t)

    const home = renderToString(
      <HomePage sections={[{ id: 'charts', name: 'ดวงชะตา', note: 'x', links: [] }, { id: 'dreams', name: 'ทำนายฝัน', note: 'x', placeholder: true, links: [] }]} more={[]} onGo={() => {}} />,
    )
    for (const t of ['สวัสดีจ้า', 'ดวงวันนี้', 'อยากดูเรื่องไหนดี', 'จะมีตามมา', 'ที่ว่างไว้ ยังไม่เริ่มทำ', 'เพื่อความบันเทิงเท่านั้น']) expect(home).toContain(t)
    for (const g of GROUPS) expect(home).toContain(`อ่านดวงแบบ${groupText(g, 'th').name}`)
    for (const t of ['Coming later', 'Placeholder', ' readings', 'Hello']) expect(home).not.toContain(t)
    mem.delete('bazi.lang.v1')
  })
})
