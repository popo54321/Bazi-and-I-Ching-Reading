// Golden output of every reading in Thai (src/reading/snapshot.test.ts keeps the
// English), each person's lucky colours, the "read together" summaries per culture
// in English and Thai, and fixed casts of Plum Blossom, 六爻, 小六壬 and 大六壬.
// See fixtures.ts for how to update after a meant change.
import { describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  ;(globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.TZ = 'UTC'
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { buildChart, castLiuren, leaning } from '../arts/daliuren/daliuren.ts'
import { liurenText } from '../arts/daliuren/text.ts'
import { LIUREN_WORDS } from '../arts/daliuren/words.ts'
import { castYao, judge, YAO_TOPICS } from '../arts/liuyao/liuyao.ts'
import { yaoText } from '../arts/liuyao/text.ts'
import { castByTime, countPalaces, XLR_TOPICS } from '../arts/xiaoliuren/xiaoliuren.ts'
import { XLR_WORDS } from '../arts/xiaoliuren/words.ts'
import type { Lang } from '../i18n/lang.ts'
import { readPlumBlossom } from '../arts/plum/cast.ts'
import { plumReading } from '../arts/plum/reading.ts'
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

describe('golden: fortune casts', () => {
  it('Plum Blossom', async () => {
    const casts = [
      { label: 'by time, 2026-12-15 10:00, career', cast: readPlumBlossom({ method: 'time', year: 2026, month: 12, day: 15, hour: 10, minute: 0 }), topic: 'career' as const, q: 'New job?' },
      { label: 'by numbers 3 and 8, general', cast: readPlumBlossom({ method: 'numbers', a: 3, b: 8 }), topic: 'general' as const, q: undefined },
      { label: 'by numbers 17 and 42 with the hour, love', cast: readPlumBlossom({ method: 'numbers', a: 17, b: 42, addHour: { year: 2027, month: 2, day: 6, hour: 21, minute: 15 } }), topic: 'love' as const, q: 'Will we meet again?' },
    ]
    const out: string[] = []
    for (const c of casts) {
      out.push(head(c.label), stable(c.cast))
      for (const lang of LANGS) out.push(head(`${c.label} (${lang})`), readingText(inLang(lang, () => plumReading(c.cast, c.topic, c.q, lang))))
    }
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/fortune-plum.txt')
  })

  it('六爻', async () => {
    const casts: { values: (6 | 7 | 8 | 9)[]; at: { year: number; month: number; day: number; hour: number; minute: number } }[] = [
      { values: [7, 8, 9, 7, 6, 8], at: { year: 2026, month: 12, day: 15, hour: 12, minute: 0 } },
      { values: [7, 7, 7, 8, 8, 8], at: { year: 2027, month: 2, day: 6, hour: 9, minute: 30 } },
      { values: [6, 9, 6, 9, 6, 9], at: { year: 2027, month: 1, day: 1, hour: 23, minute: 30 } },
    ]
    const out: string[] = []
    for (const { values, at } of casts) {
      const c = castYao(values, at)
      out.push(head(`${values.join('')} at ${stable(at).replace(/\s+/g, ' ')}`), stable(c))
      for (const t of YAO_TOPICS) {
        out.push(head(`topic ${t.id}`), yaoText(c, judge(c, t.id), 'Question?'))
        out.push('th:', stable(inLang('th', () => judge(c, t.id, 'th'))))
      }
    }
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/fortune-liuyao.txt')
  })

  it('小六壬', async () => {
    const results = [
      { label: 'by time 2026-12-15 12:00', r: castByTime({ year: 2026, month: 12, day: 15, hour: 12, minute: 0 }) },
      { label: 'by time 2027-02-06 23:30', r: castByTime({ year: 2027, month: 2, day: 6, hour: 23, minute: 30 }) },
      { label: 'by numbers 3, 5, 7', r: countPalaces(3, 5, 7) },
      { label: 'by numbers 12, 30, 12', r: countPalaces(12, 30, 12) },
    ]
    const out: string[] = []
    for (const { label, r } of results) {
      out.push(head(label), stable(r))
      for (const lang of LANGS) {
        const w = XLR_WORDS[lang]
        const pw = w.palace[r.palace.name]
        out.push(`${lang}: ${w.timeLabel(r)} | ${w.steps(r)} | ${pw.sound} ${pw.en}: ${pw.plain} | ${w.tone[r.palace.tone]}`)
        for (const t of XLR_TOPICS) out.push(`  ${w.topic[t.id]}: ${pw.answers[t.id]}`)
      }
    }
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/fortune-xiaoliuren.txt')
  })

  it('大六壬', async () => {
    const charts = [
      { label: 'cast 2026-12-15 12:00', c: castLiuren({ year: 2026, month: 12, day: 15, hour: 12, minute: 0 }) },
      { label: 'cast 2027-02-06 09:30', c: castLiuren({ year: 2027, month: 2, day: 6, hour: 9, minute: 30 }) },
      { label: 'board 甲子, 午 hour, general 亥', c: buildChart('甲', '子', '午', '亥') },
      { label: 'board 癸亥, 子 hour, general 子 (伏吟)', c: buildChart('癸', '亥', '子', '子') },
    ]
    const out: string[] = []
    for (const { label, c } of charts) {
      out.push(head(label), stable(c), head(`${label}: text`), liurenText(c, 'Question?'))
      for (const lang of LANGS) out.push(head(`${label}: leaning (${lang})`), `label: ${LIUREN_WORDS[lang].label(c)}`, stable(inLang(lang, () => leaning(c, lang))))
    }
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/fortune-daliuren.txt')
  })
})
