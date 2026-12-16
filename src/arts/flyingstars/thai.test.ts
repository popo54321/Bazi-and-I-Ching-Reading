import { describe, expect, it } from 'vitest'
import { plainProblems } from '../../reading/plainCheck.ts'
import type { Star } from '../../core/luoshu/index.ts'
import { fsMonth } from './calendarDays.ts'
import { kuaProfile } from './flyingstars.ts'
import type { Home } from './home.ts'
import { flyingStarsReading } from './reading.ts'
import { EN } from './words.ts'
import { TH } from './words.th.ts'

/** Art words a newcomer would not know; plain Thai must not use them. */
const BANNED_TH = ['ดาว', 'ยุค', 'กัว', 'ห้าเหลือง', 'ไท่ส่วย', 'สามสังหาร', 'ทิศปะทะ', 'ผังกำเนิด', 'ชี่', 'ธาตุ', 'ลักษณ์', 'แปดทิศ']
/** Any Latin letter: the Thai reading keeps no English or pinyin. */
const LATIN = /[A-Za-z]/

const tables = ['starFs', 'timeliness', 'pairText', 'formation', 'mansion', 'kua', 'officer', 'room', 'elementCure', 'plainKua', 'plainFormation', 'palace'] as const

describe('Flying Stars in Thai', () => {
  it('has every table filled for every key', () => {
    for (const t of tables) {
      const en = EN[t] as Record<string, unknown>
      const th = TH[t] as Record<string, unknown>
      for (const k of Object.keys(en)) {
        expect(th[k], `${t}.${k}`).toBeTruthy()
        if (typeof en[k] === 'object') for (const f of Object.keys(en[k] as object)) if (f !== 'good') expect((th[k] as Record<string, unknown>)[f], `${t}.${k}.${f}`).toBeTruthy()
      }
    }
    expect(TH.animal).toHaveLength(12)
    expect(TH.monthName).toHaveLength(12)
    expect(TH.plainNotes).toHaveLength(EN.plainNotes.length)
  })

  it('reads many people and homes in Thai with plain Thai and no English left', () => {
    let n = 0
    for (let y = 1950; y < 2010; y += 3)
      for (const g of ['male', 'female'] as const) {
        const kua = kuaProfile(y, g)
        const homes: Home[] = y % 4 === 0 ? [] : [{ id: 'a', name: 'บ้าน', facing: (y * 37.3) % 360, period: ((y % 9) + 1) as Star, year: y % 2 ? y : undefined }, { id: 'b', name: 'ที่ทำงาน', facing: (y * 11.9 + 4.4) % 360, period: (((y + 4) % 9) + 1) as Star }]
        for (const m of [0, 5, 11]) {
          const r = flyingStarsReading({ kua, homes, today: new Date(Date.UTC(2020 + (y % 8), m, 20)) }, 'th')
          expect(plainProblems(r, [], 'th')).toEqual([])
          const plain = [r.plainHeadline!, ...r.sections.flatMap((s) => [s.plainTitle!, ...(s.plain ?? [])])]
          for (const t of plain) for (const b of BANNED_TH) expect(t.includes(b), `${b} in ${t}`).toBe(false)
          const all = [r.headline, ...plain, ...r.sections.flatMap((s) => [s.title, ...s.paragraphs, ...(s.bullets ?? [])])]
          for (const t of all) {
            expect(t, t).not.toMatch(LATIN)
            expect(t, t).not.toMatch(/undefined|NaN|ทิศตรงกลาง/)
          }
          n++
        }
      }
    // Every period and facing, so every formation and sector text is read.
    const kua = kuaProfile(1987, 'female')
    for (let period = 1; period <= 9; period++)
      for (let facing = 0; facing < 360; facing += 3.5) {
        const r = flyingStarsReading({ kua, homes: [{ id: 'x', name: 'บ้าน', facing, period: period as Star }], today: new Date(Date.UTC(2026, Math.floor(facing) % 12, 20)) }, 'th')
        for (const t of [r.headline, ...r.sections.flatMap((s) => [s.title, ...s.paragraphs, ...(s.bullets ?? []), ...(s.plain ?? [])])]) expect(t, t).not.toMatch(LATIN)
        expect(plainProblems(r, [], 'th')).toEqual([])
        n++
      }
    expect(n).toBeGreaterThan(900)
  })

  it('gives the calendar reasons in Thai', () => {
    for (const d of fsMonth(2026, 12, 'th')) for (const a of ['move', 'renovate', 'start'] as const) for (const x of d.verdicts[a].reasons) expect(x).not.toMatch(LATIN)
  })
})
