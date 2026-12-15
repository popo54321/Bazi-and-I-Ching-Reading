import { describe, expect, it } from 'vitest'
import { computeChart } from '../chart/engine/chart'
import { ALL_GROUPED, GROUPS, groupOfArt, loadGroupChoice } from './groups'
import { SYSTEMS } from './systems'
import { GROUP_THEME, THEMES, contrast, mix } from './themes'
import { ELEMENT_PALACES, readTogether } from './together'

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
const today = new Date('2026-12-15T05:00:00Z')
const store = (o: Record<string, string>) => ({ getItem: (k: string) => o[k] ?? null })

describe('groups', () => {
  it('puts every art in exactly one group', () => {
    expect([...ALL_GROUPED].sort()).toEqual(SYSTEMS.map((s) => s.id).sort())
    expect(new Set(ALL_GROUPED).size).toBe(ALL_GROUPED.length)
    expect(groupOfArt('ziwei')).toBe('chinese')
    expect(groupOfArt('numerology')).toBe('western')
    expect(groupOfArt('saju')).toBe('korean')
  })
  it('keeps an old saved art choice working', () => {
    expect(loadGroupChoice(store({ 'bazi.system.v1': 'flyingstars' }))).toEqual({ group: 'chinese', focus: 'flyingstars' })
    expect(loadGroupChoice(store({ 'bazi.group.v1': 'thai', 'bazi.system.v1': 'vedic' }))).toEqual({ group: 'thai', focus: null })
    expect(loadGroupChoice(store({ 'bazi.group.v1': 'all', 'bazi.system.v1': 'vedic' }))).toEqual({ group: null, focus: null })
    expect(loadGroupChoice(store({}))).toEqual({ group: null, focus: null })
  })
  it('gives each element the classical directions', () => {
    expect(ELEMENT_PALACES.Water).toEqual(['N'])
    expect(ELEMENT_PALACES.Metal).toEqual(['W', 'NW'])
  })
})

describe('themes meet WCAG AA on light paper', () => {
  const TEXT = '#231d18'
  const MUTED = '#74685a'
  for (const [id, t] of Object.entries(THEMES)) {
    it(id, () => {
      for (const bg of [t.paper, t.card]) {
        expect(contrast(t.heading, bg)).toBeGreaterThanOrEqual(4.5)
        expect(contrast(t.accent, bg)).toBeGreaterThanOrEqual(4.5) // links and secondary buttons
        expect(contrast(t.accent2, bg)).toBeGreaterThanOrEqual(3) // rings and borders (non-text)
        expect(contrast(t.accent3, bg)).toBeGreaterThanOrEqual(3)
        expect(contrast(TEXT, bg)).toBeGreaterThanOrEqual(4.5)
        expect(contrast(MUTED, bg)).toBeGreaterThanOrEqual(4.5)
        expect(contrast(mix(t.accent2, '#000000', 0.7), bg)).toBeGreaterThanOrEqual(4.5) // gold as small text
      }
      // Light text on the accent: buttons and active chips.
      expect(contrast('#ffffff', t.accent)).toBeGreaterThanOrEqual(4.5)
      expect(contrast('#fbf3e4', t.accent)).toBeGreaterThanOrEqual(4.5)
      // Light backgrounds only.
      expect(contrast(t.paper, '#000000')).toBeGreaterThan(15)
    })
  }
  it('gives each group a theme', () => {
    for (const g of GROUPS) expect(THEMES[GROUP_THEME[g.id]]).toBeDefined()
  })
})

describe('read together for Po (15 April 1994, 09:31, Bangkok, male)', () => {
  const run = (g: (typeof GROUPS)[number]) => readTogether(g.id, g.arts, po, { today, names: { birth: 'Po' } })
  it('Chinese: Bazi, Zi Wei and Flying Stars side by side', () => {
    const t = run(GROUPS[0])
    expect(t.arts.map((a) => a.id)).toEqual(['bazi', 'ziwei', 'flyingstars'])
    const fact = (id: string, label: string) => t.arts.find((a) => a.id === id)!.facts.find((f) => f.label.startsWith(label))!.value
    expect(fact('bazi', 'Day Master')).toContain('辛')
    expect(fact('bazi', 'Useful')).toBe('Wood and Water')
    expect(fact('ziwei', '命宮')).toContain('廉貞 貪狼')
    expect(fact('ziwei', '大限')).toContain('福德')
    expect(fact('flyingstars', '命卦')).toMatch(/^6,/)
    // Wood and Water point east, south-east and north: all weak directions for a West-group Gua 6.
    const dir = t.notes.find((n) => n.title.startsWith('Directions'))!
    expect(dir.kind).toBe('differ')
    expect(dir.text).toContain('north (Water)')
  })
  it('Korean: Saju 용신 agrees with Bazi', () => {
    const t = run(GROUPS.find((g) => g.id === 'korean')!)
    expect(t.notes[0].kind).toBe('agree')
  })
  it('Thai and Indian: both put the rising sign in Taurus', () => {
    for (const id of ['thai', 'indian'] as const) {
      const t = run(GROUPS.find((g) => g.id === id)!)
      expect(t.notes.find((n) => n.title.includes('rising'))!.kind).toBe('agree')
    }
  })
  it('Western: Life Path 6 links to Venus, strong in Taurus', () => {
    const t = run(GROUPS.find((g) => g.id === 'western')!)
    expect(t.arts.map((a) => a.id)).toEqual(['western', 'numerology'])
    const n = t.notes.find((x) => x.title.includes('Venus'))!
    expect(n.kind).toBe('agree')
  })
  it('never throws, whatever the group, without a birth time', () => {
    const noTime = computeChart({ date: { year: 1994, month: 4, day: 15 }, time: null, timeZone: 'Asia/Bangkok', gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' })
    for (const g of GROUPS) {
      const t = readTogether(g.id, g.arts, noTime, { today })
      expect(t.arts.length).toBe(g.arts.length)
      for (const a of t.arts) expect(a.headline).not.toMatch(/^Could not summarise/)
    }
  })
})
