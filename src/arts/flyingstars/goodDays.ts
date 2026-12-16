// Feng shui Flying Stars 擇日: the daily star (日家紫白), the day officer (建除) with the almanac's
// suitable and unsuitable lists, the year breaker (歲破日) and month breaker (月破日), and where
// 五黃, 二黑, 三煞 and the breakers sit this year and month, which matters most for moving and
// renovation. With a Ming Gua, it also names the person's good directions that are clear this month.
import { CLASH_USE, STAR_USE } from '../../calendar/gooddays/hourUse.ts'
import type { Star } from '../../core/luoshu/index.ts'
import { solarYearMonth } from '../../core/luoshu/index.ts'
import { fsDay, type Activity } from './calendarDays.ts'
import { BRANCHES, monthOverlay, yearOverlay, type Palace } from './flyingstars.ts'
import { A } from '../../astro/ephemeris.ts'
import type { Branch } from '../../core/ganzhi/index.ts'
import { doubleHours } from '../../calendar/gooddays/doubleHours.ts'
import { Tally, type ArtDay, type DayCtx, type SlotRating, type TimeSlot, type YMD } from '../../calendar/gooddays/types.ts'
import { ruleId } from '../../calendar/purposes.ts'
import { gdWords } from '../../calendar/gooddays/wordSet.ts'
import type { GoodDaysWords } from '../../calendar/gooddays/words.types.ts'
import type { FsAffliction, FsStarWhy } from './goodDaysWords.ts'
import { dateAtOffset } from '../../core/time/index.ts'

const ACT: Record<string, Activity | undefined> = {
  move: 'move', property: 'move', bed: 'move',
  renovation: 'renovate', planting: 'renovate',
  business: 'start', launch: 'start', contract: 'start', job: 'start', money: 'start',
}
const HOUSE = new Set(['move', 'renovation', 'property', 'bed'])

export function flyingStarsDay(ctx: DayCtx): ArtDay {
  const pid = ruleId(ctx.purpose)
  const words = gdWords(ctx.lang, ctx.plain)
  const w = words.flyingstars
  const t = new Tally()
  const d = fsDay(ctx.date, ctx.lang ?? 'en')
  const sname = w.star(d.star)

  // The day's star in the centre.
  switch (d.star) {
    case 9:
      t.good(3, w.s9(sname))
      break
    case 1:
    case 6:
    case 8:
      t.good(2, w.white(sname))
      break
    case 4:
      if (pid === 'study' || pid === 'wedding' || pid === 'engagement' || pid === 'interview' || ctx.purpose.id === 'firstdate') t.good(2, w.s4Good(sname))
      else t.good(0.5, w.s4(sname))
      break
    case 3:
      t.bad(pid === 'contract' || pid === 'lawsuit' || pid === 'interview' ? 2 : 1, w.s3(sname))
      break
    case 7:
      t.bad(pid === 'money' || pid === 'business' || pid === 'contract' || pid === 'launch' ? 2 : 1, w.s7(sname))
      break
    case 2:
      t.bad(pid === 'medical' ? 3 : 1.5, w.s2(sname))
      break
    case 5:
      if (HOUSE.has(pid)) t.block(w.s5Block(sname))
      else t.bad(2.5, w.s5(sname))
      break
  }

  // Officer and the almanac's lists.
  const off = w.officer(d.officer)
  const act = ACT[pid]
  if (d.officer === '破') {
    if (pid !== 'funeral') t.block(w.breaker(off))
  } else if (act) {
    const v = d.verdicts[act]
    if (v.verdict === 'good') t.good(3, w.verdict(off, v.reasons))
    else if (v.verdict === 'bad') t.block(w.verdict(off, v.reasons))
    else if (v.reasons.length) t.good(0, w.verdict(off, v.reasons))
  } else if (d.officer === '成' || d.officer === '开' || d.officer === '定') t.good(1, w.goodOfficer(off))
  else if (d.officer === '闭' && pid !== 'funeral') t.bad(1, w.closeOfficer(off))
  if (d.ji.includes('诸事不宜') && pid !== 'funeral') t.block(w.nothing)

  // Year breaker day and the person's clash.
  const sy = solarYearMonth(Date.UTC(ctx.date.year, ctx.date.month - 1, ctx.date.day, 3))
  const yb = sy.yearBranch
  if (d.branch === BRANCHES[(BRANCHES.indexOf(yb) + 6) % 12] && pid !== 'funeral') t.block(w.yearBreaker(d.branch, yb))
  if (ctx.person && d.clash === ctx.person.solarYearBranch) t.bad(2, w.clashBirth(ctx.person.solarYearBranch))

  // Afflicted directions this year and month, for moving and building.
  if (HOUSE.has(pid) || pid === 'travel') {
    const y = yearOverlay(sy.year).afflictions
    const m = monthOverlay(sy.year, sy.month).afflictions
    const bad = new Map<Palace, string[]>()
    const add = (p: Palace, a: FsAffliction) => p !== 'C' && bad.set(p, [...(bad.get(p) ?? []), w.affliction[a]])
    add(y.five, 'y5')
    add(y.two, 'y2')
    add(y.sanSha.palace, 'ySanSha')
    add(y.breaker.palace, 'yBreak')
    add(m.five, 'm5')
    add(m.two, 'm2')
    add(m.breaker.palace, 'mBreak')
    const list = [...bad].map(([p, what]) => w.afflicted(p, what))
    t.warnings.push(pid === 'travel' ? w.travelAvoid(list) : w.houseAvoid(list))
    const kua = ctx.person?.kua
    if (kua && pid !== 'renovation') {
      const clear = (['shengQi', 'tianYi', 'yanNian', 'fuWei'] as const).filter((k) => !bad.has(kua.dirs[k]))
      if (clear.length) t.good(1, w.kuaClear(kua.kua, clear.map((k) => ({ p: kua.dirs[k], m: k }))))
      else t.bad(1, w.kuaNone(kua.kua))
    }
  }
  return t.done('flyingstars', [5, 3, -1.5], {
    slots: hourSlots(ctx, d.branch, words),
    slotsNote: w.slotsNote,
  })
}

