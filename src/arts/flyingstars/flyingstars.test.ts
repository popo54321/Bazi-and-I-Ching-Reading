import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { mingGua } from '../bazi/mingGua.ts'
import { solarYearMonth } from '../../core/luoshu/index.ts'
import { avoidDay, clashesPerson, dayGanzhi, fsDay, fsMonth } from './calendarDays.ts'
import {
  MOUNTAINS,
  afflictions,
  kuaNumber,
  kuaProfile,
  mansions,
  monthOverlay,
  mountainAt,
  mountainByZh,
  mountainLabel,
  natalChart,
  periodOfYear,
  periodStart,
  timeliness,
  yearOverlay,
  type NatalChart,
} from './flyingstars.ts'
import { readSector, readSectors, type Home } from './home.ts'
import { flyingStarsReading, flyingStarsText } from './reading.ts'

const po = computeChart({
  date: { year: 1994, month: 4, day: 15 },
  time: { hour: 9, minute: 31 },
  timeZone: 'Asia/Bangkok',
  longitude: 100.5,
  latitude: 13.75,
  gender: 'male',
  useTrueSolarTime: false,
  ziHourRule: 'next-day',
})
const today = new Date('2026-12-15T05:00:00Z')

/** Mountain, base and facing star of each palace, rows SE S SW / E C W / NE N NW (south at the top). */
const ORDER = ['SE', 'S', 'SW', 'E', 'C', 'W', 'NE', 'N', 'NW'] as const
const digits = (c: NatalChart) => ORDER.map((p) => `${c.mountainStars[p]}${c.base[p]}${c.facingStars[p]}`).join(' ')
const at = (period: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, sitting: string, offset = 0) => natalChart(period, mountainByZh(sitting).centre + 180 + offset)

describe('24 mountains', () => {
  it('places each mountain on the compass', () => {
    expect(mountainAt(0).zh).toBe('子')
    expect(mountainAt(7.4).zh).toBe('子')
    expect(mountainAt(7.6).zh).toBe('癸')
    expect(mountainAt(352.6).zh).toBe('子')
    expect(mountainAt(180).zh).toBe('午')
    expect(mountainAt(45).zh).toBe('艮')
    expect(mountainAt(339).zh).toBe('壬')
    expect(mountainLabel(mountainAt(165))).toBe('S1')
    expect(MOUNTAINS.map((m) => (m.yang ? '+' : '-')).join('')).toBe('+--' + '-++' + '+--' + '-++' + '+--' + '-++' + '+--' + '-++')
  })
  it('gives the replacement verse stars (子癸並甲申…)', () => {
    const r = Object.fromEntries(MOUNTAINS.map((m) => [m.zh, m.replacement]))
    expect('子癸甲申'.split('').map((z) => r[z])).toEqual([1, 1, 1, 1])
    expect('壬卯乙未坤'.split('').map((z) => r[z])).toEqual([2, 2, 2, 2, 2])
    expect('乾亥辰巽巳戌'.split('').map((z) => r[z])).toEqual([6, 6, 6, 6, 6, 6])
    expect('酉辛丑艮丙'.split('').map((z) => r[z])).toEqual([7, 7, 7, 7, 7])
    expect('寅午庚丁'.split('').map((z) => r[z])).toEqual([9, 9, 9, 9])
  })
  it('works out periods', () => {
    expect([1984, 2003, 2004, 2023, 2024, 2043, 2044].map(periodOfYear)).toEqual([7, 7, 8, 8, 9, 9, 1])
    expect(periodStart(9, 2030)).toBe(2024)
    expect(periodStart(8, 2030)).toBe(2004)
  })
})

