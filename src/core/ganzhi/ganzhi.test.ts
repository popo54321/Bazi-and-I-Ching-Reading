import { describe, expect, it } from 'vitest'
import { chartPairs, findFrames, fullPunishments, interact, PAIR_KINDS, pairRelations, parseChart, parsePillar, tenGod, type Branch, type Pillar } from '.'
import { natalInteractions } from '../../arts/bazi/natal.ts'
import type { PillarKey, SimplePillar } from '../../arts/bazi/pillars.ts'
import { relationsOf } from '../../arts/saju/relations.ts'
import { combines } from '../../arts/liuyao/liuyao.ts'
import { tenGod as exportTenGod } from '../../arts/bazi/claude/derive.ts'

const P = (gz: string): Pillar => parsePillar(gz)
const chart = (year: string, month: string, day: string, hour: string): SimplePillar[] =>
  (['year', 'month', 'day', 'hour'] as PillarKey[]).map((key, i) => ({ key, ...P([year, month, day, hour][i]) }))
const kinds = (a: string, b: string, order = PAIR_KINDS) => pairRelations(P(a), P(b), order).map((h) => h.kind)

describe('pair finder', () => {
  it('finds stem and branch relations in the order asked', () => {
    expect(kinds('庚午', '甲子')).toEqual(['stem-clash', 'clash'])
    // 寅巳: harm and punishment. Chinese order puts harm first; Saju asks for punishment first.
    expect(kinds('甲寅', '甲巳')).toEqual(['harm', 'punishment'])
    expect(kinds('甲寅', '甲巳', ['punishment', 'harm'])).toEqual(['punishment', 'harm'])
    expect(kinds('甲巳', '甲申')).toEqual(['six-combine', 'destruction', 'punishment'])
    expect(kinds('甲子', '甲未', [...PAIR_KINDS, 'wonjin'])).toEqual(['harm', 'wonjin'])
    expect(kinds('甲午', '乙午')).toEqual(['self-punishment'])
  })
  it('keeps the order of the two characters and notes the element or punishment', () => {
    expect(pairRelations(P('己丑'), P('甲子'))).toEqual([
      { kind: 'stem-combine', a: '己', b: '甲', note: 'Earth' },
      { kind: 'six-combine', a: '丑', b: '子', note: 'Earth' },
    ])
    expect(pairRelations(P('甲卯'), P('甲子'), ['punishment'])).toEqual([{ kind: 'punishment', a: '卯', b: '子', note: 'rude' }])
    expect(pairRelations(P('甲子'), P('甲午'), ['clash'])).toEqual([{ kind: 'clash', a: '子', b: '午' }])
  })
  it('finds 伏吟 and 反吟 on whole pillars only when asked', () => {
    expect(kinds('庚午', '庚午')).toEqual(['self-punishment'])
    expect(kinds('庚午', '庚午', ['fu-yin', 'fan-yin'])).toEqual(['fu-yin'])
    expect(pairRelations(P('庚午'), P('甲子'), ['fu-yin', 'fan-yin'])).toEqual([{ kind: 'fan-yin', a: '庚午', b: '甲子' }])
  })
  it('walks each pair of a chart once, earlier pillar first', () => {
    const hits = chartPairs(chart('庚午', '戊寅', '甲子', '丙寅'))
    expect(hits.map((h) => [h.i, h.j, h.hit.kind])).toEqual([
      [0, 2, 'stem-clash'],
      [0, 2, 'clash'],
    ])
    expect(chartPairs(chart('甲子', '甲子', '甲未', '甲子'), ['wonjin']).map((h) => [h.a.key, h.b.key])).toEqual([
      ['year', 'day'],
      ['month', 'day'],
      ['day', 'hour'],
    ])
  })
})

describe('frame finder', () => {
  const at = (ps: SimplePillar[]) => (b: Branch) => ps.filter((p) => p.branch === b).map((p) => p.key)
  it('counts a half three-harmony frame only with the cardinal branch', () => {
    expect(findFrames(at(chart('庚午', '戊寅', '甲子', '丙寅')))).toEqual([
      { kind: 'half-three-harmony', trio: ['寅', '午', '戌'], element: 'Fire', at: [['month', 'hour'], ['year'], []], present: ['寅', '午'] },
    ])
    expect(findFrames(at(chart('甲申', '甲辰', '甲寅', '甲寅')))).toEqual([])
  })
  it('counts an outside branch as there, and only frames holding it', () => {
    const ps = chart('甲申', '甲寅', '甲寅', '甲寅')
    expect(findFrames(at(ps), '子').map((f) => [f.kind, f.present])).toEqual([['half-three-harmony', ['申', '子']]])
    expect(findFrames(at(chart('甲辰', '甲寅', '甲寅', '甲寅')), '申')).toEqual([])
    expect(findFrames(at(chart('甲申', '甲辰', '甲寅', '甲寅')), '子').map((f) => [f.kind, f.at])).toEqual([['three-harmony', [['year'], [], ['month']]]])
  })
  it('finds full three-way punishments', () => {
    expect(fullPunishments(at(chart('甲寅', '甲巳', '甲申', '甲子'))).map((f) => f.trio.join(''))).toEqual(['寅巳申'])
    expect(fullPunishments(at(chart('甲寅', '甲巳', '甲子', '甲子')))).toEqual([])
  })
})

