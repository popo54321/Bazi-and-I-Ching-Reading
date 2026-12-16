import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import { findPatterns } from './patterns.ts'
import { ziweiReading } from './reading.ts'
import { EN } from './words.ts'
import { TH } from './words.th.ts'
import { PATTERN_TH } from './plainTexts.th.ts'
import { ziweiChart, type PalaceName } from './chart.ts'
import type { MainStar } from './stars.ts'
import { flowMonth } from './flow.ts'

/** Art words a Thai newcomer would not know; plain mode must not use them. */
const BANNED_TH = ['ตำหนัก', 'ดาวแปร', 'ดาวหลัก', 'จื่อเวย', 'ก้านฟ้า', 'กิ่งดิน', 'ธาตุประจำดวง', 'อายุแบบจีน', 'ผังดวง', 'ดาว']
const ENGLISH = /\b(the|and|your|you|is|in|of|to|with|palace|star|stars|year|life|body|this|from|for|undefined)\b/i

const chart = (y: number, m: number, d: number, h: number, gender: 'male' | 'female') =>
  ziweiChart(
    computeChart({ date: { year: y, month: m, day: d }, time: { hour: h, minute: 20 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender, useTrueSolarTime: false, ziHourRule: 'next-day' } as ChartInput),
  )!
const today = new Date('2026-12-15T05:00:00Z')

describe('Zi Wei Dou Shu in Thai', () => {
  it('has every table filled for every key', () => {
    for (const s of Object.keys(EN.mainStar) as MainStar[]) {
      for (const f of ['en', 'gloss', 'element', 'nature', 'strengths', 'watch'] as const) expect(TH.mainStar[s][f], `${s}.${f}`).toBeTruthy()
      for (const p of Object.keys(EN.palace) as PalaceName[]) expect(TH.mainStar[s].in[p], `${s}.${p}`).toBeTruthy()
      for (const f of Object.keys(EN.plainStar[s]) as (keyof (typeof EN.plainStar)[MainStar])[]) expect(TH.plainStar[s][f], `plain ${s}.${f}`).toBeTruthy()
      expect(TH.strengthBrief[s]).toBeTruthy()
    }
    for (const p of Object.keys(EN.palace) as PalaceName[]) {
      expect(TH.palace[p].en && TH.palace[p].theme && TH.palace[p].period).toBeTruthy()
      for (const h of ['祿', '權', '科', '忌'] as const) expect(TH.palace[p].hua[h], `${p}.${h}`).toBeTruthy()
      expect(TH.plainArea[p].area && TH.plainArea[p].short).toBeTruthy()
    }
    for (const k of Object.keys(EN.pair)) expect(TH.pair[k], k).toBeTruthy()
    for (const k of Object.keys(EN.aux)) expect(TH.aux[k]?.en && TH.aux[k]?.text, k).toBeTruthy()
    for (const k of Object.keys(EN.minor)) expect(TH.minor[k], k).toBeTruthy()
    for (const k of Object.keys(EN.bright) as (keyof typeof EN.bright)[]) expect(TH.bright[k]).toBeTruthy()
    for (const k of Object.keys(EN.auxPlain)) expect(TH.auxPlain[k], k).toBeTruthy()
    for (const k of Object.keys(EN.bodyTheme) as PalaceName[]) expect(TH.bodyTheme[k], k).toBeTruthy()
    for (const k of Object.keys(EN.plainBody) as PalaceName[]) expect(TH.plainBody[k], k).toBeTruthy()
  })

  it('reads many charts in Thai with plain Thai and no English left', () => {
    const seen = new Set<string>()
    for (let y = 1950; y <= 2024; y += 3)
      for (const m of [1, 4, 7, 10])
        for (const h of [0, 5, 11, 17, 23]) {
          const c = chart(y, m, (y + m * 3) % 28 + 1, h, (y + h) % 2 ? 'male' : 'female')
          for (const p of findPatterns(c)) {
            seen.add(p.id)
            expect(PATTERN_TH[p.id], p.id).toBeTruthy()
          }
          const r = ziweiReading(c, today, 'th')
          expect(plainProblems(r, [], 'th')).toEqual([])
          for (const t of [r.plainHeadline!, ...r.sections.flatMap((s) => [s.plainTitle!, ...(s.plain ?? [])])])
            for (const b of BANNED_TH) expect(t.includes(b), `${b} in "${t}"`).toBe(false)
          const all = [r.headline, r.plainHeadline!, ...r.sections.flatMap((s) => [s.title, s.plainTitle!, ...s.paragraphs, ...(s.bullets ?? []), ...(s.plain ?? [])])]
          for (const t of all) expect(t, t).not.toMatch(ENGLISH)
          for (const t of all) expect(t, t).not.toMatch(/[A-Za-z]{3,}/)
        }
    expect(seen.size).toBeGreaterThan(20)
  }, 60_000)

  it('words every day reason in Thai', () => {
    const c = chart(1994, 4, 15, 9, 'male')
    for (let m = 1; m <= 12; m++)
      for (const d of flowMonth(c, 2026, m)) for (const r of d.why) expect(TH.dayReason(r)).not.toMatch(/[A-Za-z]{3,}/)
  })
})
