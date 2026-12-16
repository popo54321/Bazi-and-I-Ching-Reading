// The data of the list sections (herbs, charms, places to pray): every entry is
// written in both languages, names its sources, and herbs carry safety notes
// and what studies show.
import { describe, expect, it } from 'vitest'
import { HERBS, REMEDIES } from './herbs/data.ts'
import { CHARM_RECIPES, STONES } from './charms/data.ts'
import { PLACES } from './pray/data.ts'
import { HERB_REGIONS, HERB_USES } from './herbs/types.ts'
import { PRAY_WISHES } from './pray/types.ts'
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

  it('fills the herbs from East to West, keeping belief apart from what studies show', () => {
    expect(HERBS.length).toBeGreaterThanOrEqual(40)
    expect(REMEDIES.length).toBeGreaterThanOrEqual(10)
    for (const h of HERBS) {
      expect(h.known.en.length, h.id).toBeGreaterThan(20)
      expect(h.howUsed.length, h.id).toBeGreaterThan(0)
      expect(h.regions.length, h.id).toBeGreaterThan(0)
      expect(h.parts.length, h.id).toBeGreaterThan(0)
      expect(h.latin, h.id).toBeTruthy()
      const uses = h.goodFor.map((g) => g.use)
      expect(new Set(uses).size, h.id).toBe(uses.length)
      for (const s of h.sources) if (s.url) expect(s.url, h.id).toMatch(/^https:\/\//)
    }
    for (const r of HERB_REGIONS) expect(HERBS.some((h) => h.regions.includes(r)), r).toBe(true)
    for (const u of HERB_USES) expect(HERBS.some((h) => h.goodFor.some((g) => g.use === u)), u).toBe(true)
    for (const r of REMEDIES) expect(r.steps.length, r.id).toBeGreaterThan(1)
  })

  it('warns about the well-known dangers', () => {
    const herb = (id: string) => HERBS.find((h) => h.id === id)!
    expect(herb('st-johns-wort').safety.medicines?.en).toMatch(/birth control/)
    expect(herb('licorice').safety.other?.en).toMatch(/blood pressure/)
    expect(herb('ginkgo').safety.medicines?.en).toMatch(/warfarin/)
    expect(herb('dang-gui').safety.medicines?.en).toMatch(/warfarin/)
    expect(herb('andrographis').safety.pregnancy?.th).toContain('ห้ามใช้ตอนตั้งครรภ์')
    // The European folk herbs (added 16 December 2026).
    expect(herb('comfrey').safety.other?.en).toMatch(/Never eat it or drink it/)
    expect(herb('comfrey').safety.other?.en).toMatch(/liver/)
    for (const id of ['mugwort', 'yarrow', 'juniper', 'feverfew', 'calendula']) expect(herb(id).safety.pregnancy?.en, id).toMatch(/^Do not/)
    expect(herb('hawthorn').safety.medicines?.en).toMatch(/heart or blood pressure medicine/)
    for (const id of ['yarrow', 'calendula', 'chamomile', 'feverfew', 'mugwort', 'burdock']) expect(herb(id).safety.allergies?.en, id).toMatch(/daisy family/)
    expect(herb('meadowsweet').safety.allergies?.en).toMatch(/aspirin/)
    expect(herb('wild-garlic').safety.other?.en).toMatch(/lily of the valley/)
    expect(herb('st-johns-wort').lore?.length).toBeGreaterThan(0)
    const remedy = (id: string) => REMEDIES.find((r) => r.id === id)!
    expect(remedy('dream-pillow').whatFor.en).toMatch(/^Not to eat/)
    expect(remedy('dream-pillow').safety.pregnancy?.en).toMatch(/mugwort/)
    expect(remedy('calendula-oil-salve').whatFor.en).toMatch(/skin only/)
  })

  it('has a good shelf of European folk herbs, with folk beliefs kept apart', () => {
    expect(HERBS.filter((h) => h.regions.includes('europe')).length).toBeGreaterThanOrEqual(40)
    expect(REMEDIES.filter((r) => r.region === 'europe').length).toBeGreaterThanOrEqual(12)
    for (const h of HERBS) for (const l of h.lore ?? []) expect(l.en.length, h.id).toBeGreaterThan(20)
    // Dangerous plants stay out.
    for (const bad of ['pennyroyal', 'foxglove', 'belladonna', 'wormwood', 'tansy']) expect(HERBS.some((h) => h.id === bad || h.names.en.toLowerCase() === bad), bad).toBe(false)
  })

  it('gives folk beliefs in both languages, with a source, for most herbs', () => {
    // Po, 16 December 2026: "Add folk beliefs for all the herbs too." A herb is
    // left without lore only when no source records a belief about it.
    const withLore = HERBS.filter((h) => h.lore?.length)
    console.info(`Herbs with folk beliefs: ${withLore.length} of ${HERBS.length}`)
    expect(withLore.length).toBeGreaterThanOrEqual(62)
    for (const h of withLore) {
      for (const l of h.lore!) {
        expect(l.en.trim().length, `${h.id} lore needs English`).toBeGreaterThan(20)
        expect(l.th.trim().length, `${h.id} lore needs Thai`).toBeGreaterThan(10)
      }
      expect(h.sources.length, h.id).toBeGreaterThan(0)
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
    expect(PLACES.length).toBeGreaterThanOrEqual(55)
    expect(PLACES.filter((p) => p.country === 'thailand').length).toBeGreaterThanOrEqual(30)
    expect(PLACES.filter((p) => p.country !== 'thailand').length).toBeGreaterThanOrEqual(20)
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
    }
    for (const w of PRAY_WISHES) expect(PLACES.filter((p) => p.askFor.includes(w)).length, w).toBeGreaterThanOrEqual(3)
  })
})
