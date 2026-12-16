// Golden output of the Good days finder for Po in Bangkok, every art together:
// 31 days from 1 January 2027, three purposes (any matter, wedding, moving house),
// daytime only on and off, English and Thai; the ranking; and the calendar file
// of the chosen days. Each art alone is in gooddays-alone.test.ts.
// See fixtures.ts for how to update after a meant change.
import { describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  ;(globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.TZ = 'UTC'
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { dayEvents } from '../pages/gooddays/calendarFile.ts'
import { rankDays } from '../calendar/gooddays/finder.ts'
import { TERM } from '../calendar/gooddays/term.ts'
import { ART_ORDER } from '../calendar/gooddays/types.ts'
import { toIcs } from '../pages/gooddays/ics.ts'
import { purposeById } from '../calendar/purposes.ts'
import { BANGKOK } from '../arts/vedic/panchang.ts'
import { LANGS, TODAY, head } from './fixtures.ts'
import { PURPOSE_IDS, dayText, rankedText, run } from './gooddaysText.ts'

/** A term after its words, up to the next field (" | ") or the end of the line. */
const TERM_RE = new RegExp(`${TERM}([^|\\n]*?)(?= \\| |$)`, 'gm')

describe('golden: good days, every art together', () => {
  for (const purposeId of PURPOSE_IDS) {
    it(`every art together: ${purposeId}`, async () => {
      const out: string[] = []
      for (const lang of LANGS)
        for (const daytimeOnly of [true, false]) {
          const days = run(ART_ORDER, purposeId, daytimeOnly, lang)
          out.push(head(`${lang}, daytime only ${daytimeOnly}`), ...days.map((d) => dayText(d)))
          out.push(head(`${lang}, daytime only ${daytimeOnly}: ranked`), rankedText(days))
        }
      await expect(out.join('\n')).toMatchFileSnapshot(`__snapshots__/gooddays-all-${purposeId}.txt`)
    }, 60_000)
  }

  it('plain screen words', async () => {
    // What the Good days page shows (ROADMAP 8e): everyday words first, the art's terms after ⟨⟩.
    // The first week only, for every purpose and language; the scores are those above.
    const out: string[] = []
    for (const purposeId of PURPOSE_IDS)
      for (const lang of LANGS) {
        const days = run(ART_ORDER, purposeId, true, lang, true).slice(0, 7)
        out.push(head(`${purposeId}, ${lang}`), ...days.map((d) => dayText(d, lang, purposeId === 'any').replace(TERM_RE, ' ⟨$1⟩')))
      }
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/gooddays-plain.txt')
  }, 60_000)

  it('calendar file of the chosen days', async () => {
    const out: string[] = []
    for (const purposeId of PURPOSE_IDS) {
      // The calendar file is English whatever the page language, as the page builds it.
      const purpose = purposeById(purposeId)!
      const days = rankDays(run(ART_ORDER, purposeId, true, 'en')).slice(0, 5).sort((a, b) => a.iso.localeCompare(b.iso))
      for (const shape of ['best', 'day'] as const) {
        const events = dayEvents(days, { purpose, place: BANGKOK, name: 'Po', waking: true, shape, key: 'all' })
        out.push(head(`${purposeId}, ${shape}`), toIcs(events, `Good days: ${purpose.en}`, TODAY))
      }
    }
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/gooddays-ics.txt')
  }, 60_000)
})
