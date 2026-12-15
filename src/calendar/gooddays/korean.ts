// Korean 택일: 손 없는 날 for moving, the 12직 (建除十二神) good-for and avoid lists, the day's clash
// (충) with the person's day and year branches, 윤달 (leap month) customs, 삼재 years and holidays.
import { SIX_CLASH, pairKey } from '../interactions'
import type { Branch } from '../../shared/ganzhi'
import { koreanMonth, type KoreanDay } from '../../systems/saju/almanac'
import { samjaeOf } from '../../systems/saju/saju'
import { solarYearMonth } from '../../systems/ninestar/ninestar'
import { Tally, type ArtDay, type DayCtx } from './types'

const cache = new Map<string, KoreanDay[]>()
export function koreanDayOf(y: number, m: number, d: number): KoreanDay {
  const k = `${y}-${m}`
  let days = cache.get(k)
  if (!days) {
    days = koreanMonth(y, m)
    cache.set(k, days)
  }
  return days[d - 1]
}

/** 12직 by hanja: purposes each officer favours (+) and those it rules out (−), from the officer's good-for and avoid lists. */
const OFFICER_FIT: Record<string, { good: string[]; avoid: string[] }> = {
  建: { good: ['travel', 'job', 'interview', 'any'], avoid: ['renovation', 'funeral'] },
  除: { good: ['medical', 'prayer', 'haircut'], avoid: ['wedding', 'engagement', 'money'] },
  滿: { good: ['prayer', 'money'], avoid: ['job', 'lawsuit', 'funeral'] },
  平: { good: ['renovation'], avoid: ['planting', 'business', 'launch'] },
  定: { good: ['contract', 'engagement', 'wedding', 'pets', 'property'], avoid: ['lawsuit', 'travel'] },
  執: { good: ['renovation', 'planting', 'contract'], avoid: ['move', 'business', 'launch', 'money'] },
  破: { good: [], avoid: [] },
  危: { good: ['prayer'], avoid: ['travel', 'launch', 'business'] },
  成: { good: ['wedding', 'engagement', 'move', 'business', 'launch', 'study', 'contract', 'job', 'any', 'property', 'bed', 'pets'], avoid: ['lawsuit'] },
  收: { good: ['money', 'property', 'contract'], avoid: ['funeral', 'medical'] },
  開: { good: ['business', 'launch', 'wedding', 'study', 'job', 'move', 'renovation', 'travel', 'any'], avoid: ['funeral'] },
  閉: { good: ['funeral', 'money'], avoid: ['business', 'launch', 'travel', 'medical', 'move', 'wedding'] },
}
/** 손 (the wandering spirit) by lunar day: 1–2 east, 3–4 south, 5–6 west, 7–8 north, 9–10 none. */
const SON_DIR = ['none', 'east', 'east', 'south', 'south', 'west', 'west', 'north', 'north', 'none']
const OFFICE_CLOSED = new Set(['contract', 'property', 'business', 'job', 'lawsuit', 'interview', 'medical'])

const clash = (a: Branch, b: Branch) => SIX_CLASH.has(pairKey(a, b))

export function koreanDay(ctx: DayCtx): ArtDay {
  const pid = ctx.purpose.id
  const t = new Tally()
  const d = koreanDayOf(ctx.date.year, ctx.date.month, ctx.date.day)
  const o = d.officer
  const label = `12직 ${o.ko} ${o.hanja} (${o.en})`

  // 손 없는 날: the main rule for moving and repairs.
  const son = SON_DIR[d.lunar.day % 10]
  if (d.sonEomneun) {
    if (pid === 'move') t.good(4, `손 없는 날 (lunar day ${d.lunar.day}): the wandering spirit 손 is away, the day Koreans choose for moving (expect moving firms to be busy and dearer).`)
    else if (pid === 'renovation' || pid === 'bed' || pid === 'property') t.good(2, `손 없는 날 (lunar day ${d.lunar.day}): no 손 about, good for work on the house.`)
    else if (pid === 'business' || pid === 'wedding') t.good(1, `손 없는 날 (lunar day ${d.lunar.day}).`)
  } else if (pid === 'move' || pid === 'renovation') {
    t.bad(1, `Not a 손 없는 날: on lunar day ${d.lunar.day} the spirit 손 is in the ${son}, so do not move or work towards the ${son}.`)
  }

  // 12직.
  const fit = OFFICER_FIT[o.hanja]
  if (o.hanja === '破') {
    if (pid === 'funeral') t.bad(1, `${label}: good only for demolition.`)
    else t.block(`${label}: the month's breaking day, avoided for almost everything.`)
  } else if (fit.avoid.includes(pid)) t.bad(3, `${label}: avoid ${o.avoid}.`)
  else if (fit.good.includes(pid)) t.good(o.tone === 'good' ? 3 : 2, `${label}: good for ${o.goodFor}.`)
  else if (o.tone === 'good') t.good(1, `${label} is a good officer (good for ${o.goodFor}).`)
  else if (o.tone === 'bad') t.bad(1, `${label} is a closing officer (avoid ${o.avoid}).`)

  // 충 with the person.
  const p = ctx.person
  if (p) {
    if (clash(d.ilJin.branch, p.dayBranch)) {
      if (pid === 'funeral' || pid === 'prayer') t.bad(1, `The day ${d.ilJin.stem}${d.ilJin.branch} clashes (충) with your day branch ${p.dayBranch}.`)
      else t.block(`The day ${d.ilJin.stem}${d.ilJin.branch} clashes (충) with your day branch ${p.dayBranch}: avoid big personal decisions, signing or moving.`)
    }
    if (clash(d.ilJin.branch, p.yearBranch)) t.bad(2, `The day branch ${d.ilJin.branch} clashes (충) with your year branch ${p.yearBranch} (your animal).`)
    const sy = solarYearMonth(Date.UTC(ctx.date.year, ctx.date.month - 1, ctx.date.day, 3))
    const sam = samjaeOf(p.yearBranch, sy.yearBranch as Branch)
    if (sam && pid !== 'prayer' && pid !== 'funeral') t.bad(0.5, `${sam}: you are in your 삼재 (three hard years); keep big starts modest and well prepared.`)
  }

  // 윤달: the "spare" month when spirits do not watch.
  if (d.lunar.leap) {
    if (pid === 'move' || pid === 'renovation' || pid === 'funeral') t.good(2, '윤달 (leap month): custom holds it free of spirits’ watch, good for moving, repairs, graves and preparing burial clothes.')
    if (pid === 'wedding' || pid === 'engagement') t.bad(2, '윤달 (leap month): custom avoids weddings in a leap month.')
  }

  // Holidays.
  for (const h of d.holidays) {
    if (h.publicHoliday && OFFICE_CLOSED.has(pid)) t.bad(1, `${h.ko} ${h.en}: a public holiday in Korea, offices are closed.`)
    else if (h.traditional && (pid === 'wedding' || pid === 'move') && (h.ko === '설날' || h.ko === '추석')) t.bad(1, `${h.ko} ${h.en}: a family holiday, not used for weddings or moves.`)
    else if (h.traditional && pid === 'prayer') t.good(1, `${h.ko} ${h.en}: a traditional day for rites.`)
  }
  return t.done('saju', [5, 3, -1.5])
}
