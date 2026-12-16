import { describe, expect, test } from 'vitest'
import { Solar } from 'lunar-typescript'
import { computeChart, type ChartInput } from './chart.ts'

const base: Omit<ChartInput, 'date' | 'time' | 'timeZone'> = {
  gender: 'male',
  useTrueSolarTime: false,
  ziHourRule: 'next-day',
}

function pillars(i: Partial<ChartInput> & Pick<ChartInput, 'date' | 'time' | 'timeZone'>): string {
  return computeChart({ ...base, ...i })
    .pillars.map((p) => p.stem + p.branch)
    .join(' ')
}

describe('four pillars against published charts', () => {
  test('lunar-javascript README example, 23 Dec 2005 08:37 Beijing', () => {
    expect(pillars({ date: { year: 2005, month: 12, day: 23 }, time: { hour: 8, minute: 37 }, timeZone: 'Asia/Shanghai' })).toBe(
      '乙酉 戊子 辛巳 壬辰',
    )
  })

  test('Bruce Lee, 27 Nov 1940 07:12 San Francisco', () => {
    expect(
      pillars({ date: { year: 1940, month: 11, day: 27 }, time: { hour: 7, minute: 12 }, timeZone: 'America/Los_Angeles' }),
    ).toBe('庚辰 丁亥 甲戌 戊辰')
  })

  test('Mao Zedong, 26 Dec 1893 07:30 Hunan', () => {
    expect(pillars({ date: { year: 1893, month: 12, day: 26 }, time: { hour: 7, minute: 30 }, timeZone: 'Asia/Shanghai' })).toBe(
      '癸巳 甲子 丁酉 甲辰',
    )
  })

  test('1 Jan 2000 noon is a 戊午 day', () => {
    expect(pillars({ date: { year: 2000, month: 1, day: 1 }, time: { hour: 12, minute: 0 }, timeZone: 'Asia/Shanghai' })).toBe(
      '己卯 丙子 戊午 戊午',
    )
  })
})

describe('time zones and solar terms', () => {
  // Start of Spring 2024 fell at 16:27 Beijing time = 15:27 Bangkok time.
  test('Bangkok 15:00 on 4 Feb 2024 is still the 癸卯 year', () => {
    expect(pillars({ date: { year: 2024, month: 2, day: 4 }, time: { hour: 15, minute: 0 }, timeZone: 'Asia/Bangkok' })).toMatch(
      /^癸卯 乙丑/,
    )
  })
  test('Bangkok 16:00 on 4 Feb 2024 is already the 甲辰 year (would be wrong if read as Beijing time)', () => {
    expect(pillars({ date: { year: 2024, month: 2, day: 4 }, time: { hour: 16, minute: 0 }, timeZone: 'Asia/Bangkok' })).toMatch(
      /^甲辰 丙寅/,
    )
  })
  test('daylight saving: London 1 Jul 1990 00:30 BST is still 30 Jun in UTC but the day pillar follows local clock', () => {
    const r = computeChart({ ...base, date: { year: 1990, month: 7, day: 1 }, time: { hour: 0, minute: 30 }, timeZone: 'Europe/London' })
    expect(new Date(r.utcMillis).toISOString()).toBe('1990-06-30T23:30:00.000Z')
    const ec = Solar.fromYmdHms(1990, 7, 1, 0, 30, 0).getLunar().getEightChar()
    expect(r.pillars[2].stem + r.pillars[2].branch).toBe(ec.getDay())
  })
})

describe('options', () => {
  const late = { date: { year: 2000, month: 1, day: 1 }, time: { hour: 23, minute: 30 }, timeZone: 'Asia/Shanghai' }
  test('late Zi hour, day changes at 23:00', () => {
    expect(pillars({ ...late, ziHourRule: 'next-day' })).toBe('己卯 丙子 己未 甲子')
  })
  test('late Zi hour, day changes at midnight', () => {
    expect(pillars({ ...late, ziHourRule: 'same-day' })).toBe('己卯 丙子 戊午 甲子')
  })
  test('true solar time in Bangkok in February is about 32 minutes behind the clock', () => {
    const r = computeChart({
      ...base,
      date: { year: 2024, month: 2, day: 10 },
      time: { hour: 12, minute: 0 },
      timeZone: 'Asia/Bangkok',
      longitude: 100.5,
      useTrueSolarTime: true,
    })
    expect(r.solarCorrectionMinutes).toBeGreaterThanOrEqual(-33)
    expect(r.solarCorrectionMinutes).toBeLessThanOrEqual(-31)
    expect(r.usedLocalTime.hour).toBe(11)
  })
  test('true solar time can move the hour pillar', () => {
    const t = { date: { year: 2024, month: 2, day: 10 }, time: { hour: 13, minute: 10 }, timeZone: 'Asia/Bangkok', longitude: 100.5 }
    expect(pillars({ ...t, useTrueSolarTime: false }).split(' ')[3][1]).toBe('未')
    expect(pillars({ ...t, useTrueSolarTime: true }).split(' ')[3][1]).toBe('午')
  })
  test('unknown time gives three pillars and a note', () => {
    const r = computeChart({ ...base, date: { year: 2000, month: 1, day: 1 }, time: null, timeZone: 'Asia/Shanghai' })
    expect(r.pillars).toHaveLength(3)
    expect(r.notes.join(' ')).toMatch(/unknown/)
  })
  test('luck pillars and Gua always compute, even with an unknown time', () => {
    // 己卯 (Yin) year: a woman runs forward.
    const r = computeChart({ ...base, gender: 'female', date: { year: 2000, month: 1, day: 1 }, time: null, timeZone: 'Asia/Shanghai' })
    expect(r.luck.forward).toBe(true)
    expect(r.luck.pillars.length).toBeGreaterThan(0)
    expect(r.analysis.mingGua).toBeDefined()
  })
})

