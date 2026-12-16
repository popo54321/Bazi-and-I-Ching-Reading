// Golden output of every reading in Thai (src/reading/snapshot.test.ts keeps the
// English), each person's lucky colours, the "read together" summaries per culture
// in English and Thai. (The fixed casts of the fortune arts went when fortune
// telling was taken out, 16 December 2026.)
// See fixtures.ts for how to update after a meant change.
import { describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  ;(globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.TZ = 'UTC'
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import type { Lang } from '../i18n/lang.ts'
import { personLuck } from '../lucky/forPerson.ts'
import { baziReading } from '../arts/bazi/reading.ts'
import type { Reading } from '../reading/types.ts'
import { kuaProfile } from '../arts/flyingstars/flyingstars.ts'
import type { Home } from '../arts/flyingstars/home.ts'
import { flyingStarsReading } from '../arts/flyingstars/reading.ts'
import { GROUPS } from '../systems/groups.ts'
import { nineStarChart, solarYearMonth } from '../arts/ninestar/ninestar.ts'
import { nineStarReading } from '../arts/ninestar/reading.ts'
import { numerologyChart, numerologyReading } from '../arts/numerology/reading.ts'
import { sajuReading } from '../arts/saju/reading.ts'
import { sajuChart } from '../arts/saju/chart.ts'
import { thaiReading } from '../arts/thai/reading.ts'
import { thaiChart } from '../arts/thai/thai.ts'
import { readTogether } from '../systems/together.ts'
import { vedicExtras, vedicFromChart, vedicReading } from '../arts/vedic/reading.ts'
import { westernReading } from '../arts/western/reading.ts'
import { westernChart } from '../arts/western/western.ts'
import { ziweiReading } from '../arts/ziwei/reading.ts'
import { ziweiChart } from '../arts/ziwei/chart.ts'
import { LANGS, PEOPLE, TODAY, chartOf, head, inLang, readingText, stable, type GoldenPerson } from './fixtures.ts'

const HOME: Home = { id: 'h', name: 'Family house', facing: 52, period: 7, year: 1998 }

/** The same readings, in the same order, as src/reading/snapshot.test.ts, in the given language. */
function readingsFor(p: GoldenPerson, lang: Lang): Reading[] {
  const base = chartOf(p)
  const today = TODAY
  const out: Reading[] = [baziReading(base, today, lang), sajuReading(sajuChart(base), today, lang)]
  const zw = ziweiChart(base)
  if (zw) out.push(ziweiReading(zw, today, lang))
  const gender = p.input.gender === 'female' ? 'female' : 'male'
  const kua = kuaProfile(solarYearMonth(base.utcMillis).year, gender)
  out.push(flyingStarsReading({ kua, homes: [HOME], today }, lang))
  out.push(nineStarReading(nineStarChart(base), today, lang))
  out.push(thaiReading(thaiChart(base), lang))
  const vc = vedicFromChart(base)
  out.push(vedicReading(vc, { gender, today, extras: vedicExtras(vc, today, lang) }, lang))
  out.push(westernReading(westernChart(base.utcMillis, { timeKnown: !!p.input.time, latitude: p.input.latitude, longitude: p.input.longitude }), today, lang))
  out.push(numerologyReading(numerologyChart(base, { birth: p.birthName }, today), lang))
  return out
}

describe('golden: readings in Thai', () => {
  it('every reading, three people', async () => {
    const parts: string[] = []
    for (const p of PEOPLE) {
      parts.push(`==================== ${p.name} ====================`)
      for (const r of inLang('th', () => readingsFor(p, 'th'))) parts.push(readingText(r), '')
    }
    await expect(parts.join('\n')).toMatchFileSnapshot('__snapshots__/readings-th.txt')
  }, 60_000)
})

describe('golden: lucky colours and read together', () => {
  it('personLuck', async () => {
    const out = PEOPLE.flatMap((p) => [head(p.name), stable(personLuck(chartOf(p)))])
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/lucky-person.txt')
  })

  for (const g of GROUPS) {
    it(`read together: ${g.id}`, async () => {
      const out: string[] = []
      for (const p of PEOPLE)
        for (const lang of LANGS) out.push(head(`${p.name} (${lang})`), stable(inLang(lang, () => readTogether(g.id, g.arts, chartOf(p), { today: TODAY, personId: p.id, names: { birth: p.birthName } }, lang))))
      await expect(out.join('\n')).toMatchFileSnapshot(`__snapshots__/together-${g.id}.txt`)
    }, 60_000)
  }
})
