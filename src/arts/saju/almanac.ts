// Korean almanac (한국 만세력 / 책력): the Korean lunisolar calendar, the 24 solar terms,
// 일진 (day pillars), 12직 (建除十二神), 손 없는 날 and Korean holidays.
//
// The Korean lunar calendar follows the same rules as the Chinese one, but every new moon
// and solar term is dated in Korean Standard Time (UTC+9, the 135°E meridian), as the
// Korea Astronomy and Space Science Institute (KASI) publishes it. When a new moon falls
// between 00:00 and 01:00 Korean time, the Korean month starts a day later than the Chinese
// one (for example 설날 2027 is 7 February in Korea and 6 February in China). So the lunar
// dates and terms here are computed directly with astronomy-engine rather than taken from
// lunar-typescript, which works in Beijing time.
import * as A from 'astronomy-engine'
import { BRANCHES, STEMS, type Branch, type Stem } from '../../core/ganzhi/index.ts'
import { daysInMonth } from '../../core/time/index.ts'

const DAY = 86_400_000
const KST = 9 * 3_600_000

/** Day number of a civil date (days since 1970-01-01). */
export const dayNumber = (y: number, m: number, d: number): number => {
  const t = new Date(0)
  t.setUTCFullYear(y, m - 1, d)
  return Math.floor(t.getTime() / DAY)
}
const fromDayNumber = (n: number) => {
  const t = new Date(n * DAY)
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() }
}
/** Korean civil day number of an instant. */
const kstDay = (t: A.AstroTime): number => Math.floor((t.date.getTime() + KST) / DAY)
const kstClock = (t: A.AstroTime): string => {
  const d = new Date(t.date.getTime() + KST + 30_000) // round to the nearest minute
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
}
const at = (ms: number) => A.MakeTime(new Date(ms))

/** 일진: the sexagenary day of a civil date. 1 January 2000 was 戊午. */
export function dayPillar(y: number, m: number, d: number): { stem: Stem; branch: Branch } {
  const i = (((dayNumber(y, m, d) + 17) % 60) + 60) % 60
  return { stem: STEMS[i % 10], branch: BRANCHES[i % 12] }
}

// ---------- 24 solar terms (24절기) ----------

export interface TermInfo {
  ko: string
  hanja: string
  en: string
  /** 절 (jie) terms start a saju month; 중기 (qi) terms sit mid-month. */
  jie: boolean
  monthBranch?: Branch
}
/** In order from 소한, the first term of the Gregorian year (sun at 285°). */
export const TERMS: TermInfo[] = [
  { ko: '소한', hanja: '小寒', en: 'Minor Cold', jie: true, monthBranch: '丑' },
  { ko: '대한', hanja: '大寒', en: 'Major Cold', jie: false },
  { ko: '입춘', hanja: '立春', en: 'Start of Spring', jie: true, monthBranch: '寅' },
  { ko: '우수', hanja: '雨水', en: 'Rain Water', jie: false },
  { ko: '경칩', hanja: '驚蟄', en: 'Insects Awaken', jie: true, monthBranch: '卯' },
  { ko: '춘분', hanja: '春分', en: 'Spring Equinox', jie: false },
  { ko: '청명', hanja: '淸明', en: 'Clear and Bright', jie: true, monthBranch: '辰' },
  { ko: '곡우', hanja: '穀雨', en: 'Grain Rain', jie: false },
  { ko: '입하', hanja: '立夏', en: 'Start of Summer', jie: true, monthBranch: '巳' },
  { ko: '소만', hanja: '小滿', en: 'Grain Buds', jie: false },
  { ko: '망종', hanja: '芒種', en: 'Grain in Ear', jie: true, monthBranch: '午' },
  { ko: '하지', hanja: '夏至', en: 'Summer Solstice', jie: false },
  { ko: '소서', hanja: '小暑', en: 'Minor Heat', jie: true, monthBranch: '未' },
  { ko: '대서', hanja: '大暑', en: 'Major Heat', jie: false },
  { ko: '입추', hanja: '立秋', en: 'Start of Autumn', jie: true, monthBranch: '申' },
  { ko: '처서', hanja: '處暑', en: 'End of Heat', jie: false },
  { ko: '백로', hanja: '白露', en: 'White Dew', jie: true, monthBranch: '酉' },
  { ko: '추분', hanja: '秋分', en: 'Autumn Equinox', jie: false },
  { ko: '한로', hanja: '寒露', en: 'Cold Dew', jie: true, monthBranch: '戌' },
  { ko: '상강', hanja: '霜降', en: 'Frost Descent', jie: false },
  { ko: '입동', hanja: '立冬', en: 'Start of Winter', jie: true, monthBranch: '亥' },
  { ko: '소설', hanja: '小雪', en: 'Minor Snow', jie: false },
  { ko: '대설', hanja: '大雪', en: 'Major Snow', jie: true, monthBranch: '子' },
  { ko: '동지', hanja: '冬至', en: 'Winter Solstice', jie: false },
]

