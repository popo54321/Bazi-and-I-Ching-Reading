// Korean 택일: 손 없는 날 for moving, the 12직 (建除十二神) good-for and avoid lists, the day's clash
// (충) with the person's day and year branches, 윤달 (leap month) customs, 삼재 years and holidays.
import { CLASH_USE, godUse } from './hourUse'
import { SIX_CLASH, pairKey } from '../interactions'
import { koreanMonth, type KoreanDay } from '../../systems/saju/almanac'
import { samjaeOf } from '../../systems/saju/saju'
import { solarYearMonth } from '../../systems/ninestar/ninestar'
import { BRANCHES, STEMS, type Branch, type Stem } from '../../shared/ganzhi'
import { zoneOffsetMinutes } from '../../chart/engine/time'
import { doubleHours } from './chinese'
import { Tally, type ArtDay, type DayCtx, type Place, type SlotRating, type TimeSlot, type YMD } from './types'
import { ruleId } from '../purposes'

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

/** 12직 by hanja: purposes each officer favours (+) and those it rules out (−), from the officer's good-for and avoid lists. A narrower purpose is matched by its own id first, then by its base. */
const OFFICER_FIT: Record<string, { good: string[]; avoid: string[] }> = {
  建: { good: ['travel', 'job', 'interview', 'any'], avoid: ['renovation', 'funeral'] },
  除: { good: ['medical', 'prayer', 'haircut', 'cleaning', 'pests', 'cleansing', 'endmourning'], avoid: ['wedding', 'engagement', 'money'] },
  滿: { good: ['prayer', 'money'], avoid: ['job', 'lawsuit', 'funeral'] },
  平: { good: ['renovation'], avoid: ['planting', 'business', 'launch'] },
  定: { good: ['contract', 'engagement', 'wedding', 'pets', 'property'], avoid: ['lawsuit', 'travel'] },
  執: { good: ['renovation', 'planting', 'contract'], avoid: ['move', 'business', 'launch', 'money'] },
  破: { good: [], avoid: [] },
  危: { good: ['prayer'], avoid: ['travel', 'launch', 'business'] },
  成: { good: ['wedding', 'engagement', 'move', 'business', 'launch', 'study', 'contract', 'job', 'any', 'property', 'bed', 'pets'], avoid: ['lawsuit'] },
  收: { good: ['money', 'property', 'contract', 'collect', 'stock'], avoid: ['funeral', 'medical'] },
  開: { good: ['business', 'launch', 'wedding', 'study', 'job', 'move', 'renovation', 'travel', 'any'], avoid: ['funeral'] },
  閉: { good: ['funeral', 'money'], avoid: ['business', 'launch', 'travel', 'medical', 'move', 'wedding'] },
}
/** 손 (the wandering spirit) by lunar day: 1–2 east, 3–4 south, 5–6 west, 7–8 north, 9–10 none. */
const SON_DIR = ['none', 'east', 'east', 'south', 'south', 'west', 'west', 'north', 'north', 'none']
const OFFICE_CLOSED = new Set(['contract', 'property', 'business', 'job', 'lawsuit', 'interview', 'medical'])

const clash = (a: Branch, b: Branch) => SIX_CLASH.has(pairKey(a, b))