// ---------- Hour stars (時家紫白) ----------

/** Solstice dates (China time, as almanacs count them) as yyyymmdd numbers. */
const solCache = new Map<number, { june: number; dec: number }>()
function solstices(year: number) {
  let s = solCache.get(year)
  if (!s) {
    const ymd = (d: Date) => {
      const t = dateAtOffset(d.getTime(), 8)
      return t.getUTCFullYear() * 10000 + (t.getUTCMonth() + 1) * 100 + t.getUTCDate()
    }
    const x = A.Seasons(year)
    s = { june: ymd(x.jun_solstice.date), dec: ymd(x.dec_solstice.date) }
    solCache.set(year, s)
  }
  return s
}

/**
 * The hour star of a double hour. From the winter solstice day the 子 hour starts at 1, 4 or 7
 * (on 子午卯酉, 辰戌丑未 and 寅申巳亥 days) and rises hour by hour; from the summer solstice day it
 * starts at 9, 6 or 3 and falls.
 */
export function hourStar(d: YMD, dayBranch: string, hourIndex: number): Star {
  const n = d.year * 10000 + d.month * 100 + d.day
  const s = solstices(d.year)
  const rising = n >= s.dec || n < s.june
  const g = BRANCHES.indexOf(dayBranch) % 3
  const v = rising ? [1, 4, 7][g] - 1 + hourIndex : [9, 6, 3][g] - 1 - hourIndex
  return ((((v % 9) + 9) % 9) + 1) as Star
}

function rateStar(star: Star, pid: string): { rating: SlotRating; why: FsStarWhy } {
  switch (star) {
    case 9:
      return { rating: 'good', why: 'ruling' }
    case 1:
    case 6:
    case 8:
      return { rating: 'good', why: 'white' }
    case 4:
      return ['study', 'wedding', 'engagement', 'interview'].includes(pid) ? { rating: 'good', why: 'scholarGood' } : { rating: 'fair', why: 'scholar' }
    case 3:
      return { rating: ['contract', 'lawsuit', 'interview'].includes(pid) ? 'poor' : 'fair', why: 'quarrel' }
    case 7:
      return { rating: ['money', 'business', 'contract', 'launch'].includes(pid) ? 'poor' : 'fair', why: 'robbery' }
    case 2:
      return { rating: pid === 'medical' ? 'poor' : 'fair', why: 'sickness' }
    default:
      return { rating: 'poor', why: 'five' }
  }
}

const DOWN: Record<SlotRating, SlotRating> = { good: 'fair', fair: 'poor', poor: 'poor' }

function hourSlots(ctx: DayCtx, dayBranch: string, words: GoodDaysWords): TimeSlot[] {
  const w = words.flyingstars
  const pid = ruleId(ctx.purpose)
  const nd = new Date(Date.UTC(ctx.date.year, ctx.date.month - 1, ctx.date.day + 1))
  const next: YMD = { year: nd.getUTCFullYear(), month: nd.getUTCMonth() + 1, day: nd.getUTCDate() }
  const nextBranch = BRANCHES[(BRANCHES.indexOf(dayBranch) + 1) % 12]
  const mine = ctx.person?.solarYearBranch
  return doubleHours(0).map((p) => {
    // 23:00–24:00 is the next day's 子 hour (子初換日).
    const late = p.part === 1
    const i = BRANCHES.indexOf(p.branch)
    const db = late ? nextBranch : dayBranch
    const star = hourStar(late ? next : ctx.date, db, i)
    const r = rateStar(star, pid)
    let rating = r.rating
    const notes = [w.hourStar(star, r.why)]
    if (BRANCHES[(BRANCHES.indexOf(db) + 6) % 12] === p.branch) {
      rating = 'poor'
      notes.push(w.hourBreaker(db))
    }
    if (mine && BRANCHES[(BRANCHES.indexOf(mine) + 6) % 12] === p.branch) {
      rating = DOWN[rating]
      notes.push(w.hourClashBirth(mine))
    }
    const label = w.hourLabel({ branch: p.branch as Branch, star, late })
    return { from: p.from, to: p.to, rating, label, note: words.semi(notes), use: BRANCHES[(BRANCHES.indexOf(db) + 6) % 12] === p.branch ? CLASH_USE : STAR_USE[star] }
  })
}
