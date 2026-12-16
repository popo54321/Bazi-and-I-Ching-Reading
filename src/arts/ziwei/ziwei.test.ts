import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { BRANCHES } from '../../core/ganzhi/index.ts'
import { findPatterns } from './patterns.ts'
import { ziweiReading, ziweiText } from './reading.ts'
import { buildZiwei, starPos, ziweiChart, type ZiweiChart } from './chart.ts'
import { ziweiPos } from './stars.ts'
import { flowDay, flowMonth, monthPalace, periodFor } from './flow.ts'

const at = (c: ZiweiChart, star: string) => BRANCHES[starPos(c, star)]
const MAIN = ['紫微', '天機', '太陽', '武曲', '天同', '廉貞', '天府', '太陰', '貪狼', '巨門', '天相', '天梁', '七殺', '破軍']

const base: ChartInput = {
  date: { year: 1994, month: 4, day: 15 },
  time: { hour: 9, minute: 31 },
  timeZone: 'Asia/Bangkok',
  longitude: 100.5,
  latitude: 13.75,
  gender: 'male',
  useTrueSolarTime: false,
  ziHourRule: 'next-day',
}
const po = ziweiChart(computeChart(base))!
const today = new Date('2026-12-15T05:00:00Z')

describe('published example charts', () => {
  // Source: TokyoCat, 紫微斗數排盤教學｜用一個例子手排命盤：命宮、五行局到十四主星 (vocus.cc, article 6af6334bfd897800017f120c).
  // Worked example: 甲 year, lunar 5th month 10th day, 酉 hour. The article gives 命宮 癸酉, 身宮 卯, 金四局,
  // 紫微 午, 天府 戌 and the fourteen main stars below. (The year branch is not given; any 甲 year gives the same.)
  it('reproduces the 甲 year, 5/10, 酉 hour example', () => {
    const c = buildZiwei({ yearStem: '甲', yearBranch: '子', lunarMonth: 5, isLeap: false, lunarDay: 10, hourBranch: '酉', gender: 'male', lunarYear: 1984 })
    expect(BRANCHES[c.ming]).toBe('酉')
    expect(c.palaces[c.ming].stem).toBe('癸')
    expect(BRANCHES[c.body]).toBe('卯')
    expect(c.bureau.name).toBe('金四局')
    expect(MAIN.map((s) => at(c, s)).join('')).toBe('午巳卯寅丑戌戌亥子丑寅卯辰申')
  })
  // Source: TokyoCat, 紫微斗數排盤教學｜從生日到十四主星 (vocus.cc, article 6afc19ddfd897800011cf85c).
  // 乙 year, lunar 5th month, 寅 hour: 命宮 辰 (庚辰, 白蠟金, 金四局), 身宮 申, 紫微 in 寅 (a 4th-day birth),
  // 命宮 holds 貪狼 and 身宮 七殺; 乙 year: 天機化祿, 天梁化權, 紫微化科, 太陰化忌.
  it('reproduces the 乙 year, 5th month, 寅 hour example', () => {
    const c = buildZiwei({ yearStem: '乙', yearBranch: '丑', lunarMonth: 5, isLeap: false, lunarDay: 4, hourBranch: '寅', gender: 'female', lunarYear: 1985 })
    expect(`${c.palaces[c.ming].stem}${BRANCHES[c.ming]}`).toBe('庚辰')
    expect(BRANCHES[c.body]).toBe('申')
    expect(c.bureau.name).toBe('金四局')
    expect(MAIN.map((s) => at(c, s)).join('')).toBe('寅丑亥戌酉午寅卯辰巳午未申子')
    const hua = c.palaces.flatMap((p) => p.stars.filter((s) => s.hua).map((s) => `${s.name}${s.hua}`))
    expect(hua.sort()).toEqual(['天機祿', '天梁權', '紫微科', '太陰忌'].sort())
  })
  // The 起紫微訣 worked examples in iztro's documentation (src/star/location.ts, getStartIndex):
  // day 27 木三局 → 戌; day 13 火六局 → 亥; day 6 土五局 → 未.
  it('places 紫微 by the classical rhyme', () => {
    expect(BRANCHES[ziweiPos(27, 3)]).toBe('戌')
    expect(BRANCHES[ziweiPos(13, 6)]).toBe('亥')
    expect(BRANCHES[ziweiPos(6, 5)]).toBe('未')
    expect(BRANCHES[ziweiPos(1, 2)]).toBe('丑')
    expect(BRANCHES[ziweiPos(1, 6)]).toBe('酉')
  })
  // Same documentation (getHuoLingIndex): a 壬辰 year, 卯 hour birth has 火星 in 巳 and 鈴星 in 丑.
  it('places 火星 and 鈴星', () => {
    const c = buildZiwei({ yearStem: '壬', yearBranch: '辰', lunarMonth: 1, isLeap: false, lunarDay: 1, hourBranch: '卯', gender: 'male', lunarYear: 2012 })
    expect(at(c, '火星')).toBe('巳')
    expect(at(c, '鈴星')).toBe('丑')
  })
})