describe('natal charts (下卦) against published charts', () => {
  // Period 9, all 24 charts, from Wikibooks "Feng Shui/Flying Star Feng Shui/Period 9"
  // (https://en.wikibooks.org/wiki/Feng_Shui/Flying_Star_Feng_Shui/Period_9), which prints each
  // palace as mountain, base, facing with south at the top.
  const P9: [string, string][] = [
    ['庚', '386 742 564 475 297 929 831 653 118'],
    ['酉', '188 643 861 979 297 425 534 752 316'],
    ['辛', '188 643 861 979 297 425 534 752 316'],
    ['戌', '989 544 762 871 198 326 435 653 217'],
    ['乾', '287 643 465 376 198 821 732 554 919'],
    ['亥', '287 643 465 376 198 821 732 554 919'],
    ['壬', '485 949 267 376 594 722 831 158 613'],
    ['子', '683 148 861 772 594 326 237 959 415'],
    ['癸', '683 148 861 772 594 326 237 959 415'],
    ['丑', '287 742 969 178 396 524 633 851 415'],
    ['艮', '485 841 663 574 396 128 939 752 217'],
    ['寅', '485 841 663 574 396 128 939 752 217'],
    ['甲', '683 247 465 574 792 929 138 356 811'],
    ['卯', '881 346 168 979 792 524 435 257 613'],
    ['乙', '881 346 168 979 792 524 435 257 613'],
    ['辰', '989 445 267 178 891 623 534 356 712'],
    ['巽', '782 346 564 673 891 128 237 455 919'],
    ['巳', '782 346 564 673 891 128 237 455 919'],
    ['丙', '584 949 762 673 495 227 138 851 316'],
    ['午', '386 841 168 277 495 623 732 959 514'],
    ['丁', '386 841 168 277 495 623 732 959 514'],
    ['未', '782 247 969 871 693 425 336 158 514'],
    ['坤', '584 148 366 475 693 821 939 257 712'],
    ['申', '584 148 366 475 693 821 939 257 712'],
  ]
  it.each(P9)('Period 9, sitting %s', (sit, want) => {
    const c = at(9, sit)
    expect(c.method).toBe('normal')
    expect(digits(c)).toBe(want)
  })
  it('has no prosperous-mountain-prosperous-facing chart in Period 9', () => {
    // Master Sean Chan, "風水第九運飛星" (masterseanchan.com): 第九運期間無法出現「旺山旺向」.
    expect(MOUNTAINS.filter((m) => at(9, m.zh).formations.includes('wangShanWangXiang'))).toEqual([])
  })
  it('matches Period 8, facing S1 (壬山丙向) from the Skillon calculator', () => {
    // https://www.skillon.com/feng-shui-calculator.cfm/period/8/facing/1/period-8-facing-S1
    // SE 7/5/2, S 3/9/7, SW 5/7/9, E 6/6/1, C 8/4/3, W 1/2/5, NE 2/1/6, N 4/8/8, NW 9/3/4 (base/mountain/water);
    // "Double stars behind 旺丁不旺才".
    const c = at(8, '壬')
    expect(digits(c)).toBe('572 937 759 661 483 215 126 848 394')
    expect(c.formations).toContain('shuangXingDaoZuo')
  })
  it('names the Period 8 formations as the classics teach', () => {
    const f = (s: string) => at(8, s).formations
    // 子山午向: 雙星到向; 午山子向: 雙星到坐 (both well known in Period 8).
    expect(f('子')).toContain('shuangXingDaoXiang')
    expect(f('午')).toContain('shuangXingDaoZuo')
    // Period 8 旺山旺向: 丑未, 未丑, 乾巽, 亥巳, 巽乾, 巳亥.
    const wang = MOUNTAINS.filter((m) => at(8, m.zh).formations.includes('wangShanWangXiang')).map((m) => m.zh).join('')
    expect(wang).toBe('丑巽巳未乾亥')
    // 上山下水 in Period 8 are 艮坤寅申 (also 父母三般卦) and 辰戌 (also 連珠三般卦).
    expect(f('艮')).toEqual(expect.arrayContaining(['shangShanXiaShui', 'parentString']))
    expect(f('坤')).toEqual(expect.arrayContaining(['shangShanXiaShui', 'parentString']))
    expect(f('辰')).toEqual(expect.arrayContaining(['shangShanXiaShui', 'pearlString']))
    // 丑山未向 is 旺山旺向 with the whole mountain chart summing to ten with the base.
    expect(f('丑')).toEqual(expect.arrayContaining(['wangShanWangXiang', 'heShiMountain']))
  })
  it('flags 伏吟 and 反吟 when five flies from the centre', () => {
    // Period 9 壬山丙向: mountain star 5 at the centre flies forwards (伏吟).
    expect(at(9, '壬').formations).toContain('fuYinMountain')
    expect(at(9, '子').formations).toContain('fanYinMountain')
  })
})

