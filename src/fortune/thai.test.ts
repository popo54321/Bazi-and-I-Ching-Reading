import { describe, expect, it } from 'vitest'
import { BRANCHES, STEMS, type Branch, type Stem } from '../core/ganzhi/index.ts'
import { castYao, judge, YAO_TOPICS } from '../arts/liuyao/liuyao.ts'
import { EN as YAO_EN } from '../arts/liuyao/words.ts'
import { TH as YAO_TH } from '../arts/liuyao/words.th.ts'
import { buildChart, castLiuren, leaning } from '../arts/daliuren/daliuren.ts'
import { EN as LR_EN } from '../arts/daliuren/words.ts'
import { TH as LR_TH } from '../arts/daliuren/words.th.ts'
import { castByTime, countPalaces, PALACES, XLR_TOPICS } from '../arts/xiaoliuren/xiaoliuren.ts'
import { TH as XLR_TH } from '../arts/xiaoliuren/words.th.ts'

const ENGLISH = /\b(the|and|your|you|line|day|month|week|it|is|of|to|with|void|start|end|middle|general|hour|stops|wood|fire|earth|metal|water)\b/i
const clean = (t: string) => {
  expect(t, t).toBeTruthy()
  expect(t, t).not.toMatch(/undefined|NaN/)
  expect(t, t).not.toMatch(ENGLISH)
}

describe('fortune arts in Thai', () => {
  it('has every table filled for every key', () => {
    for (const k of Object.keys(YAO_EN.relative) as (keyof typeof YAO_EN.relative)[]) {
      clean(YAO_TH.relative[k].en)
      clean(YAO_TH.relative[k].means)
    }
    for (const k of Object.keys(YAO_EN.spirit) as (keyof typeof YAO_EN.spirit)[]) clean(YAO_TH.spirit[k])
    for (const t of YAO_TOPICS) {
      clean(YAO_TH.topic[t.id].label)
      clean(YAO_TH.topic[t.id].why)
    }
    for (const k of Object.keys(YAO_EN.season) as (keyof typeof YAO_EN.season)[]) clean(YAO_TH.season[k])
    for (const p of PALACES) {
      clean(XLR_TH.palace[p.name].en)
      clean(XLR_TH.palace[p.name].plain)
      for (const t of XLR_TOPICS) clean(XLR_TH.palace[p.name].answers[t.id])
    }
    for (const t of XLR_TOPICS) clean(XLR_TH.topic[t.id])
    for (const k of Object.keys(LR_EN.method) as (keyof typeof LR_EN.method)[]) clean(LR_TH.method[k])
    for (const k of Object.keys(LR_EN.general) as (keyof typeof LR_EN.general)[]) {
      expect(LR_TH.general[k].good, k).toBe(LR_EN.general[k].good)
      clean(LR_TH.general[k].means)
    }
    for (const k of Object.keys(LR_EN.kin) as (keyof typeof LR_EN.kin)[]) {
      clean(LR_TH.kin[k])
      clean(LR_TH.kinName[k])
    }
    for (const k of Object.keys(LR_EN.rel) as (keyof typeof LR_EN.rel)[]) clean(LR_TH.rel[k])
  })

  it('judges many 六爻 casts in Thai with no English left, and the same weights as in English', () => {
    let seed = 11
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648), seed / 2147483648)
    for (let k = 0; k < 200; k++) {
      const vals = Array.from({ length: 6 }, () => (6 + Math.floor(rnd() * 4)) as 6 | 7 | 8 | 9)
      const c = castYao(vals, { year: 2020 + (k % 8), month: 1 + (k % 12), day: 1 + (k % 28), hour: k % 24, minute: 0 })
      for (const t of YAO_TOPICS) {
        const th = judge(c, t.id, 'th')
        const en = judge(c, t.id)
        expect(th.points.map((p) => p.weight)).toEqual(en.points.map((p) => p.weight))
        expect(th.tone).toBe(en.tone)
        for (const p of th.points) clean(p.text)
      }
    }
  })

  it('reads many 大六壬 boards and 小六壬 counts in Thai with no English left', () => {
    for (let d = 0; d < 60; d++)
      for (const h of BRANCHES) {
        const c = buildChart(STEMS[d % 10] as Stem, BRANCHES[d % 12] as Branch, h, BRANCHES[(d * 5) % 12] as Branch)
        const th = leaning(c, 'th')
        expect(th.points.map((p) => p.weight)).toEqual(leaning(c).points.map((p) => p.weight))
        for (const p of th.points) clean(p.text)
        clean(LR_TH.label(c))
      }
    for (let k = 0; k < 100; k++) {
      const at = { year: 2020 + (k % 8), month: 1 + (k % 12), day: 1 + (k % 28), hour: k % 24, minute: 30 }
      const c = castLiuren(at)
      clean(LR_TH.label(c))
      expect(LR_TH.label(c)).toContain('หลัง')
      const r = castByTime(at)
      clean(XLR_TH.timeLabel(r))
      clean(XLR_TH.steps(r))
    }
    clean(XLR_TH.steps(countPalaces(3, 5, 7)))
  })
})
