// The Compatibility page leads with everyday words (Po's rule, ROADMAP 8e): every
// point on an art card has a plain line, the plain lines hold no Chinese, Korean
// or Devanagari and none of the arts' bare terms, and what the page shows outside
// the small grey notes and the "Details" toggles passes the same check.
import { renderToString } from 'react-dom/server'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { gdPerson } from '../../calendar/gooddays/person.ts'
import { _resetPeopleCache } from '../../people/people.ts'
import MatchPage from './MatchPage.tsx'
import { compare } from '../../match/match.ts'
import { PURPOSES, type MatchPerson } from '../../match/types.ts'

const state = vi.hoisted(() => ({ lang: 'en' as 'en' | 'th' }))
vi.mock('../../i18n/lang.ts', async (orig) => {
  const real = await orig<typeof import('../../i18n/lang.ts')>()
  return { ...real, useLang: () => [state.lang, real.setLang] as const }
})
afterEach(() => {
  state.lang = 'en'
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

/** Chinese, Korean and Devanagari: fine in a grey note, never on their own in the plain words. */
const SCRIPT = /[\u3400-\u9fff\uac00-\ud7af\u0905-\u0939]/
/** The arts' own words that need explaining. A term in brackets after plain words is allowed. */
const TERM_EN =
  /\b(gua|palaces?|kootas?|gunas?|nadi|bhakoot|dosha|ashtakoota|trine|square|sextile|conjunction|opposition|quincunx|synastry|day masters?|branch(es)?|stems?|life path|personal year|nakshatras?|mangal|yoni|gana|varna|vashya|tara|maitri|ten gods?|midheaven|ascendant|rising signs?|(?<!-)expression|soul urge|east group|west group)\b/i
const TERM_TH = /ทักษา|กาลกิณี|อัษฏกูฏ|กูฏ|นาฑี|ภกูฏ|กุชโทษ|มังคลิก|ตรีโกณ|จตุโกณ|กัว|ตำหนัก|สิบเทพ|คณะ|โยนิ|กิ่ง|ก้าน|คู่มิตร|ลัคนา|นักษัตร|เล็ง|โยค/
const ENGLISH = /\b(the|and|of|is|are|in|on|to|your|you|with|for|good|hard|day|year|sign|star|palace|match|undefined|NaN)\b/i
const outsideBrackets = (s: string) => s.replace(/\([^)]*\)/g, '')

const base = { timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, useTrueSolarTime: false, ziHourRule: 'next-day' as const }
/** Varied people: dates across 60 years, some without a birth time, both genders, some with a saved birth name. */
const people: MatchPerson[] = Array.from({ length: 14 }, (_, i) => {
  const time = i % 5 === 3 ? null : { hour: (i * 3) % 24, minute: (i * 17) % 60 }
  const date = { year: 1950 + ((i * 7) % 60), month: 1 + ((i * 5) % 12), day: 1 + ((i * 11) % 28) }
  const p = gdPerson(computeChart({ ...base, date, time, gender: i % 3 === 0 ? 'female' : 'male' }), `P${i}`)
  return i % 4 === 1 ? { ...p, names: { birth: 'John Smith Doe', y: 'vowel' as const } } : p
})
const today = new Date(2026, 11, 15)

describe('Compatibility in plain words', () => {
  for (const lang of ['en', 'th'] as const)
    it(`gives every point a plain line with no bare term (${lang})`, () => {
      let lines = 0
      for (let i = 0; i < people.length; i++)
        for (let j = 0; j < people.length; j += 3) {
          if (i === j) continue
          for (const purpose of PURPOSES) {
            for (const art of compare(people[i], people[j], purpose, today, lang).arts)
              for (const p of art.points) {
                const plain = p.plain ?? ''
                expect(plain, `${art.art}: ${p.text}`).not.toBe('')
                const bare = outsideBrackets(plain)
                expect(bare, plain).not.toMatch(SCRIPT)
                expect(bare, plain).not.toMatch(lang === 'en' ? TERM_EN : TERM_TH)
                if (lang === 'th') expect(bare.replace(/P\d+/g, ''), plain).not.toMatch(ENGLISH)
                lines++
              }
          }
        }
      expect(lines).toBeGreaterThan(2000)
    })

  it('keeps the art terms as notes and the full reading under Details, in both languages', () => {
    const place = { name: 'Bangkok', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }
    const form = (name: string, date: string, time: string, gender: string) => ({ name, date, time, timeUnknown: false, place, manualZone: '', manualLongitude: '', manualLatitude: '', gender, useTrueSolarTime: false, ziHourRule: 'next-day' })
    for (const purpose of ['love', 'business'] as const)
      for (const lang of ['th', 'en'] as const) {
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
        mem.set('bazi.match.v1', JSON.stringify({ purpose }))
        _resetPeopleCache()
        state.lang = lang
        const html = renderToString(<MatchPage />)
        expect(html).toContain(lang === 'th' ? 'รายละเอียดสำหรับคนที่อ่าน' : 'Details for')
        expect(html).toContain('mt-term')
        // What a reader sees without opening anything, leaving out the grey notes.
        const shown = html
          .replace(/<!-- -->/g, '')
          .replace(/<details[\s\S]*?<\/details>/g, ' ')
          .replace(/<span class="[^"]*muted[^"]*">[^<]*<\/span>/g, ' ')
          .replace(/<option[\s\S]*?<\/option>/g, ' ')
          .replace(/<[^>]+>/g, '\n')
          .replace(/&[a-z#0-9]+;/g, ' ')
        for (const line of shown.split('\n').map((l) => l.trim()).filter(Boolean)) {
          const bare = outsideBrackets(line)
          expect(bare, line).not.toMatch(SCRIPT)
          expect(bare, line).not.toMatch(lang === 'en' ? TERM_EN : TERM_TH)
        }
      }
  })
})