describe('replacement charts (替卦)', () => {
  it('uses the replacement chart only outside the middle 9°', () => {
    expect(at(8, '子', 4).method).toBe('normal')
    expect(at(8, '子', 5).method).toBe('replacement')
    expect(at(8, '子', -5).method).toBe('replacement')
    expect(at(8, '子', 7).voidLine).toBe('minor')
    expect(at(8, '癸', 7).voidLine).toBe('major')
  })
  it('matches 陳益峰, 玄空飛星的下卦與替卦排盤 (163.com), example 2: 八運子山午向兼壬丙', () => {
    // 山 4 at 巽 → 6, yang, forwards; 向 3 at 卯 → 2, yin, backwards.
    const c = at(8, '子', 5)
    expect(c.mountainFlight).toMatchObject({ original: 4, center: 6, forward: true })
    expect(c.facingFlight).toMatchObject({ original: 3, center: 2, forward: false })
    expect(c.mountainStars).toMatchObject({ C: 6, NW: 7, W: 8, NE: 9, S: 1, N: 2, SW: 3, E: 4, SE: 5 })
    expect(c.facingStars).toMatchObject({ C: 2, NW: 1, W: 9, NE: 8, S: 7, N: 6, SW: 5, E: 4, SE: 3 })
  })
  it('matches the same source, example 3: 八運壬山丙向兼子午 (flight follows the original mountain)', () => {
    // 山 4 at 辰 (yin) → 6 flown backwards; 向 3 at 甲 (yang) → 1 flown forwards.
    const c = at(8, '壬', 5)
    expect(c.mountainFlight).toMatchObject({ center: 6, forward: false })
    expect(c.facingFlight).toMatchObject({ center: 1, forward: true })
  })
  it('matches fengshuied.com "How Substitute Star Natal Charts Work": Period 8, sitting 丙, facing 壬 at 339°', () => {
    const c = natalChart(8, 339)
    expect(c.facing.zh).toBe('壬')
    expect(c.method).toBe('replacement')
    expect(c.mountainFlight).toMatchObject({ original: 3, center: 1, forward: true })
    expect(c.facingFlight).toMatchObject({ original: 4, center: 6, forward: false })
  })
  it('matches aqioo.com 第六章 關於兼向挨星用替卦: 七運子山午向兼', () => {
    // Mountain 3 → 卯 → 2, flown backwards; facing 2 (坤) has replacement 2, flown forwards.
    const c = at(7, '子', -5)
    expect(c.mountainFlight).toMatchObject({ original: 3, center: 2, forward: false })
    expect(c.facingFlight).toMatchObject({ original: 2, center: 2, forward: true })
  })
  it('never replaces five', () => {
    const c = at(9, '子', 5) // mountain star is 5 in Period 9
    expect(c.mountainFlight).toMatchObject({ original: 5, center: 5, forward: false })
    expect(c.facingFlight).toMatchObject({ original: 4, center: 6, forward: true })
  })
  it('notes when the replacement chart is the same as the normal one', () => {
    const c = at(8, '乾', 5) // base 9 at NW → 午 keeps 9; base 7 at SE → 酉 keeps 7
    expect(c.replacementSame).toBe(true)
    expect(digits(c)).toBe(digits(at(8, '乾')))
  })
})