export interface TermMoment extends TermInfo {
  /** Korean civil day number. */
  day: number
  /** Korean clock time, HH:MM. */
  time: string
  utcMs: number
}

const termCache = new Map<number, TermMoment[]>()
/** Every solar term from late November of the year before to mid January of the year after. */
export function termsAround(year: number): TermMoment[] {
  const hit = termCache.get(year)
  if (hit) return hit
  const out: TermMoment[] = []
  // Start at 小雪 (240°) of the year before, so 大雪 and 冬至 of that year are included.
  let t = at(Date.UTC(year - 1, 10, 15))
  for (let k = 0; k < 28; k++) {
    const i = (k + 21) % 24 // 21 = 소설
    const lon = (285 + 15 * i) % 360
    const found = A.SearchSunLongitude(lon, t, 40)
    if (!found) break
    out.push({ ...TERMS[i], day: kstDay(found), time: kstClock(found), utcMs: found.date.getTime() })
    t = found.AddDays(10)
  }
  termCache.set(year, out)
  return out
}

/** Saju month branch in force on a Korean civil day: set by the last 절 term on or before it. */
export function monthBranchOn(dayNum: number, terms: TermMoment[]): Branch {
  let b: Branch = '子'
  for (const t of terms) if (t.jie && t.day <= dayNum) b = t.monthBranch!
  return b
}

// ---------- Korean lunisolar months ----------

export interface LunarMonth {
  /** Lunar year the month belongs to (changes at 설날). */
  year: number
  month: number
  leap: boolean
  start: number // Korean civil day number of the new moon
  end: number // first day of the next month
}

function newMoonDays(fromMs: number, toDay: number): number[] {
  const out: number[] = []
  let t = at(fromMs)
  for (;;) {
    const nm = A.SearchMoonPhase(0, t, 40)
    if (!nm) break
    const d = kstDay(nm)
    if (d > toDay) break
    out.push(d)
    t = nm.AddDays(20)
  }
  return out
}

/**
 * The months of one 歲 (sui): from the month holding the winter solstice of `year - 1`
 * to the month holding the winter solstice of `year`. With 13 months, the first month
 * that holds no 중기 (principal term) is the leap month (윤달).
 */