describe('luck pillars', () => {
  test('Yang-year male runs forward from the month pillar', () => {
    // Bruce Lee: 庚 (Yang) year, male, month 丁亥 -> 戊子, 己丑, 庚寅...
    const r = computeChart({ ...base, date: { year: 1940, month: 11, day: 27 }, time: { hour: 7, minute: 12 }, timeZone: 'America/Los_Angeles' })
    expect(r.luck.forward).toBe(true)
    expect(r.luck.pillars.slice(0, 3).map((p) => p.stem + p.branch)).toEqual(['戊子', '己丑', '庚寅'])
  })
  test('Yang-year female runs backward', () => {
    const r = computeChart({ ...base, gender: 'female', date: { year: 1940, month: 11, day: 27 }, time: { hour: 7, minute: 12 }, timeZone: 'America/Los_Angeles' })
    expect(r.luck.forward).toBe(false)
    expect(r.luck.pillars.slice(0, 3).map((p) => p.stem + p.branch)).toEqual(['丙戌', '乙酉', '甲申'])
  })
  test('pillars are ten years apart', () => {
    const r = computeChart({ ...base, date: { year: 2005, month: 12, day: 23 }, time: { hour: 8, minute: 37 }, timeZone: 'Asia/Shanghai' })
    const years = r.luck.pillars.map((p) => p.startYear)
    years.slice(1).forEach((y, i) => expect(y - years[i]).toBe(10))
    expect(r.luck.pillars).toHaveLength(8)
  })
})

describe('ten gods, hidden stems and life stages match lunar-typescript', () => {
  // Pseudo-random sample of dates and hours, Beijing time so both engines see the same moment.
  const samples: [number, number, number, number][] = []
  let seed = 7
  const rnd = (n: number) => ((seed = (seed * 16807) % 2147483647), seed % n)
  for (let i = 0; i < 200; i++) samples.push([1900 + rnd(200), 1 + rnd(12), 1 + rnd(28), rnd(24)])

  test.each(samples)('%i-%i-%i %i:00', (y, m, d, h) => {
    const r = computeChart({ ...base, date: { year: y, month: m, day: d }, time: { hour: h, minute: 15 }, timeZone: 'Asia/Shanghai' })
    const ec = Solar.fromYmdHms(y, m, d, h, 15, 0).getLunar().getEightChar()
    ec.setSect(1)
    const keys = ['Year', 'Month', 'Day', 'Time'] as const
    r.pillars.forEach((p, i) => {
      const k = keys[i]
      expect(p.stem + p.branch).toBe(ec[`get${k}`]())
      if (k !== 'Day') expect(p.stemTenGod).toBe(ec[`get${k}ShiShenGan`]())
      expect(p.hidden.map((x) => x.stem)).toEqual(ec[`get${k}HideGan`]())
      expect(p.hidden.map((x) => x.tenGod)).toEqual(ec[`get${k}ShiShenZhi`]())
      expect(p.lifeStage).toBe(ec[`get${k}DiShi`]())
    })
  })
})

describe('element balance', () => {
  test('counts eight visible characters and percentages add to 100', () => {
    const r = computeChart({ ...base, date: { year: 2005, month: 12, day: 23 }, time: { hour: 8, minute: 37 }, timeZone: 'Asia/Shanghai' })
    // 乙酉 戊子 辛巳 壬辰: Wood1 Metal2 Earth2 Water2 Fire1
    const c = Object.fromEntries(r.elements.map((e) => [e.element, e.count]))
    expect(c).toEqual({ Wood: 1, Fire: 1, Earth: 2, Metal: 2, Water: 2 })
    const sum = r.elements.reduce((s, e) => s + e.percent, 0)
    expect(sum).toBeGreaterThan(99.8)
    expect(sum).toBeLessThan(100.2)
  })
})