describe('Eight Mansions', () => {
  it('gives the Gua number by the solar year and sex, with the 5 rule', () => {
    expect(kuaNumber(1994, 'male').kua).toBe(6)
    expect(kuaNumber(1994, 'female').kua).toBe(9)
    expect(kuaNumber(2000, 'male').kua).toBe(9)
    expect(kuaNumber(2000, 'female').kua).toBe(6)
    // 5 → 2 for men, 8 for women
    expect(kuaNumber(1990, 'female')).toMatchObject({ raw: 5, kua: 8 })
    expect(kuaNumber(1995, 'male')).toMatchObject({ raw: 5, kua: 2 })
    for (let y = 1920; y < 2040; y++) {
      expect(kuaNumber(y, 'male').kua).toBe(mingGua(y, 'male').number)
      expect(kuaNumber(y, 'female').kua).toBe(mingGua(y, 'female').number)
    }
  })
  it('lays out the eight directions (大遊年歌)', () => {
    expect(mansions(1)).toEqual({ fuWei: 'N', shengQi: 'SE', tianYi: 'E', yanNian: 'S', huoHai: 'W', wuGui: 'NE', liuSha: 'NW', jueMing: 'SW' })
    expect(mansions(2)).toEqual({ fuWei: 'SW', shengQi: 'NE', tianYi: 'W', yanNian: 'NW', huoHai: 'E', wuGui: 'SE', liuSha: 'S', jueMing: 'N' })
    expect(mansions(3)).toEqual({ fuWei: 'E', shengQi: 'S', tianYi: 'N', yanNian: 'SE', huoHai: 'SW', wuGui: 'NW', liuSha: 'NE', jueMing: 'W' })
    expect(mansions(4)).toEqual({ fuWei: 'SE', shengQi: 'N', tianYi: 'S', yanNian: 'E', huoHai: 'NW', wuGui: 'SW', liuSha: 'W', jueMing: 'NE' })
    expect(mansions(6)).toEqual({ fuWei: 'NW', shengQi: 'W', tianYi: 'NE', yanNian: 'SW', huoHai: 'SE', wuGui: 'E', liuSha: 'N', jueMing: 'S' })
    expect(mansions(7)).toEqual({ fuWei: 'W', shengQi: 'NW', tianYi: 'SW', yanNian: 'NE', huoHai: 'N', wuGui: 'S', liuSha: 'SE', jueMing: 'E' })
    expect(mansions(8)).toEqual({ fuWei: 'NE', shengQi: 'SW', tianYi: 'NW', yanNian: 'W', huoHai: 'S', wuGui: 'N', liuSha: 'E', jueMing: 'SE' })
    expect(mansions(9)).toEqual({ fuWei: 'S', shengQi: 'E', tianYi: 'SE', yanNian: 'N', huoHai: 'NE', wuGui: 'W', liuSha: 'SW', jueMing: 'NW' })
    // East group's good directions are all east-group directions.
    for (const g of [1, 3, 4, 9] as const) expect(['shengQi', 'tianYi', 'yanNian', 'fuWei'].map((k) => mansions(g)[k as 'fuWei']).sort()).toEqual(['E', 'N', 'S', 'SE'])
  })
  it('works out Po\'s Gua', () => {
    const k = kuaProfile(solarYearMonth(po.utcMillis).year, 'male')
    expect(k).toMatchObject({ kua: 6, group: 'West', dirs: { shengQi: 'W', tianYi: 'NE', yanNian: 'SW', fuWei: 'NW', jueMing: 'S' } })
  })
})