function sui(year: number): LunarMonth[] {
  const ws0 = A.SearchSunLongitude(270, at(Date.UTC(year - 1, 11, 1)), 40)!
  const ws1 = A.SearchSunLongitude(270, at(Date.UTC(year, 11, 1)), 40)!
  const d0 = kstDay(ws0)
  const d1 = kstDay(ws1)
  const moons = newMoonDays(ws0.date.getTime() - 35 * DAY, d1 + 1)
  const m11a = Math.max(...moons.filter((m) => m <= d0))
  const m11b = Math.max(...moons.filter((m) => m <= d1))
  const starts = [...moons.filter((m) => m >= m11a && m < m11b), m11b]
  // Principal terms (중기): sun at multiples of 30°.
  const zhongqi: number[] = []
  let t = ws0.AddDays(-2)
  for (let k = 0; k <= 12; k++) {
    const z = A.SearchSunLongitude((270 + 30 * k) % 360, t, 40)!
    zhongqi.push(kstDay(z))
    t = z.AddDays(20)
  }
  const n = starts.length - 1
  let leapFound = n !== 13
  let label = 10
  const out: LunarMonth[] = []
  for (let i = 0; i < n; i++) {
    const s = starts[i]
    const e = starts[i + 1]
    const hasZhong = zhongqi.some((z) => z >= s && z < e)
    let leap = false
    if (!leapFound && !hasZhong && i > 0) {
      leap = true
      leapFound = true
    } else label = (label % 12) + 1
    out.push({ year: 0, month: label, leap, start: s, end: e })
  }
  // Lunar year: months before the first 1월 belong to the previous year.
  let seenFirst = false
  for (const m of out) {
    if (m.month === 1 && !m.leap) seenFirst = true
    m.year = seenFirst ? year : year - 1
  }
  return out
}

const monthCache = new Map<number, LunarMonth[]>()
/** Lunar months covering the whole Gregorian `year` (and a little either side). */
export function lunarMonthsFor(year: number): LunarMonth[] {
  const hit = monthCache.get(year)
  if (hit) return hit
  const ms = [...sui(year), ...sui(year + 1)]
  monthCache.set(year, ms)
  return ms
}

export interface LunarDate {
  year: number
  month: number
  day: number
  leap: boolean
  /** 대월 (30 days) or 소월 (29 days). */
  big: boolean
}

export function lunarDate(y: number, m: number, d: number): LunarDate {
  const n = dayNumber(y, m, d)
  const lm = lunarMonthsFor(y).find((x) => x.start <= n && n < x.end)!
  return { year: lm.year, month: lm.month, day: n - lm.start + 1, leap: lm.leap, big: lm.end - lm.start === 30 }
}

/** Gregorian date of a Korean lunar date (non-leap month), searching the given Gregorian year. */
export function solarOfLunar(gYear: number, lMonth: number, lDay: number): { year: number; month: number; day: number } | null {
  const lm = lunarMonthsFor(gYear).find((x) => x.year === gYear && x.month === lMonth && !x.leap)
  if (!lm || lDay > lm.end - lm.start) return null
  return fromDayNumber(lm.start + lDay - 1)
}

// ---------- 12직 (建除十二神) ----------

export interface Officer {
  ko: string
  hanja: string
  en: string
  /** From the rhyme 建滿平收黑，除危定執黃，成開皆可用，閉破不相當. */
  tone: 'good' | 'plain' | 'bad'
  goodFor: string
  avoid: string
}
export const OFFICERS: Officer[] = [
  { ko: '건', hanja: '建', en: 'Establish', tone: 'plain', goodFor: 'starting things, applying, meeting superiors, setting out on a trip', avoid: 'digging, breaking ground and boat trips' },
  { ko: '제', hanja: '除', en: 'Remove', tone: 'good', goodFor: 'cleaning out, clearing debts and clutter, medical treatment, ancestral rites', avoid: 'weddings and lending money' },
  { ko: '만', hanja: '滿', en: 'Full', tone: 'plain', goodFor: 'prayer, offerings, stocking up and storing', avoid: 'taking up a new post, lawsuits and burials' },
  { ko: '평', hanja: '平', en: 'Level', tone: 'plain', goodFor: 'repairs, painting, levelling ground and road work', avoid: 'planting and big openings' },
  { ko: '정', hanja: '定', en: 'Settle', tone: 'good', goodFor: 'contracts, engagements and weddings, hiring, buying animals', avoid: 'lawsuits and long journeys' },
  { ko: '집', hanja: '執', en: 'Hold', tone: 'good', goodFor: 'building work, planting, catching pests, firming up plans', avoid: 'moving house, opening a shop and taking money out' },
  { ko: '파', hanja: '破', en: 'Break', tone: 'bad', goodFor: 'demolition and breaking up old things only', avoid: 'almost everything: weddings, moves, contracts and openings' },
  { ko: '위', hanja: '危', en: 'Danger', tone: 'good', goodFor: 'rites and prayer, quiet careful work', avoid: 'climbing, boats and risky ventures' },
  { ko: '성', hanja: '成', en: 'Achieve', tone: 'good', goodFor: 'almost everything: weddings, moving, opening a business, starting school', avoid: 'lawsuits' },
  { ko: '수', hanja: '收', en: 'Receive', tone: 'plain', goodFor: 'harvest, collecting money owed, storing, buying', avoid: 'funerals and starting medical treatment' },
  { ko: '개', hanja: '開', en: 'Open', tone: 'good', goodFor: 'openings, weddings, starting school or work, moving in, building', avoid: 'burials' },
  { ko: '폐', hanja: '閉', en: 'Close', tone: 'bad', goodFor: 'burials, saving, building walls and dykes, closing things off', avoid: 'openings, travel and starting treatment' },
]

