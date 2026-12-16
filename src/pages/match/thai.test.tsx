import { beforeAll, describe, expect, it, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../../chart/engine/chart.ts'
import { gdPerson } from '../../calendar/gooddays/person.ts'
import { _resetPeopleCache } from '../../people/people.ts'
import MatchPage from './MatchPage.tsx'
import { compare, matchText } from '../../match/match.ts'
import { PURPOSES, type MatchPerson } from '../../match/types.ts'
import { matchAdvice } from '../../match/advice.ts'
import { EN } from '../../match/words.ts'
import { TH } from '../../match/words.th.ts'

// Server rendering reads the language from the server snapshot (always English), so the page test forces Thai here.
vi.mock('../../i18n/lang.ts', async (orig) => {
  const real = await orig<typeof import('../../i18n/lang.ts')>()
  return { ...real, useLang: () => ['th', real.setLang] as const }
})

const mem = new Map<string, string>()
beforeAll(() => {
  globalThis.localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, String(v)),
    removeItem: (k: string) => void mem.delete(k),
    clear: () => mem.clear(),
    key: (i: number) => [...mem.keys()][i] ?? null,
    get length() {
      return mem.size
    },
  } as Storage
})

const base = { timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, useTrueSolarTime: false, ziHourRule: 'next-day' as const }
/** Varied people: dates across 60 years, some without a birth time, both genders, some with a saved birth name. */
const people: MatchPerson[] = Array.from({ length: 18 }, (_, i) => {
  const time = i % 5 === 3 ? null : { hour: (i * 3) % 24, minute: (i * 17) % 60 }
  const date = { year: 1950 + ((i * 7) % 60), month: 1 + ((i * 5) % 12), day: 1 + ((i * 11) % 28) }
  const p = gdPerson(computeChart({ ...base, date, time, gender: i % 3 === 0 ? 'female' : 'male' }), `คน${i}`)
  return i % 4 === 1 ? { ...p, names: { birth: 'John Smith Doe', y: 'vowel' as const } } : p
})
const today = new Date(2026, 11, 15)

/** Common English words that must not survive in a Thai line. The arts' own Latin terms (Drik Panchang) are not in the list. */
const ENGLISH = /\b(the|and|of|is|are|in|on|to|your|you|with|for|good|hard|mixed|day|year|sign|signs|star|stars|palace|branch|element|match|undefined|NaN)\b/i

describe('Compatibility in Thai', () => {
  it('has Thai for every table key', () => {
    for (const k of Object.keys(EN.branch) as (keyof typeof EN.branch)[]) expect(TH.branch[k]).toBeTruthy()
    for (const k of Object.keys(EN.godLove) as (keyof typeof EN.godLove)[]) {
      expect(TH.godLove[k]('a', 'b')).toBeTruthy()
      expect(TH.godWork[k]('a', 'b')).toBeTruthy()
    }
    for (const k of Object.keys(EN.place) as (keyof typeof EN.place)[]) expect(TH.place[k].text).toBeTruthy()
    for (const k of Object.keys(EN.artName) as (keyof typeof EN.artName)[]) {
      expect(TH.artName[k]).toBeTruthy()
      expect(TH.method[k]).toBeTruthy()
    }
    for (const k of Object.keys(EN.aspectVerb) as (keyof typeof EN.aspectVerb)[]) expect(TH.aspectName(k)).toBeTruthy()
    for (let n = 1; n <= 9; n++) expect(TH.yearNote(2026, 'a', n, 'b', n)).not.toMatch(/undefined/)
    for (const n of [11, 22, 33]) expect(TH.sameYear(n, 2026)).not.toMatch(/undefined/)
  })

  it('reads many pairs in Thai, for every kind of bond, advice included, with no English left', () => {
    let lines = 0
    for (let i = 0; i < people.length; i++)
      for (let j = 0; j < people.length; j += 2) {
        if (i === j) continue
        for (const purpose of [PURPOSES[(i + j) % 6], PURPOSES[(i + j + 3) % 6]]) {
          const m = compare(people[i], people[j], purpose, today, 'th')
          const v = matchAdvice(m, people[i], people[j], 'th')
          const all = [
            ...m.arts.flatMap((a) => [a.name, a.headline, a.method, ...a.points.flatMap((p) => [p.text, ...(p.plain ? [p.plain] : []), ...(p.term ? [p.term] : [])])]),
            ...m.skipped.flatMap((s) => [s.name, s.why]),
            ...v.watch.flatMap((x) => [x.title, x.tip, ...x.arts]),
            ...v.roles.flatMap((r) => r.roles.flatMap((x) => [x.text, ...x.arts])),
            ...v.roleNotes,
          ]
          for (const t of all) {
            expect(t, t).not.toMatch(ENGLISH)
            expect(t, t).toMatch(/[ก-๙]/)
            lines++
          }
        }
      }
    expect(lines).toBeGreaterThan(3000)
  })

  it('keeps the same scores in both languages, and the text for an AI chat in English', () => {
    const en = compare(people[0], people[1], 'love', today)
    const th = compare(people[0], people[1], 'love', today, 'th')
    expect(th.arts.map((a) => [a.score, a.tone])).toEqual(en.arts.map((a) => [a.score, a.tone]))
    expect(matchText(en, people[0], people[1])).toContain('Compatibility (partner)')
  })

  it('shows the page in Thai', () => {
    const place = { name: 'Bangkok', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }
    const form = (name: string, date: string, time: string, gender: string) => ({ name, date, time, timeUnknown: false, place, manualZone: '', manualLongitude: '', manualLatitude: '', gender, useTrueSolarTime: false, ziHourRule: 'next-day' })
    mem.set(
      'bazi.people.v1',
      JSON.stringify({
        people: [
          { id: 'p1', form: form('Po', '1994-04-15', '09:31', 'male'), updated: 1 },
          { id: 'p2', form: form('Qi', '1996-08-20', '14:00', 'female'), updated: 1 },
        ],
        activeId: 'p1',
        meId: 'p1',
      }),
    )
    _resetPeopleCache()
    const html = renderToString(<MatchPage />)
    expect(html).toContain('ดวงสมพงษ์')
    expect(html).toContain('คนที่สอง')
    expect(html).toContain('ดวงจีน')
    expect(html).not.toContain('Second person')
  })
})
