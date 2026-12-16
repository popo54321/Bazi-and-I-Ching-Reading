import { describe, expect, it } from 'vitest'
import { computeChart } from '../chart/engine/chart.ts'
import { gdPerson } from '../calendar/gooddays/person.ts'
import { compare, matchText } from './match.ts'
import { adviceText, matchAdvice } from './advice.ts'
import { ADVICE_WORDS } from './advice.words.ts'
import { PURPOSES, bondOf, type MatchPerson, type Topic } from './types.ts'

const person = (name: string, date: [number, number, number], time: [number, number], gender: 'male' | 'female'): MatchPerson => {
  const chart = computeChart({ date: { year: date[0], month: date[1], day: date[2] }, time: { hour: time[0], minute: time[1] }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender, useTrueSolarTime: false, ziHourRule: 'next-day' })
  return { ...gdPerson(chart, name)!, name } as MatchPerson
}
const today = new Date('2026-12-16T05:00:00Z')
const po = person('Po', [1994, 4, 15], [9, 31], 'male')
const qi = person('Qi', [1996, 8, 20], [14, 0], 'female')
const kim = person('Kim', [1988, 10, 3], [6, 15], 'female')

const TOPICS: Topic[] = ['talk', 'money', 'pressure', 'temper', 'change', 'plans', 'space', 'worry', 'home', 'luck', 'health', 'pace', 'feelings']

describe('compatibility advice', () => {
  it('has a title and a tip for every topic and bond, in both languages', () => {
    for (const w of [ADVICE_WORDS.en, ADVICE_WORDS.th])
      for (const t of TOPICS) {
        expect(w.topic[t]).toBeTruthy()
        for (const b of ['love', 'work', 'kin'] as const) expect(w.tip[t][b]).toBeTruthy()
      }
  })

  it('gives every hard point a topic, so each warning gets advice', () => {
    for (const [a, b] of [[po, qi], [po, kim], [qi, kim]])
      for (const purpose of PURPOSES)
        for (const art of compare(a, b, purpose, today).arts)
          for (const p of art.points) if (p.tone === 'hard' && !/lighter contacts|ติดต่อ/i.test(p.text)) expect(p.topic, `${art.name}: ${p.text}`).toBeTruthy()
  })

  it('groups warnings with tips for the bond, and names roles', () => {
    for (const purpose of PURPOSES) {
      const m = compare(po, kim, purpose, today)
      const v = matchAdvice(m, po, kim)
      for (const x of v.watch) expect(x.tip).toBe(ADVICE_WORDS.en.tip[x.topic][bondOf(purpose)])
      expect(v.works.length + v.watch.length).toBeGreaterThan(0)
      expect(v.roles.flatMap((r) => r.roles).length + v.roleNotes.length).toBeGreaterThan(0)
      const text = matchText(m, po, kim, adviceText(v))
      if (v.watch.length) expect(text).toContain('What to watch:')
      expect(text).toContain('Who does what:')
    }
  })
})
