import { describe, expect, it } from 'vitest'
import { plainProblems } from '../../reading/plainCheck.ts'
import type { Reading } from '../../reading/types.ts'
import { readPlumBlossom, type CastInput } from './cast.ts'
import { HEXAGRAMS } from './data.ts'
import { plumReading } from './reading.ts'
import { SIGN_GROUPS } from './signs.ts'
import { TOPICS } from './texts.ts'
import { EN } from './words.ts'
import { HEX_NAME_TH, TH } from './words.th.ts'

const ENGLISH = /\b(the|and|you|your|is|of|to|with|line|trigram|hexagram|body|use|month|days?|undefined)\b/i
const lines = (r: Reading) => [r.headline, r.plainHeadline!, ...r.sections.flatMap((s) => [s.title, s.plainTitle!, ...s.paragraphs, ...(s.bullets ?? []), ...(s.plain ?? [])])]
const at = { year: 2027, month: 4, day: 2, hour: 16, minute: 5 }

describe('Plum Blossom in Thai', () => {
  it('has every table filled for every key', () => {
    for (const h of HEXAGRAMS) {
      expect(HEX_NAME_TH[h.num], `name ${h.num}`).toBeTruthy()
      expect(TH.hexText[h.num].gist, `gist ${h.num}`).toBeTruthy()
      expect(TH.hexText[h.num].advice, `advice ${h.num}`).toBeTruthy()
    }
    for (const t of TOPICS) {
      expect(TH.topic[t]).toBeTruthy()
      expect(TH.topicPlain[t]).toBeTruthy()
      for (const rel of Object.keys(EN.topicRelation[t]) as (keyof (typeof EN.topicRelation)['general'])[]) expect(TH.topicRelation[t][rel], `${t} ${rel}`).toBeTruthy()
    }
    for (const k of Object.keys(EN.trigramImage)) expect(TH.trigramImage[k]).toBeTruthy()
    for (const g of SIGN_GROUPS) {
      expect(TH.signGroup[g.id]).toBeTruthy()
      expect(TH.sign[g.id].length, g.id).toBe(g.signs.length)
    }
    for (const k of Object.keys(EN.direction)) expect(TH.direction[k]).toBeTruthy()
  })

  it('reads every hexagram, moving line and topic in Thai with plain Thai and no English left', () => {
    for (let a = 1; a <= 8; a++)
      for (let b = 1; b <= 8; b++)
        for (let c = 1; c <= 6; c++) {
          const cast = readPlumBlossom({ method: 'three-numbers', a, b, c })
          for (const t of TOPICS) {
            const r = plumReading(cast, t, undefined, 'th')
            expect(plainProblems(r, [], 'th'), `${a} ${b} ${c} ${t}`).toEqual([])
            for (const x of lines(r)) expect(x, x).not.toMatch(ENGLISH)
          }
        }
  })

  it('reads every way of casting in Thai', () => {
    const inputs: CastInput[] = [
      { method: 'time', year: 2026, month: 12, day: 15, hour: 10, minute: 0 },
      { method: 'numbers', a: 5, b: 9, addHour: at },
      { method: 'numbers', a: 5, b: 9 },
      { method: 'count', n: 13, addHour: at },
      { method: 'word', text: 'สวัสดี ปีใหม่' },
      { method: 'word', text: 'ดอกเหมย' },
      ...SIGN_GROUPS.flatMap((g) => g.signs.map((_, i): CastInput => ({ method: 'sign', sign: `${g.id}:${i}`, direction: ['n', 'sw', 'e'][i % 3], addHour: at }))),
    ]
    for (let m = 1; m <= 12; m++) inputs.push({ method: 'time', year: 2027, month: m, day: 9, hour: 7 + m, minute: 0 })
    for (const input of inputs) {
      const r = plumReading(readPlumBlossom(input), 'health', 'งานใหม่?', 'th')
      expect(plainProblems(r, [], 'th'), input.method).toEqual([])
      for (const x of lines(r)) expect(x, x).not.toMatch(ENGLISH)
      expect(r.sections.find((s) => s.id === 'cast')!.bullets!.length).toBeGreaterThanOrEqual(3)
    }
  })
})
