// Snapshot of every reading, in both detailed and plain mode, for three people.
// Its job is to catch any change to the words when code is moved around (the
// Thai translation work and the step 12 rebuild). If a change to the words is
// meant, run `npx vitest run src/reading/snapshot.test.ts -u` and check the diff
// of src/reading/__snapshots__/readings.txt in the pull request.
import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../chart/engine/chart.ts'
import { readPlumBlossom } from '../arts/plum/cast.ts'
import { plumReading } from '../arts/plum/reading.ts'
import { flyingStarsReading } from '../arts/flyingstars/reading.ts'
import { kuaProfile } from '../arts/flyingstars/flyingstars.ts'
import type { Home } from '../arts/flyingstars/home.ts'
import { nineStarChart } from '../arts/ninestar/ninestar.ts'
import { nineStarReading } from '../arts/ninestar/reading.ts'
import { solarYearMonth } from '../arts/ninestar/ninestar.ts'
import { numerologyChart, numerologyReading } from '../arts/numerology/reading.ts'
import { sajuReading } from '../arts/saju/reading.ts'
import { sajuChart } from '../arts/saju/chart.ts'
import { thaiReading } from '../arts/thai/reading.ts'
import { thaiChart } from '../arts/thai/thai.ts'
import { vedicExtras, vedicFromChart, vedicReading } from '../arts/vedic/reading.ts'
import { westernReading } from '../arts/western/reading.ts'
import { westernChart } from '../arts/western/western.ts'
import { ziweiReading } from '../arts/ziwei/reading.ts'
import { ziweiChart } from '../arts/ziwei/chart.ts'
import { baziReading } from '../arts/bazi/reading.ts'
import type { Reading } from './types.ts'

const today = new Date('2026-12-15T05:00:00Z')

const PEOPLE: { name: string; birthName: string; input: ChartInput }[] = [
  {
    name: 'Po',
    birthName: 'Somchai Jaidee',
    input: { date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' },
  },
  {
    name: 'London 1987',
    birthName: 'Eleanor Mary Whitfield',
    input: { date: { year: 1987, month: 11, day: 3 }, time: { hour: 22, minute: 10 }, timeZone: 'Europe/London', longitude: -0.13, latitude: 51.5, gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' },
  },
  {
    name: 'Tokyo 2000, no time',
    birthName: 'Kenji Yamamoto',
    input: { date: { year: 2000, month: 2, day: 29 }, timeZone: 'Asia/Tokyo', longitude: 139.7, latitude: 35.7, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' } as ChartInput,
  },
]

const HOME: Home = { id: 'h', name: 'Family house', facing: 52, period: 7, year: 1998 }

function text(r: Reading): string {
  const out = [`# ${r.system}`, `Headline: ${r.headline}`, `Plain headline: ${r.plainHeadline ?? ''}`]
  for (const s of r.sections) {
    out.push('', `## ${s.title}${s.native ? ` (${s.native})` : ''} [${s.id}${s.tone ? `, ${s.tone}` : ''}]`)
    for (const p of s.paragraphs) out.push(p)
    for (const b of s.bullets ?? []) out.push(`- ${b}`)
    out.push(`Plain: ${s.plainTitle ?? ''}`)
    for (const p of s.plain ?? []) out.push(`  ${p}`)
  }
  return out.join('\n')
}

function readingsFor(p: (typeof PEOPLE)[number]): Reading[] {
  const base = computeChart(p.input)
  const out: Reading[] = [baziReading(base, today), sajuReading(sajuChart(base), today)]
  const zw = ziweiChart(base)
  if (zw) out.push(ziweiReading(zw, today))
  const gender = p.input.gender === 'female' ? 'female' : 'male'
  const kua = kuaProfile(solarYearMonth(base.utcMillis).year, gender)
  out.push(flyingStarsReading({ kua, homes: [HOME], today }))
  out.push(nineStarReading(nineStarChart(base), today))
  out.push(thaiReading(thaiChart(base)))
  const vc = vedicFromChart(base)
  out.push(vedicReading(vc, { gender, today, extras: vedicExtras(vc, today) }))
  out.push(westernReading(westernChart(base.utcMillis, { timeKnown: !!p.input.time, latitude: p.input.latitude, longitude: p.input.longitude }), today))
  out.push(numerologyReading(numerologyChart(base, { birth: p.birthName }, today)))
  return out
}

describe('reading snapshot', () => {
  it('matches the saved words for every art', async () => {
    const parts: string[] = []
    for (const p of PEOPLE) {
      parts.push(`==================== ${p.name} ====================`)
      for (const r of readingsFor(p)) parts.push(text(r), '')
    }
    parts.push('==================== Plum Blossom ====================')
    const cast = readPlumBlossom({ method: 'time', year: 2026, month: 12, day: 15, hour: 10, minute: 0 })
    parts.push(text(plumReading(cast, 'career', 'New job?')))
    await expect(parts.join('\n')).toMatchFileSnapshot('__snapshots__/readings.txt')
  }, 60_000)
})