describe("Po's chart (15 April 1994, 09:31 Bangkok, male)", () => {
  it('has the expected frame', () => {
    expect(po.birth?.lunarText).toBe('甲戌 year, month 3, day 5')
    expect(po.input.hourBranch).toBe('巳')
    expect(`${po.palaces[po.ming].stem}${BRANCHES[po.ming]}`).toBe('乙亥')
    expect(BRANCHES[po.body]).toBe('酉')
    expect(po.palaces[po.body].name).toBe('夫妻')
    expect(po.bureau.name).toBe('火六局')
    expect([po.mingZhu, po.shenZhu]).toEqual(['巨門', '文昌'])
  })
  it('places the stars', () => {
    expect(MAIN.map((s) => at(po, s)).join('')).toBe('丑子戌酉申巳卯辰巳午未申酉丑')
    expect(['左輔', '右弼', '文昌', '文曲', '天魁', '天鉞', '祿存', '擎羊', '陀羅', '天馬', '火星', '鈴星', '地空', '地劫'].map((s) => at(po, s)).join('')).toBe('午申巳酉丑未寅卯丑申午申午辰')
    expect(po.palaces[po.ming].stars.filter((s) => s.kind === 'main')).toEqual([])
    const hua = po.palaces.flatMap((p) => p.stars.filter((s) => s.hua).map((s) => `${s.name}${s.hua}${p.branch}`))
    expect(hua.sort()).toEqual(['廉貞祿巳', '破軍權丑', '武曲科酉', '太陽忌戌'].sort())
    const zw = po.palaces[1].stars.find((s) => s.name === '紫微')
    expect(zw?.brightness).toBe('廟')
    expect(po.palaces[10].stars.find((s) => s.name === '太陽')?.brightness).toBe('不')
  })
  it('runs the periods clockwise from 6 (yang man, 火六局)', () => {
    expect(po.forward).toBe(true)
    expect(po.palaces[11].decade).toMatchObject({ start: 6, end: 15 })
    expect(po.palaces[1].decade).toMatchObject({ start: 26, end: 35 })
    expect(po.palaces[2].changsheng).toBe('長生')
    expect(po.palaces[2].boshi).toBe('博士')
    // 小限 for a 戌 year starts in 辰 at age 1 and runs clockwise for a man
    expect(po.palaces[4].ages?.[0]).toBe(1)
    const now = periodFor(po, 2026)
    expect(now).toMatchObject({ age: 33, yearStem: '丙', yearBranch: '午', year: 6, minor: 0 })
    expect(now.decade?.pos).toBe(1)
    expect(now.yearHua.map((h) => `${h.star}${BRANCHES[h.pos]}`)).toEqual(['天同申', '天機子', '文昌巳', '廉貞巳'])
  })
  it('finds the 流月 and 流日 palaces (斗君 rule)', () => {
    // 斗君 for the 午 year: from 午 count back to month 3, then forward to 巳 hour → 酉 holds the first month.
    expect(BRANCHES[monthPalace(po, '午', 1)]).toBe('酉')
    const d = flowDay(po, 2026, 12, 15) // lunar 11/7, 癸亥 day
    expect(d.lunar).toMatchObject({ month: 11, day: 7 })
    expect(BRANCHES[d.monthPos]).toBe('未')
    expect(BRANCHES[d.dayPos]).toBe('丑')
    expect(`${d.dayStem}${d.dayBranch}`).toBe('癸亥')
    expect(d.hua[0]).toMatchObject({ hua: '祿', star: '破軍' })
    expect(flowMonth(po, 2026, 12)).toHaveLength(31)
  })
  it('writes a reading and chart text', () => {
    const r = ziweiReading(po, today)
    expect(r.sections.map((s) => s.id)).toEqual(['core', 'life', 'body', 'palaces', 'sihua', 'patterns', 'decade', 'year', 'nextyear', 'advice'])
    expect(r.sections.find((s) => s.id === 'life')!.paragraphs[0]).toContain('no main star')
    expect(r.sections.find((s) => s.id === 'palaces')!.paragraphs).toHaveLength(12)
    expect(r.sections.find((s) => s.id === 'year')!.title).toContain('丙午')
    const t = ziweiText(po, 'Po', today)
    expect(t).toContain('命宮 Life palace: 乙亥')
    expect(t).not.toContain('undefined')
    expect(JSON.stringify(r)).not.toContain('undefined')
  })
})

