// The data of the list sections (herbs, charms, places to pray): every entry is
// written in both languages, names its sources, and herbs carry safety notes.
import { describe, expect, it } from 'vitest'
import { HERBS, REMEDIES } from './herbs/data.ts'
import { CHARM_RECIPES, STONES } from './charms/data.ts'
import { PLACES } from './pray/data.ts'
import type { Entry } from './content.types.ts'

const THAI = /[฀-๿]/
const ENTRIES: [string, readonly Entry[]][] = [
  ['herbs', HERBS],
  ['remedies', REMEDIES],
  ['stones', STONES],
  ['charm recipes', CHARM_RECIPES],
  ['places', PLACES],
]

/** Every { en, th } pair inside a value. */
function pairs(v: unknown, out: { en: string; th: string }[] = []): { en: string; th: string }[] {
  if (Array.isArray(v)) for (const x of v) pairs(x, out)
  else if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    if (typeof o.en === 'string' && 'th' in o) out.push(o as { en: string; th: string })
    for (const x of Object.values(o)) pairs(x, out)
  }
  return out
}

describe('list section data', () => {
  it.each(ENTRIES)('%s: ids are unique, lower case, with sources', (_, list) => {
    const ids = list.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const e of list) {
      expect(e.id).toMatch(/^[a-z0-9-]+$/)
      expect(e.sources.length, e.id).toBeGreaterThan(0)
      for (const s of e.sources) expect(s.title, e.id).toBeTruthy()
    }
  })

  it.each(ENTRIES)('%s: every text is in English and Thai', (_, list) => {
    for (const e of list)
      for (const p of pairs(e)) {
        expect(p.en.trim(), e.id).toBeTruthy()
        expect(p.th, `${e.id}: ${p.en}`).toMatch(THAI)
      }
  })

  it('gives every herb and remedy a safety note, and points remedies at listed herbs', () => {
    for (const h of HERBS) {
      expect(Object.values(h.safety).length, h.id).toBeGreaterThan(0)
      expect(h.goodFor.length, h.id).toBeGreaterThan(0)
    }
    for (const r of REMEDIES) {
      expect(Object.values(r.safety).length, r.id).toBeGreaterThan(0)
      for (const x of r.herbs) expect(HERBS.map((h) => h.id), r.id).toContain(x.herb)
    }
  })

  it('points charm recipes at listed stones', () => {
    for (const r of CHARM_RECIPES) for (const x of r.stones) expect(STONES.map((s) => s.id), r.id).toContain(x.stone)
  })

  it('puts every place on the map', () => {
    for (const p of PLACES) {
      expect(Math.abs(p.at.lat), p.id).toBeLessThanOrEqual(90)
      expect(Math.abs(p.at.lng), p.id).toBeLessThanOrEqual(180)
      expect(p.askFor.length, p.id).toBeGreaterThan(0)
      expect(p.howToPray.length, p.id).toBeGreaterThan(0)
    }
  })
})
