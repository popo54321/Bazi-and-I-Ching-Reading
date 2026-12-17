// The data of the list sections (charms, places to pray): every entry is
// written in both languages and names its sources.
import { describe, expect, it } from 'vitest'
import { CHARM_RECIPES, STONES } from './charms/data.ts'
import { PLACES } from './pray/data.ts'
import { PRAY_WISHES } from './pray/types.ts'
import { TIPS } from './house/data.ts'
import { HOUSE_TOPICS, HOUSE_TRADITIONS } from './house/types.ts'
import { purposeById } from '../calendar/purposes.ts'
import type { Entry } from './content.types.ts'

const THAI = /[฀-๿]/
const ENTRIES: [string, readonly Entry[]][] = [
  ['stones', STONES],
  ['charm recipes', CHARM_RECIPES],
  ['places', PLACES],
  ['home tips', TIPS],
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

  it('points charm recipes at listed stones', () => {
    for (const r of CHARM_RECIPES) for (const x of r.stones) expect(STONES.map((s) => s.id), r.id).toContain(x.stone)
  })

  it('puts every place on the map', () => {
    for (const p of PLACES) {
      if (!p.at) continue
      expect(Math.abs(p.at.lat), p.id).toBeLessThanOrEqual(90)
      expect(Math.abs(p.at.lng), p.id).toBeLessThanOrEqual(180)
    }
  })

  it('fills the places to pray: Thailand first, then the rest of Asia, every topic covered', () => {
    expect(PLACES.length).toBeGreaterThanOrEqual(130)
    expect(PLACES.filter((p) => p.country === 'thailand').length).toBeGreaterThanOrEqual(90)
    expect(PLACES.filter((p) => p.country !== 'thailand').length).toBeGreaterThanOrEqual(40)
    const firstAbroad = PLACES.findIndex((p) => p.country !== 'thailand')
    expect(PLACES.slice(firstAbroad).every((p) => p.country !== 'thailand')).toBe(true)
    for (const p of PLACES) {
      expect(p.askFor.length, p.id).toBeGreaterThan(0)
      expect(new Set(p.askFor).size, p.id).toBe(p.askFor.length)
      expect(p.names.th, p.id).toMatch(THAI)
      expect(p.names.en, p.id).toMatch(/[A-Za-z]/)
      expect(p.sources.some((s) => s.url?.startsWith('https://')), p.id).toBe(true)
      expect(p.howToPray.length, p.id).toBeGreaterThan(0)
      expect(p.offerings.length, p.id).toBeGreaterThan(0)
      expect(p.etiquette.length, p.id).toBeGreaterThan(0)
      expect(p.visitNote.en, p.id).toMatch(/check/i)
      if (p.address) expect(p.address, p.id).not.toMatch(/unknown/i)
    }
    for (const w of PRAY_WISHES) expect(PLACES.filter((p) => p.askFor.includes(w)).length, w).toBeGreaterThanOrEqual(3)
  })

  it('fills Lucky home: both traditions, every part of the home, something to do and a source to check', () => {
    expect(TIPS.length).toBeGreaterThanOrEqual(20)
    for (const x of HOUSE_TRADITIONS) expect(TIPS.filter((t) => t.tradition === x).length, x).toBeGreaterThanOrEqual(8)
    for (const x of HOUSE_TOPICS) expect(TIPS.some((t) => t.topic === x), x).toBe(true)
    // Thai first, then Chinese, as the list shows them.
    const firstChinese = TIPS.findIndex((t) => t.tradition === 'chinese')
    expect(TIPS.slice(firstChinese).every((t) => t.tradition === 'chinese')).toBe(true)
    for (const t of TIPS) {
      expect(t.doThis.length, t.id).toBeGreaterThan(0)
      expect(t.sources.some((s) => s.url?.startsWith('https://')), t.id).toBe(true)
      if (t.goodDay) expect(purposeById(t.goodDay), t.id).toBeTruthy()
    }
  })
})