/** 12직 of a day: counted from the month branch (건 when the day branch equals it). */
export const officerIndex = (dayBranch: Branch, monthBranch: Branch): number =>
  (BRANCHES.indexOf(dayBranch) - BRANCHES.indexOf(monthBranch) + 12) % 12

// ---------- Holidays ----------

export interface Holiday {
  ko: string
  hanja?: string
  en: string
  /** National public holiday (공휴일). */
  publicHoliday: boolean
  /** Traditional seasonal day (명절 or 세시). */
  traditional: boolean
}

const LUNAR_HOLIDAYS: { m: number; d: number; h: Holiday }[] = [
  { m: 1, d: 1, h: { ko: '설날', en: 'Lunar New Year', publicHoliday: true, traditional: true } },
  { m: 1, d: 2, h: { ko: '설날 연휴', en: 'New Year holiday', publicHoliday: true, traditional: false } },
  { m: 1, d: 15, h: { ko: '정월대보름', hanja: '正月大보름', en: 'First Full Moon', publicHoliday: false, traditional: true } },
  { m: 3, d: 3, h: { ko: '삼짇날', en: 'Spring swallow day', publicHoliday: false, traditional: true } },
  { m: 4, d: 8, h: { ko: '부처님오신날', en: "Buddha's Birthday", publicHoliday: true, traditional: true } },
  { m: 5, d: 5, h: { ko: '단오', hanja: '端午', en: 'Dano (spring festival)', publicHoliday: false, traditional: true } },
  { m: 6, d: 15, h: { ko: '유두', hanja: '流頭', en: 'Yudu (water blessing)', publicHoliday: false, traditional: true } },
  { m: 7, d: 7, h: { ko: '칠석', hanja: '七夕', en: 'Chilseok (lovers meet)', publicHoliday: false, traditional: true } },
  { m: 7, d: 15, h: { ko: '백중', hanja: '百中', en: 'Baekjung (farmers rest)', publicHoliday: false, traditional: true } },
  { m: 8, d: 14, h: { ko: '추석 연휴', en: 'Chuseok holiday', publicHoliday: true, traditional: false } },
  { m: 8, d: 15, h: { ko: '추석', hanja: '秋夕', en: 'Chuseok (harvest festival)', publicHoliday: true, traditional: true } },
  { m: 8, d: 16, h: { ko: '추석 연휴', en: 'Chuseok holiday', publicHoliday: true, traditional: false } },
  { m: 9, d: 9, h: { ko: '중양절', hanja: '重陽節', en: 'Double Ninth', publicHoliday: false, traditional: true } },
]
const SOLAR_HOLIDAYS: { m: number; d: number; h: Holiday }[] = [
  { m: 1, d: 1, h: { ko: '신정', en: "New Year's Day", publicHoliday: true, traditional: false } },
  { m: 3, d: 1, h: { ko: '삼일절', en: 'Independence Movement Day', publicHoliday: true, traditional: false } },
  { m: 5, d: 5, h: { ko: '어린이날', en: "Children's Day", publicHoliday: true, traditional: false } },
  { m: 6, d: 6, h: { ko: '현충일', en: 'Memorial Day', publicHoliday: true, traditional: false } },
  { m: 8, d: 15, h: { ko: '광복절', en: 'Liberation Day', publicHoliday: true, traditional: false } },
  { m: 10, d: 3, h: { ko: '개천절', en: 'National Foundation Day', publicHoliday: true, traditional: false } },
  { m: 10, d: 9, h: { ko: '한글날', en: 'Hangul Day', publicHoliday: true, traditional: false } },
  { m: 12, d: 25, h: { ko: '성탄절', en: 'Christmas Day', publicHoliday: true, traditional: false } },
]