describe('each caller keeps its own words', () => {
  const natal = chart('庚午', '戊寅', '甲子', '丙寅')
  it('interact: simplified characters, a dash between the characters, 伏吟 and 反吟', () => {
    const r = interact(P('庚午'), parseChart({ year: '庚午', month: '戊寅', day: '甲子', hour: '丙寅' })).relations
    expect(r.map((x) => [x.zh, x.with.join('+'), x.chars])).toEqual([
      ['自刑', 'year', '午–午'],
      ['伏吟', 'year', '庚午'],
      ['天干冲', 'day', '庚–甲'],
      ['六冲', 'day', '午–子'],
      ['反吟/天克地冲', 'day', '甲子'],
      ['半合', 'month+hour', '午寅'],
    ])
    expect(r[2].detail).toBe('庚–甲 clash')
    expect(r[5].detail).toBe('午寅 half Fire frame')
    // A half frame from the day's own cardinal branch counts; the chart alone needs it too.
    const d = interact(P('甲子'), parseChart({ year: '甲申', day: '甲寅' })).relations
    expect(d.map((x) => [x.zh, x.chars])).toEqual([['半合', '子申']])
    expect(interact(P('甲申'), parseChart({ year: '甲辰', day: '甲寅' })).relations.filter((x) => x.zh === '半合')).toEqual([])
    const full = interact(P('甲巳'), parseChart({ year: '甲午', day: '甲未' })).relations
    expect(full.at(-1)).toMatchObject({ type: 'directional', zh: '三会', detail: 'Completes 巳午未 Fire frame', with: ['year', 'day'] })
  })
  it('natalInteractions: traditional characters, no dash, English names', () => {
    expect(natalInteractions(natal).map((x) => [x.zh, x.en, x.detail, x.pillars.join('+')])).toEqual([
      ['天干沖', 'Stem clash', '庚甲 clash', 'year+day'],
      ['六沖', 'Clash', '午子 clash', 'year+day'],
      ['半合', 'Half three harmony', '寅午 half Fire frame', 'month+hour+year'],
    ])
    const dir = natalInteractions(chart('甲巳', '甲午', '甲未', '甲寅'))
    expect(dir.find((x) => x.en === 'Directional combination')).toMatchObject({ zh: '三會', detail: '巳午未 complete Fire frame' })
    expect(natalInteractions(chart('甲寅', '甲巳', '甲申', '甲子')).at(-1)).toMatchObject({ zh: '三刑', detail: '寅巳申 complete punishment' })
  })
  it('Saju relationsOf: Korean names, punishment before harm, 원진 and 方合', () => {
    expect(relationsOf(natal).map((x) => [x.ko, x.hanja, x.detail])).toEqual([
      ['천간충', '天干沖', '庚甲 clash'],
      ['충', '沖', '午子 clash'],
      ['반합', '半合', '寅午 half Fire frame'],
    ])
    const r = relationsOf(chart('甲寅', '甲巳', '甲子', '甲未'))
    expect(r.map((x) => x.ko)).toEqual(['형', '해', '해', '원진'])
    expect(r[0]).toMatchObject({ detail: '寅巳 punishment: 무은지형 (無恩之刑, ungrateful)', punish: 'ungrateful', chars: '寅巳' })
    expect(relationsOf(chart('甲巳', '甲午', '甲未', '甲寅')).find((x) => x.ko === '방합')).toMatchObject({ hanja: '方合', toward: 'Fire' })
  })
  it('liuyao 六合 and the export Ten God labels use the shared tables', () => {
    expect(combines('子', '丑')).toBe(true)
    expect(combines('丑', '子')).toBe(true)
    expect(combines('子', '子')).toBe(false)
    expect(combines('子', '午')).toBe(false)
    expect(tenGod('甲', '乙')).toBe('劫财')
    expect(exportTenGod('甲', '乙')).toBe('Rob Wealth 劫財')
    expect(exportTenGod('甲', '庚')).toBe('Seven Killings 七殺')
    expect(exportTenGod('甲', '丁')).toBe('Hurting Officer 傷官')
  })
})
