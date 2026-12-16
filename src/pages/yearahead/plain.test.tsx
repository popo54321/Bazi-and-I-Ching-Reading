// Po's plain-words rule (ROADMAP 8e): every month row and date leads with everyday
// words, and the art's own terms appear only in the small grey note or under
// "How each art reads the year".
import { beforeAll, describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../../chart/engine/chart.ts'
import { gdPerson } from '../../calendar/gooddays/person.ts'
import YearAheadPage from './YearAheadPage.tsx'
import { yearAhead } from '../../yearahead/yearAhead.ts'

/** Chinese, Korean or Devanagari characters: the arts' own script. */
const SCRIPT = /\p{Script=Han}|\p{Script=Hangul}|\p{Script=Devanagari}/u
const JARGON = {
  en: /\b(Personal (Month|Year)|dasha|mahadasha|antardasha|Vimshottari|palace|pillar|transits?|sextile|trine|square|conjunction|opposition|retrograde|solar return|ascendant|midheaven|joins|faces)\b/i,
  th: /(ทศา|ตำหนัก|เสาเดือน|เสาปี|วัยจร|ดาวจร|พักร์|วิมโศตรี|เลขเดือนส่วนตัว|เลขปีส่วนตัว|กุมดาว|เล็งดาว|ตรีโกณ|จตุโกณ|ทำมุมโยค)/,
}

const base = { timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, useTrueSolarTime: false, ziHourRule: 'next-day' as const }
const people = [
  { date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, gender: 'male' as const },
  { date: { year: 1961, month: 11, day: 2 }, time: { hour: 22, minute: 5 }, gender: 'female' as const },
  { date: { year: 1985, month: 6, day: 21 }, time: { hour: 18, minute: 45 }, gender: 'female' as const },
]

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

describe('Year ahead in plain words', () => {
  for (const lang of ['th', 'en'] as const)
    it(`leads every row with everyday words, terms only in the note (${lang})`, () => {
      for (const input of people) {
        const ya = yearAhead(gdPerson(computeChart({ ...base, ...input }), 'x'), { year: 2027, month: 1 }, 12, lang)
        const rows = [...ya.months.flatMap((m) => m.arts), ...ya.events]
        expect(rows.length).toBeGreaterThan(40)
        for (const r of rows) {
          for (const t of [r.title, r.text]) {
            expect(t, `${r.art}: ${t}`).not.toMatch(SCRIPT)
            expect(t, `${r.art}: ${t}`).not.toMatch(JARGON[lang])
          }
          expect(r.title, r.art).toBeTruthy()
          // The art's term is still there, as the note.
          expect(r.term, `${r.art}: ${r.title}`).toBeTruthy()
        }
      }
    })

  it('shows the arts’ own script only in grey notes and the details', () => {
    mem.set(
      'bazi.people.v1',
      JSON.stringify({
        people: [{ id: 'p1', form: { name: 'Po', date: '1994-04-15', time: '09:31', timeUnknown: false, place: { name: 'Bangkok', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }, manualZone: '', manualLongitude: '', manualLatitude: '', gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' }, updated: 1 }],
        activeId: 'p1',
        meId: 'p1',
      }),
    )
    const html = renderToString(<YearAheadPage />)
    expect(html).toContain('ya-term')
    const shown = html
      .replace(/<details[\s\S]*?<\/details>/g, '')
      .replace(/<span class="(muted ya-term|small muted plain-term)">[^<]*<\/span>/g, '')
      .replace(/<[^>]+>/g, ' ')
    expect(shown).not.toMatch(SCRIPT)
  })
})
