// The Nine Star Ki, Flying Stars and numerology cards on the Readings page lead
// with everyday words and keep the art's own terms as small notes (ROADMAP 8e).
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../chart/engine/chart.ts'
import type { Lang } from '../i18n/lang.ts'
import NineStarView from '../arts/ninestar/NineStarView.tsx'
import FlyingStarsView from '../arts/flyingstars/FlyingStarsView.tsx'
import NumerologyView from '../arts/numerology/NumerologyView.tsx'
import { saveHomes } from '../arts/flyingstars/home.ts'
import { activePerson, getPeople } from '../people/people.ts'

// Server rendering always reads English, so the language is set here per test.
const state = vi.hoisted(() => ({ lang: 'en' as Lang }))
vi.mock('../i18n/lang.ts', async (orig) => {
  const real = await orig<typeof import('../i18n/lang.ts')>()
  return { ...real, useLang: () => [state.lang, real.setLang] as const }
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
  saveHomes(activePerson(getPeople()).id, [{ id: 'h', name: 'Home', facing: 182, period: 9, year: 2024 }])
})

const po = computeChart({ date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' })
const render = (lang: Lang) => {
  state.lang = lang
  return [<NineStarView key="n" chart={po} />, <FlyingStarsView key="f" chart={po} />, <NumerologyView key="u" chart={po} name="Somchai David Jaidee" personId="p" />].map((v) => renderToString(v))
}

describe('Nine Star Ki, Flying Stars and numerology cards in plain words', () => {
  it('English: plain labels first, terms as small notes', () => {
    const [ns, fs, nu] = render('en')
    expect(ns).toContain('How others see you')
    expect(ns).toContain('ns-term')
    expect(ns).toContain('本命星')
    expect(fs).toContain('Your direction number')
    expect(fs).toMatch(/good for (money|rest)|weak spot|everyday use/)
    expect(fs).toContain('Details for feng shui readers')
    expect(nu).toContain('Your life’s main road')
    expect(nu).toContain('Life Path')
    expect(nu).toContain('What to work on')
    for (const html of [ns, fs, nu]) expect(html).not.toMatch(/undefined|NaN/)
  })

  it('Thai: plain labels first, terms as small notes', () => {
    const [ns, fs, nu] = render('th')
    expect(ns).toContain('คนอื่นเห็นคุณแบบไหน')
    expect(ns).toContain('本命星')
    expect(fs).toContain('เลขทิศประจำตัว')
    expect(fs).toMatch(/ดีเรื่องเงิน|ดีเรื่องพัก|จุดอ่อน|ใช้ทั่วไป/)
    expect(nu).toContain('เส้นทางหลักของชีวิต')
    expect(nu).toContain('เรื่องที่ต้องฝึก')
    for (const html of [ns, fs, nu]) {
      expect(html).not.toMatch(/undefined|NaN/)
      expect(html).not.toContain('Details for feng shui readers')
      expect(html).not.toContain('How others see you')
    }
  })
})
