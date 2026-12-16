// Golden output of the Today page's maths at 2026-12-15 05:00 UTC: every art's
// verdict for the day, the combined time slots, the next good stretch, the day's
// colours and the calendar file, in English and Thai; and the page as HTML.
// See fixtures.ts for how to update after a meant change.
import { describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  ;(globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.TZ = 'UTC'
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { renderToString } from 'react-dom/server'
import { todayEvents } from '../pages/gooddays/calendarFile.ts'
import { combine, findDays } from '../calendar/gooddays/finder.ts'
import type { GdPerson } from '../calendar/gooddays/person.ts'
import { ART_ORDER, hm, type Place } from '../calendar/gooddays/types.ts'
import { toIcs } from '../pages/gooddays/ics.ts'
import { purposeById } from '../calendar/purposes.ts'
import { dayLuck } from '../lucky/forPerson.ts'
import TodayPage from '../pages/today/TodayPage.tsx'
import { combinedSlots, nextGood, nowIn, slotAt } from '../pages/today/today.ts'
import { BANGKOK } from '../arts/vedic/panchang.ts'
import { LANGS, PEOPLE, TODAY, gdOf, head, htmlLines, inLang, savePeople, stable } from './fixtures.ts'

const LONDON: Place = { name: 'London', latitude: 51.5, longitude: -0.13, timeZone: 'Europe/London' }

const CASES: { label: string; person: GdPerson | null; place: Place; purposeId: string; waking: boolean }[] = [
  { label: 'Po, Bangkok, any matter, daytime only', person: gdOf(PEOPLE[0]), place: BANGKOK, purposeId: 'any', waking: true },
  { label: 'Po, Bangkok, wedding, whole day', person: gdOf(PEOPLE[0]), place: BANGKOK, purposeId: 'wedding', waking: false },
  { label: 'London 1987, birth place, moving house, daytime only', person: gdOf(PEOPLE[1]), place: LONDON, purposeId: 'move', waking: true },
  { label: 'Tokyo 2000 (no time), Bangkok, any matter', person: gdOf(PEOPLE[2]), place: BANGKOK, purposeId: 'any', waking: true },
  { label: 'Nobody saved, Bangkok, any matter', person: null, place: BANGKOK, purposeId: 'any', waking: true },
]

describe('golden: today', () => {
  it('every art, slots, next good time, colours and calendar file', async () => {
    const out: string[] = []
    for (const c of CASES) {
      const purpose = purposeById(c.purposeId)!
      const now = nowIn(c.place.timeZone, new Date())
      for (const lang of LANGS) {
        inLang(lang, () => {
          const arts = findDays(ART_ORDER, { purpose, from: now.date, days: 1, person: c.person, place: c.place, daytimeOnly: c.waking, lang })[0]?.arts ?? []
          const together = combinedSlots(arts, lang)
          const here = slotAt(together, now.minute)
          const next = nextGood(together, now.minute)
          out.push(head(`${c.label} (${lang})`), `now: ${stable(now)}`, `verdict: ${stable(arts.length ? combine(arts) : null)}`)
          out.push('combined slots:', ...together.map((s) => `  ${hm(s.from)}-${hm(s.to)} ${s.rating} ${s.label} good ${s.good.join('-')} poor ${s.poor.join('-')}`))
          out.push(`here: ${here ? `${hm(here.from)}-${hm(here.to)} ${here.rating}` : 'none'}`, `next good: ${next ? `${hm(next.from)}-${hm(next.to)} ${next.label}` : 'none'}`)
          out.push('arts:', stable(arts))
          out.push('colours:', stable(dayLuck(now.date, now.weekday, c.person)))
          if (lang === 'en') {
            // The calendar file is built from the English run, as the page does.
            const events = todayEvents(now.date, together, now.minute, arts, { purpose, place: c.place, name: c.person?.name, waking: c.waking })
            out.push('calendar file:', toIcs(events, `Good times: ${purpose.en}`, TODAY))
          }
        })
      }
    }
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/today.txt')
  }, 60_000)

  it('Today page', async () => {
    const out: string[] = []
    savePeople()
    for (const lang of LANGS) out.push(head(`Po (${lang})`), htmlLines(inLang(lang, () => renderToString(<TodayPage />))))
    savePeople([PEOPLE[1]])
    for (const lang of LANGS) out.push(head(`London 1987 (${lang})`), htmlLines(inLang(lang, () => renderToString(<TodayPage />))))
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/page-today.html.txt')
  }, 60_000)
})
