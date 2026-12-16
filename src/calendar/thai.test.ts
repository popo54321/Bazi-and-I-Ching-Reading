// The shared calendar pages in Thai: every almanac word, officer, direction, solar term
// and purpose has Thai, and none of it is left in English.
import { describe, expect, it } from 'vitest'
import { ACTIVITY_EN, ACTIVITY_TH, activityWord, almanacFor, DIRECTION_TH, OFFICER_EN, OFFICER_TH, thActivity } from '../core/almanac/almanac.ts'
import { PURPOSES, PURPOSE_GROUPS } from './purposes.ts'
import { SOLAR_TERMS } from '../core/almanac/solarTerms.ts'
import { interact, parseChart, BRANCHES, STEMS } from '../core/ganzhi/index.ts'
import { MONTHS_SHORT_TH, MONTHS_TH, SOLAR_TERM_TH, WEEKDAY_TH } from './words.th.ts'
import { TH as BAZI_TH } from '../arts/bazi/words.th.ts'
import { GRADE_WORD } from '../core/tone/index.ts'

const LATIN = /[A-Za-z]/

describe('calendar words in Thai', () => {
  it('has Thai for every almanac activity word, with no English left', () => {
    for (const k of Object.keys(ACTIVITY_EN)) {
      expect(ACTIVITY_TH[k], k).toBeTruthy()
      expect(ACTIVITY_TH[k], k).not.toMatch(LATIN)
    }
    expect(Object.keys(ACTIVITY_TH).sort()).toEqual(Object.keys(ACTIVITY_EN).sort())
  })

  it('has Thai for every activity the almanac gives in a year', () => {
    const missing = new Set<string>()
    for (let m = 1; m <= 12; m++)
      for (let d = 1; d <= 28; d += 3) {
        const a = almanacFor(2027, m, d)
        for (const x of [...a.yi, ...a.ji, ...a.hours.flatMap((h) => [...h.yi, ...h.ji])]) if (thActivity(x) === x || LATIN.test(thActivity(x))) missing.add(x)
      }
    expect([...missing]).toEqual([])
  })

  it('keeps the English gloss for English readers', () => {
    expect(activityWord('移徙')).toBe('Moving house')
    expect(activityWord('移徙', 'en')).toBe('Moving house')
    expect(activityWord('移徙', 'th')).toBe('ย้ายบ้าน')
  })

  it('has Thai for every officer, direction, solar term, weekday, month and grade', () => {
    for (const k of Object.keys(OFFICER_EN)) expect(OFFICER_TH[k], k).toBeTruthy()
    for (let m = 1; m <= 12; m++) {
      const a = almanacFor(2027, m, 9)
      for (const d of Object.values(a.directions)) expect(DIRECTION_TH[d], d).toBeTruthy()
    }
    for (const t of SOLAR_TERMS) expect(SOLAR_TERM_TH[t.zh], t.zh).toBeTruthy()
    for (const w of ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']) expect(WEEKDAY_TH[w]).toBeTruthy()
    expect(MONTHS_TH).toHaveLength(12)
    expect(MONTHS_SHORT_TH).toHaveLength(12)
    const gradeTh = Object.values(GRADE_WORD).map((g) => g.th ?? '')
    for (const g of gradeTh) expect(g).toBeTruthy()
    const all = [...Object.values(OFFICER_TH), ...Object.values(DIRECTION_TH), ...Object.values(SOLAR_TERM_TH), ...gradeTh]
    for (const t of all) expect(t, t).not.toMatch(LATIN)
  })

  it('has Thai for every purpose and purpose group', () => {
    for (const p of [...PURPOSES, ...PURPOSE_GROUPS]) {
      expect(p.th, p.id).toBeTruthy()
      expect(p.th, p.id).not.toMatch(LATIN)
    }
  })

  it('words every day-to-chart relation in Thai', () => {
    const chart = parseChart({ year: '甲戌', month: '戊辰', day: '辛未', hour: '癸巳' })
    let seen = 0
    for (let k = 0; k < 60; k++) {
      const day = { stem: STEMS[k % 10], branch: BRANCHES[k % 12] }
      for (const r of interact(day, chart).relations) {
        seen++
        expect(r.chars, r.detail).toBeTruthy()
        const th = BAZI_TH.relDetail({
          kind: r.type,
          chars: r.chars ?? '',
          element: r.type === 'punishment' ? undefined : r.note,
          sub: r.type === 'punishment' ? r.note : undefined,
          outside: true,
          detail: r.detail,
        })
        expect(th, r.detail).not.toMatch(LATIN)
      }
    }
    expect(seen).toBeGreaterThan(20)
  })
})