describe('years, months and afflictions', () => {
  it('places the 2026 and 2027 afflictions', () => {
    const y = yearOverlay(2026)
    expect(y.center).toBe(1)
    expect(y.afflictions).toMatchObject({ branch: '午', five: 'S', two: 'NW', sanSha: { palace: 'N' } })
    expect(y.afflictions.taiSui.zh).toBe('午')
    expect(y.afflictions.breaker.zh).toBe('子')
    const n = yearOverlay(2027)
    expect(n.afflictions).toMatchObject({ branch: '未', five: 'N', two: 'W', sanSha: { palace: 'W' } })
    expect(afflictions(5, '子').five).toBe('C')
  })
  it('gives the month board (子 month of 2026 has 7 in the centre)', () => {
    // 2026 is a 1-star year: 寅 month starts at 8, so the 子 month (11th) is 8 − 10 → 7.
    expect(monthOverlay(2026, 11)).toMatchObject({ center: 7, afflictions: { branch: '子' } })
  })
  it('judges timeliness by period', () => {
    expect([9, 1, 2, 8, 5, 3].map((s) => timeliness(s as 1, 9))).toEqual(['prosperous', 'growing', 'growing', 'retreating', 'killing', 'dead'])
  })
})

describe('calendar', () => {
  it('reads day officers and activities for December 2026', () => {
    const d = fsDay({ year: 2026, month: 12, day: 16 })
    expect(d.ganzhi).toBe('甲子')
    expect(d.star).toBe(1) // 一白, as Japanese and Chinese almanacs give
    expect(d.officer).toBe('建')
    expect(d.verdicts.move.verdict).toBe('bad') // the almanac avoids 入宅
    expect(d.verdicts.renovate.verdict).toBe('bad') // avoids 修造, 动土
    expect(d.verdicts.start.verdict).toBe('good') // 交易 is suitable
    expect(d.clash).toBe('午')
    expect(clashesPerson(d, '午')).toBe(true)
    const m = fsMonth(2026, 12)
    expect(m).toHaveLength(31)
    expect(m.filter((x) => x.officer === '破').every((x) => x.verdicts.move.verdict === 'bad')).toBe(true)
    expect(dayGanzhi({ year: 1994, month: 4, day: 15 })).toBe('辛未')
    // 10 and 22 December are 破 days; 7, 9 and 12 December are closed to everything (诸事不宜).
    expect(m.filter(avoidDay).map((x) => x.date.day)).toEqual([7, 9, 10, 12, 22])
    // 27 December is a 閉 day, but the almanac lists moving, so the almanac wins.
    expect(m[26].verdicts.move.verdict).toBe('good')
  })
})

describe('reading', () => {
  const home: Home = { id: 'h', name: 'Home', facing: 180, period: 8, year: 2010 }
  const k = kuaProfile(1994, 'male')
  it('reads sectors', () => {
    const c = natalChart(8, 180)
    const s = readSector(c, 'S')
    expect(s).toMatchObject({ mountain: 8, facing: 8, mountainState: 'prosperous', facingState: 'prosperous', tone: 'favourable' })
    const worst = readSectors(c).filter((x) => x.mountain === 5 || x.facing === 5)
    expect(worst.every((x) => x.cures.join().includes('metal'))).toBe(true)
  })
  it('writes the full reading and copy text', () => {
    const r = flyingStarsReading({ kua: k, homes: [home], today })
    expect(r.sections.map((s) => s.id)).toEqual(['kua', 'kua-use', 'home-h', 'home-h-sectors', 'home-h-layout', 'home-h-year', 'home-h-month', 'home-h-next', 'notes'])
    expect(r.headline).toContain('Gua 6')
    expect(r.headline).toContain('子山午向')
    expect(r.sections.find((s) => s.id === 'home-h-sectors')!.bullets).toHaveLength(9)
    const t = flyingStarsText({ kua: k, homes: [home], today }, 'Po')
    expect(t).toContain('Ming Gua 命卦: 6')
    expect(t).toContain('雙星到向')
  })
  it('reads without a home', () => {
    const r = flyingStarsReading({ kua: k, homes: [], today })
    expect(r.sections.map((s) => s.id)).toContain('home-none')
  })
})