export function koreanDay(ctx: DayCtx): ArtDay {
  const pid = ruleId(ctx.purpose)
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
    if (ctx.purpose.id === 'demolition') t.good(2, `${label}: the breaking day, avoided for almost everything but good for demolition.`)
    else if (pid === 'funeral') t.bad(1, `${label}: good only for demolition.`)
    else t.block(`${label}: the month's breaking day, avoided for almost everything.`)
  } else if (fit.avoid.includes(ctx.purpose.id) || fit.avoid.includes(pid)) t.bad(3, `${label}: avoid ${o.avoid}.`)
  else if (fit.good.includes(ctx.purpose.id) || fit.good.includes(pid)) t.good(o.tone === 'good' ? 3 : 2, `${label}: good for ${o.goodFor}.`)
  else if (o.tone === 'good') t.good(1, `${label} is a good officer (good for ${o.goodFor}).`)
  else if (o.tone === 'bad') t.bad(1, `${label} is a closing officer (avoid ${o.avoid}).`)

  // 충 with the person.
  const p = ctx.person
  if (p) {
    if (clash(d.ilJin.branch, p.sajuDayBranch)) {
      if (pid === 'funeral' || pid === 'prayer') t.bad(1, `The day ${d.ilJin.stem}${d.ilJin.branch} clashes (충) with your day branch ${p.sajuDayBranch}.`)
      else t.block(`The day ${d.ilJin.stem}${d.ilJin.branch} clashes (충) with your day branch ${p.sajuDayBranch}: avoid big personal decisions, signing or moving.`)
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
  const shift = lmtShift(ctx.date, ctx.place)
  return t.done('saju', [5, 3, -1.5], {
    slots: koreanSlots(ctx, d.ilJin.stem, d.ilJin.branch, shift),
    slotsNote: `The day's twelve 시 (double hours) by local solar time, so each starts ${Math.abs(shift)} minutes ${shift >= 0 ? 'after' : 'before'} the odd clock hour here (Korean almanacs shift them 30 minutes for Seoul), rated by 황도시 and 흑도시, the 귀인시 of the day stem and clashes${p ? ' with the day and your chart' : ' with the day'}.`,
  })
}

// ---------- The twelve 시 ----------

/** 시 names: 자시 子時 … 해시 亥時. */
const SI_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해']
const ANIMAL = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig']

/** The twelve hour gods (十二神) from 청룡, the 황도 six marked. 청룡 sits at 申 on 子午 days and moves two branches per day branch. */
const HOUR_GODS: { ko: string; hanja: string; en: string; yellow: boolean }[] = [
  { ko: '청룡', hanja: '靑龍', en: 'Green Dragon', yellow: true },
  { ko: '명당', hanja: '明堂', en: 'Bright Hall', yellow: true },
  { ko: '천형', hanja: '天刑', en: 'Heavenly Punishment', yellow: false },
  { ko: '주작', hanja: '朱雀', en: 'Red Bird', yellow: false },
  { ko: '금궤', hanja: '金匱', en: 'Golden Coffer', yellow: true },
  { ko: '천덕', hanja: '天德', en: 'Heavenly Virtue', yellow: true },
  { ko: '백호', hanja: '白虎', en: 'White Tiger', yellow: false },
  { ko: '옥당', hanja: '玉堂', en: 'Jade Hall', yellow: true },
  { ko: '천뢰', hanja: '天牢', en: 'Heavenly Prison', yellow: false },
  { ko: '현무', hanja: '玄武', en: 'Black Tortoise', yellow: false },
  { ko: '사명', hanja: '司命', en: 'Life Keeper', yellow: true },
  { ko: '구진', hanja: '勾陳', en: 'Hooked Array', yellow: false },
]
export function hourGod(dayBranch: Branch, hourBranch: Branch) {
  const start = (8 + 2 * (BRANCHES.indexOf(dayBranch) % 6)) % 12
  return HOUR_GODS[(BRANCHES.indexOf(hourBranch) - start + 12) % 12]
}

/** 천을귀인 (天乙貴人) by day stem: 甲戊庚 丑未, 乙己 子申, 丙丁 亥酉, 壬癸 卯巳, 辛 寅午. */
const GWIIN: Record<Stem, Branch[]> = {
  甲: ['丑', '未'], 戊: ['丑', '未'], 庚: ['丑', '未'], 乙: ['子', '申'], 己: ['子', '申'],
  丙: ['亥', '酉'], 丁: ['亥', '酉'], 壬: ['卯', '巳'], 癸: ['卯', '巳'], 辛: ['寅', '午'],
}

/**
 * Minutes the 시 boundaries sit after the clock's odd hours at this place: the zone's meridian
 * against the local one, to the nearest 5 minutes (Seoul: 32 → 30, as Korean almanacs give it).
 */
export function lmtShift(d: YMD, place: Place): number {
  const noon = Date.UTC(d.year, d.month - 1, d.day, 12)
  const zone = zoneOffsetMinutes(place.timeZone, noon - 7 * 3_600_000)
  return Math.round((zone - place.longitude * 4) / 5) * 5
}

function koreanSlots(ctx: DayCtx, stem: Stem, branch: Branch, shift: number): TimeSlot[] {
  const pid = ruleId(ctx.purpose)
  const p = ctx.person
  const dayStem = STEMS.indexOf(stem)
  return doubleHours(shift).map((h): TimeSlot => {
    const i = BRANCHES.indexOf(h.branch)
    // 시 stems by 시두법 (甲己 days begin 甲子): a piece past midnight is the next day's 자시.
    const hs = STEMS[((dayStem % 5) * 2 + i + (h.part === 1 ? 2 : 0)) % 10]
    const god = hourGod(branch, h.branch)
    const notes = [`${god.yellow ? '황도시' : '흑도시'} ${god.ko} ${god.hanja} (${god.en})`]
    let score = god.yellow ? 2 : -1
    let poor = false
    if (GWIIN[stem].includes(h.branch)) {
      score += 1
      notes.push('귀인시 (nobleman hour of the day stem)')
    }
    if (clash(h.branch, branch)) {
      score -= 2
      notes.push(`clashes the day ${branch} (일파)`)
    }
    if (p) {
      if (clash(h.branch, p.sajuDayBranch)) {
        notes.push(`clashes (충) your day branch ${p.sajuDayBranch}`)
        if (pid === 'funeral' || pid === 'prayer') score -= 1
        else poor = true
      }
      if (clash(h.branch, p.yearBranch)) {
        score -= 1
        notes.push(`clashes (충) your year branch ${p.yearBranch}`)
      }
    }
    const rating: SlotRating = poor || score < 0 ? 'poor' : score >= 2 ? 'good' : 'fair'
    const name = `${SI_KO[i]}시 ${hs}${h.branch}時 (${ANIMAL[i]} hour)`
    const label = h.branch === '子' ? (h.part === 1 ? `야자시 夜子時, late ${name}` : `조자시 朝子時, early ${name}`) : name
    return { from: h.from, to: h.to, rating, label, note: notes.join('; '), use: clash(h.branch, branch) ? CLASH_USE : godUse(god.hanja) }
  })
}