// ---------- One day of the almanac ----------

export interface KoreanDay {
  date: { year: number; month: number; day: number }
  weekday: number
  ilJin: { stem: Stem; branch: Branch }
  lunar: LunarDate
  terms: TermMoment[]
  monthBranch: Branch
  officer: Officer
  /** 손 없는 날: lunar days ending in 9 or 0, when the wandering spirit 손 is said to be away. */
  sonEomneun: boolean
  holidays: Holiday[]
}

export function koreanMonth(year: number, month: number): KoreanDay[] {
  const seen = new Set<number>()
  const terms = [...termsAround(year - 1), ...termsAround(year), ...termsAround(year + 1)].filter((t) => !seen.has(t.day) && !!seen.add(t.day))
  const months = lunarMonthsFor(year)
  // 한식: the 105th day after the winter solstice of the year before.
  const ws = termsAround(year).find((t) => t.hanja === '冬至' && fromDayNumber(t.day).year === year - 1)
  const hansik = ws ? ws.day + 105 : NaN
  const days: KoreanDay[] = []
  const last = daysInMonth(year, month)
  for (let d = 1; d <= last; d++) {
    const n = dayNumber(year, month, d)
    const lm = months.find((x) => x.start <= n && n < x.end)!
    const lunar: LunarDate = { year: lm.year, month: lm.month, day: n - lm.start + 1, leap: lm.leap, big: lm.end - lm.start === 30 }
    const ilJin = dayPillar(year, month, d)
    const mb = monthBranchOn(n, terms)
    const holidays: Holiday[] = []
    if (!lunar.leap) for (const x of LUNAR_HOLIDAYS) if (x.m === lunar.month && x.d === lunar.day) holidays.push(x.h)
    // 섣달그믐: the last day of the year (the eve of 설날), part of the 설날 holiday.
    const next = months[months.indexOf(lm) + 1]
    if (next && next.month === 1 && !next.leap && n === lm.end - 1) holidays.push({ ko: '섣달그믐', en: 'Lunar New Year’s Eve (holiday)', publicHoliday: true, traditional: true })
    for (const x of SOLAR_HOLIDAYS) if (x.m === month && x.d === d) holidays.push(x.h)
    const todays = terms.filter((t) => t.day === n)
    if (todays.some((t) => t.hanja === '冬至')) holidays.push({ ko: '동지', hanja: '冬至', en: 'Winter solstice (red bean porridge day)', publicHoliday: false, traditional: true })
    if (n === hansik) holidays.push({ ko: '한식', hanja: '寒食', en: 'Hansik (cold food day, tomb visits)', publicHoliday: false, traditional: true })
    days.push({
      date: { year, month, day: d },
      weekday: new Date(n * DAY).getUTCDay(),
      ilJin,
      lunar,
      terms: todays,
      monthBranch: mb,
      officer: OFFICERS[officerIndex(ilJin.branch, mb)],
      sonEomneun: lunar.day % 10 === 9 || lunar.day % 10 === 0,
      holidays,
    })
  }
  return days
}