describe('rules and settings', () => {
  it('counts days 16 on of a leap month as the next month', () => {
    const a = buildZiwei({ yearStem: '癸', yearBranch: '卯', lunarMonth: 2, isLeap: true, lunarDay: 10, hourBranch: '子', gender: 'male', lunarYear: 2023 })
    const b = buildZiwei({ yearStem: '癸', yearBranch: '卯', lunarMonth: 2, isLeap: true, lunarDay: 20, hourBranch: '子', gender: 'male', lunarYear: 2023 })
    expect(a.monthUsed).toBe(2)
    expect(b.monthUsed).toBe(3)
    expect(BRANCHES[a.ming]).toBe('卯')
    expect(BRANCHES[b.ming]).toBe('辰')
  })
  it('follows the 23:00 setting', () => {
    const late = { ...base, date: { year: 2000, month: 8, day: 16 }, time: { hour: 23, minute: 30 } }
    const next = ziweiChart(computeChart({ ...late, ziHourRule: 'next-day' }))!
    const same = ziweiChart(computeChart({ ...late, ziHourRule: 'same-day' }))!
    expect(next.input.hourBranch).toBe('子')
    expect(same.input.hourBranch).toBe('子')
    expect(next.input.lunarDay).toBe(same.input.lunarDay + 1)
  })
  it('needs a birth time, and always runs the periods: a woman goes the other way', () => {
    expect(ziweiChart(computeChart({ ...base, time: null }))).toBeNull()
    const m = ziweiChart(computeChart({ ...base, gender: 'male' }))!
    const f = ziweiChart(computeChart({ ...base, gender: 'female' }))!
    expect(f.forward).toBe(!m.forward)
    expect(f.palaces.every((p) => p.decade)).toBe(true)
    expect(periodFor(f, 2026).decade).toBeDefined()
    expect(ziweiReading(f, today).sections.some((s) => s.id === 'decade')).toBe(true)
  })
  it('keeps the main-star geometry for every birth day and bureau', () => {
    for (const n of [2, 3, 4, 5, 6]) {
      for (let d = 1; d <= 30; d++) {
        const z = ziweiPos(d, n)
        expect(z).toBeGreaterThanOrEqual(0)
        expect(z).toBeLessThan(12)
      }
    }
    // 紫微 and 天府 always mirror across the 寅–申 line; 七殺 always faces 紫微's partner in 三方.
    const c = buildZiwei({ yearStem: '丙', yearBranch: '寅', lunarMonth: 7, isLeap: false, lunarDay: 23, hourBranch: '午', gender: 'female', lunarYear: 1986 })
    expect((c.ziwei + c.tianfu) % 12).toBe(4)
    expect(c.palaces.reduce((n, p) => n + p.stars.length, 0)).toBeGreaterThan(60)
  })
  it('detects patterns only when the conditions hold', () => {
    // 紫微 and 天府 share 寅 when 紫微 lands in 寅: 乙 year, month 5, 寅 hour, day 4 → 命 辰, so not 紫府同宮 in 命.
    const c = buildZiwei({ yearStem: '乙', yearBranch: '丑', lunarMonth: 5, isLeap: false, lunarDay: 4, hourBranch: '寅', gender: 'female', lunarYear: 1985 })
    const ids = findPatterns(c).map((p) => p.id)
    expect(ids).not.toContain('zifu-tong')
    expect(ids).toContain('shapolang') // 貪狼 in 命宮
    // 甲 year, month 1, 子 hour: 命宮 丙寅 (爐中火, 火六局); day 6 puts 紫微 and 天府 together in 寅.
    const d = buildZiwei({ yearStem: '甲', yearBranch: '子', lunarMonth: 1, isLeap: false, lunarDay: 6, hourBranch: '子', gender: 'male', lunarYear: 1984 })
    expect([BRANCHES[d.ming], d.bureau.name, BRANCHES[d.ziwei], BRANCHES[d.tianfu]]).toEqual(['寅', '火六局', '寅', '寅'])
    expect(findPatterns(d).map((p) => p.id)).toContain('zifu-tong')
    expect(findPatterns(po).map((p) => p.id)).not.toContain('zifu-tong')
  })
})

describe('views', () => {
  it('render without errors', async () => {
    const { renderToString } = await import('react-dom/server')
    const { createElement } = await import('react')
    const { default: ZiweiView } = await import('./ZiweiView.tsx')
    const { default: ZiweiCalendar } = await import('./ZiweiCalendar.tsx')
    const html = renderToString(createElement(ZiweiView, { chart: computeChart(base), name: 'Po' }))
    expect(html).toContain('紫微斗數')
    expect(html).toContain('命宮')
    expect(renderToString(createElement(ZiweiView, { chart: computeChart({ ...base, time: null }) }))).toContain('needs the birth time')
    expect(renderToString(createElement(ZiweiCalendar))).toContain('Zi Wei calendar')
  })
})
