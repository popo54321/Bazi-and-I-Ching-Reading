import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import type { NameEntry } from './names.ts'
import { numerologyChart, numerologyReading } from './reading.ts'
import { EN } from './words.ts'
import { TH } from './words.th.ts'

/** Numerology words a Thai newcomer would not know; plain mode must not use them. */
const BANNED_TH = [
  'เลขเส้นทางชีวิต',
  'เลขแสดงออก',
  'เลขหัวใจ',
  'เลขบุคลิกภาพ',
  'เลขวุฒิภาวะ',
  'มาสเตอร์',
  'หนี้กรรม',
  'บทเรียนกรรม',
  'ช่วงรุ่ง',
  'บททดสอบ',
  'แก่นปี',
  'อักษรจร',
  'ปีส่วนตัว',
  'เดือนส่วนตัว',
  'ปีสากล',
  'พีทาโกรัส',
  'แคลเดียน',
  'ไคโร',
  'เดโคซ',
  'จิตใต้สำนึก',
  'พยัญชนะ',
  'ราหู',
  'เกตุ',
]
/** Common English words; names typed in Latin letters and single letters (A, Y) are allowed. */
const ENGLISH = /\b(the|and|your|you|is|in|of|to|with|for|from|this|year|life|number|path|name|age|ages|master|karmic|good|weak|mixed|total|vowel|consonant|undefined|NaN)\b/i

const base = (date: ChartInput['date'], time: ChartInput['time']) => computeChart({ date, time, timeZone: 'Asia/Bangkok', gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' })
const NAMES = ['Anna Lee', 'Christopher Robin Milne', 'Yvonne Ayers Lynn', 'Mary Jane Watson', 'Bo Ng', 'Zachary Quinn Taylor', 'Somchai Jaidee', 'Eleanor Mary Whitfield']
const THAI = ['สมชาย ใจดี', 'มิลิน ถิ่นไทใจดี', 'กมล', 'ณัฐพล ศรีสุข']

describe('Numerology in Thai', () => {
  it('has every table filled for every key', () => {
    for (const k of Object.keys(EN.number).map(Number)) {
      for (const f of Object.keys(EN.number[k]) as (keyof (typeof EN.number)[1])[]) expect(TH.number[k][f], `${k}.${f}`).toBeTruthy()
      expect(TH.number[k].strengths.length).toBe(EN.number[k].strengths.length)
      expect(TH.theme[k]).toBeTruthy()
      expect(TH.plain.p[k], `plain ${k}`).toBeTruthy()
      for (const f of Object.keys(EN.plain.p[k]) as (keyof (typeof EN.plain.p)[1])[]) expect(TH.plain.p[k][f], `plain ${k}.${f}`).toBeTruthy()
    }
    const tables = ['personalYear', 'masterYear', 'personalMonth', 'daySuits', 'pinnacle', 'challenge', 'karmicDebt', 'lesson', 'bridge', 'cheiroSingle', 'thaiTotal', 'thaiPair'] as const
    for (const t of tables) for (const k of Object.keys(EN[t])) expect((TH[t] as Record<string, unknown>)[k], `${t}.${k}`).toBeTruthy()
    const plainTables = ['shortTheme', 'year', 'masterYear', 'chapter', 'lesson', 'missing', 'habit', 'old', 'balance', 'month'] as const
    for (const t of plainTables) for (const k of Object.keys(EN.plain[t])) expect((TH.plain[t] as Record<string, unknown>)[k], `plain ${t}.${k}`).toBeTruthy()
    for (let n = 10; n <= 52; n++) expect(!!TH.cheiro(n)).toBe(!!EN.cheiro(n))
    for (let n = 0; n <= 8; n++) {
      expect(TH.challengeBrief(n)).toBeTruthy()
      expect(TH.bridgeBrief(n)).toBeTruthy()
    }
    for (let n = 1; n <= 9; n++) expect(TH.lessonBrief(n) && TH.yearTextBrief(n)).toBeTruthy()
  })

  it('reads many charts in Thai with plain Thai and no English left', () => {
    let n = 0
    for (let year = 1930; year <= 2020; year += 3)
      for (const [month, day] of [[1, 1], [4, 13], [5, 15], [9, 19], [11, 22], [12, 31], [7, 4], [3, 16]]) {
        const entry: NameEntry = { birth: NAMES[n % NAMES.length], current: n % 3 ? undefined : 'Sam Lee', thai: n % 2 ? THAI[n % THAI.length] : undefined, y: (['auto', 'vowel', 'consonant'] as const)[n % 3] }
        const c = numerologyChart(base({ year, month, day }, n % 5 ? { hour: 6, minute: 0 } : { hour: 20, minute: 30 }), n % 7 ? entry : n % 2 ? { thai: 'กมล' } : {}, new Date(Date.UTC(2015 + (n % 15), n % 12, 1 + (n % 27))))
        const r = numerologyReading(c, 'th')
        n++
        expect(plainProblems(r, [], 'th')).toEqual([])
        for (const t of [r.plainHeadline!, ...r.sections.flatMap((s) => [s.plainTitle!, ...(s.plain ?? [])])]) for (const b of BANNED_TH) expect(t.includes(b), `${b} in "${t}"`).toBe(false)
        const all = [r.headline, r.plainHeadline!, ...r.sections.flatMap((s) => [s.title, s.native ?? '', s.plainTitle!, ...s.paragraphs, ...(s.bullets ?? []), ...(s.plain ?? [])])]
        for (const t of all) expect(t, t).not.toMatch(ENGLISH)
      }
  })
})
