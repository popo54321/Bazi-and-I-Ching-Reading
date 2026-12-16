// Golden output of the Good days finder for Po in Bangkok, each art alone: 31 days
// from 1 January 2027, three purposes, English and Thai, with each art's time slots.
// See fixtures.ts for how to update after a meant change.
import { describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  ;(globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.TZ = 'UTC'
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { ART_ORDER } from '../calendar/gooddays/types.ts'
import { LANGS, head, stable } from './fixtures.ts'
import { PURPOSE_IDS, dayText, rankedText, run } from './gooddaysText.ts'

describe('golden: good days, each art alone', () => {
  for (const art of ART_ORDER) {
    it(`${art} alone`, async () => {
      const out: string[] = []
      for (const purposeId of PURPOSE_IDS)
        for (const lang of LANGS)
          // Daytime only off is checked for one purpose and language here (and for every one with all arts together), to keep the run short.
          for (const daytimeOnly of purposeId === 'any' && lang === 'en' ? [true, false] : [true]) {
            const days = run([art], purposeId, daytimeOnly, lang)
            out.push(head(`${purposeId}, ${lang}, daytime only ${daytimeOnly}`), ...days.map((d) => dayText(d, lang, purposeId === 'any')))
            out.push(head(`${purposeId}, ${lang}, daytime only ${daytimeOnly}: ranked`), rankedText(days))
          }
      if (art === 'bazi') {
        // The almanac behind the Chinese verdicts, once (it does not change with the purpose or language).
        const days = run([art], 'any', true, 'en')
        out.push(head('almanac data'), stable(days.map((d) => ({ iso: d.iso, almanac: d.arts[0]?.almanac }))))
      }
      await expect(out.join('\n')).toMatchFileSnapshot(`__snapshots__/gooddays-${art}.txt`)
    }, 60_000)
  }
})
