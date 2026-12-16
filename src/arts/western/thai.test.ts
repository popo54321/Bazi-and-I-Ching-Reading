import { describe, expect, it } from 'vitest'
import { SIGNS } from '../../astro/ephemeris.ts'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import { westernChart } from './western.ts'
import { westernReading } from './reading.ts'
import { EN, type Key } from './words.ts'
import { TH } from './words.th.ts'

/** Art words a Thai newcomer would not know; plain mode must not use them. */
// กุม also starts ราศีกุมภ์, so it is matched with care.
const BANNED_TH = [/เรือน/, /ลัคนา/, /ดาว/, /กุม(?!ภ)/, /เล็ง/, /ตรีโกณ/, /จตุโกณ/, /โยค/, /โหนด/, /ลิลิธ/, /ถอยหลัง/, /โปรเกรส/, /ราศีจร/, /สถิร/, /อุภัย/, /เกษตร/, /อุจจ์/, /นิจ/, /ธาตุ/, /จุดกลางฟ้า/]
const ENGLISH = /\b(the|and|your|you|is|in|of|to|with|sign|house|planet|moon|sun|rising|undefined|NaN)\b/i

const today = new Date('2026-12-15T05:00:00Z')

describe('Western astrology in Thai', () => {
  it('has every table filled for every key', () => {
    for (const s of SIGNS) {
      expect(TH.sign[s]).toBeTruthy()
      for (const f of ['keywords', 'profile', 'gift', 'shadow'] as const) expect(TH.signText[s][f], `${s}.${f}`).toBeTruthy()
      expect(TH.plainMoonNeed[s], s).toBeTruthy()
    }
    for (const k of Object.keys(EN.pointText) as Key[]) {
      expect(TH.point[k] && TH.label[k] && TH.pointText[k].role && TH.pointText[k].asks && TH.plainPoint[k], k).toBeTruthy()
    }
    expect(TH.houseText).toHaveLength(12)
    for (const t of [
      [EN.aspectText, TH.aspectText],
      [EN.aspectName, TH.aspectName],
      [EN.elementText, TH.elementText],
      [EN.modalityText, TH.modalityText],
      [EN.dignityText, TH.dignityText],
      [EN.dignityName, TH.dignityName],
      [EN.phaseName, TH.phaseName],
      [EN.phaseText, TH.phaseText],
      [EN.plainElement, TH.plainElement],
      [EN.plainMode, TH.plainMode],
      [EN.plainPhase, TH.plainPhase],
      [EN.plainLink, TH.plainLink],
      [EN.plainForce, TH.plainForce],
      [EN.hourUse, TH.hourUse],
      [EN.hourLine, TH.hourLine],
    ] as Record<string, unknown>[][])
      for (const k of Object.keys(t[0])) expect(t[1][k], k).toBeTruthy()
    for (const v of [...Object.values(TH.hourLine), ...TH.quarter.map((q) => q.name + q.text)]) expect(v).not.toMatch(/[A-Za-z]{3,}/)
  })

  it('reads many charts in Thai with plain Thai and no English left', () => {
    for (let y = 1945; y <= 2020; y += 5)
      for (const m of [2, 6, 10])
        for (const t of [null, { hour: 4, minute: 20 }, { hour: 17, minute: 5 }]) {
          const place = (y + m) % 4 === 0 ? {} : { longitude: 100.5, latitude: 13.75 }
          const input = { date: { year: y, month: m, day: (y % 27) + 1 }, time: t, timeZone: 'Asia/Bangkok', gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day', ...place } as ChartInput
          const b = computeChart(input)
          const r = westernReading(westernChart(b.utcMillis, { timeKnown: !!t, latitude: input.latitude, longitude: input.longitude }), today, 'th')
          expect(plainProblems(r, [], 'th')).toEqual([])
          for (const s of [r.plainHeadline!, ...r.sections.flatMap((s) => [s.plainTitle!, ...(s.plain ?? [])])])
            for (const w of BANNED_TH) expect(w.test(s), `${w} in "${s}"`).toBe(false)
          const all = [r.headline, r.plainHeadline!, ...r.sections.flatMap((s) => [s.title, s.native ?? '', s.plainTitle!, ...s.paragraphs, ...(s.bullets ?? []), ...(s.plain ?? [])])]
          for (const s of all) {
            expect(s, s).not.toMatch(ENGLISH)
            expect(s, s).not.toMatch(/[A-Za-z]{3,}/)
          }
        }
  }, 120_000)
})
