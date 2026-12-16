// Thai ฤกษ์ (day choosing): the year's กาลโยค weekdays, the lunar-day (ดิถี) rules of the
// standard textbook, the person's ทักษา weekday roles (วันกาลกิณี above all), วันพระ customs,
// the Moon's ฤกษ์ group, and the best ยามอัฐกาล watch.
import { KALAKINI_USE, THAI_WATCH_USE } from './hourUse'
import { DAY_PLANET_EN, DAY_PLANET_TH, S, type DayPlanet } from '../../systems/thai/thai'
import { dayPlanetOf, taksaFeel, yamAttakan, THAI_CLOCK_SHIFT } from '../../systems/thai/thaiDays'
import { REUK_TEXT, TAKSA_TEXT } from '../../systems/thai/texts'
import { Tally, hm, type ArtDay, type DayCtx, type SlotRating, type TimeSlot } from './types'
import { forPurpose, ruleId } from '../purposes'

type Place = S.TaksaPlace
type Reuk = S.ReukGroup

/** For each purpose: the ทักษา places that serve it and the ฤกษ์ group that suits it. */
const FIT: Record<string, { places: Place[]; reuk: Reuk[]; auspicious?: boolean }> = {
  any: { places: ['ศรี', 'เดช', 'มนตรี'], reuk: ['mahatthano', 'racha', 'thewi'] },
  wedding: { places: ['ศรี', 'บริวาร', 'มนตรี'], reuk: ['thewi', 'mahatthano'] },
  engagement: { places: ['ศรี', 'บริวาร', 'มนตรี'], reuk: ['thewi', 'mahatthano'] },
  business: { places: ['ศรี', 'เดช', 'อุตสาหะ'], reuk: ['mahatthano', 'racha'] },
  contract: { places: ['ศรี', 'มนตรี', 'เดช'], reuk: ['mahatthano', 'racha'] },
  money: { places: ['ศรี', 'มูละ'], reuk: ['mahatthano'] },
  move: { places: ['มูละ', 'ศรี', 'บริวาร'], reuk: ['phumipalo', 'mahatthano'] },
  property: { places: ['มูละ', 'ศรี'], reuk: ['phumipalo', 'mahatthano'] },
  renovation: { places: ['มูละ', 'อุตสาหะ'], reuk: ['phumipalo'] },
  travel: { places: ['ศรี', 'อายุ', 'มนตรี'], reuk: ['thesatri'] },
  job: { places: ['เดช', 'มนตรี', 'อุตสาหะ'], reuk: ['racha'] },
  interview: { places: ['มนตรี', 'เดช', 'ศรี'], reuk: ['racha', 'thewi'] },
  launch: { places: ['ศรี', 'เดช'], reuk: ['mahatthano', 'thesatri'] },
  study: { places: ['มนตรี', 'อุตสาหะ'], reuk: ['samano', 'racha'] },
  medical: { places: ['อายุ', 'มนตรี'], reuk: ['samano', 'phumipalo'] },
  bed: { places: ['บริวาร', 'มูละ'], reuk: ['phumipalo', 'thewi'] },
  haircut: { places: ['ศรี', 'อายุ'], reuk: ['thewi'] },
  prayer: { places: ['มนตรี', 'อายุ'], reuk: ['samano'] },
  planting: { places: ['มูละ', 'ศรี'], reuk: ['phumipalo'] },
  pets: { places: ['บริวาร', 'ศรี'], reuk: ['phumipalo'] },
  lawsuit: { places: ['เดช', 'มนตรี'], reuk: ['racha'] },
  funeral: { places: ['มนตรี', 'อายุ'], reuk: ['samano'], auspicious: false },
}
const BAD_REUK: Reuk[] = ['thalittho', 'choro', 'phetchakhat']
/** ดิถีอัคนิโรธ undertakings and the purposes they touch. Only the purposes named here are warned: the list is about particular undertakings, so a flight is not warned off by "travel by water". */
const AKKHANIROTH: Record<string, { en: string; purposes: string[] }> = {
  ซื้อสัตว์เลี้ยงใหญ่: { en: 'buying large animals', purposes: ['pets', 'livestock'] },
  เข้าป่า: { en: 'going into the forest', purposes: ['travel', 'hiking'] },
  เดินทางทางน้ำ: { en: 'travel by water', purposes: ['travel', 'boat'] },
  ขึ้นเขา: { en: 'climbing mountains', purposes: ['travel', 'hiking'] },
  แบ่งเขตที่ดิน: { en: 'dividing land', purposes: ['property', 'sellproperty'] },
  'ปลูกบ้าน ขึ้นบ้านใหม่': { en: 'building a house or moving into a new one', purposes: ['move', 'renovation', 'property', 'housewarming', 'moveoffice', 'groundbreaking', 'firstpillar', 'beam'] },
  พิธีใหญ่: { en: 'a big ceremony', purposes: ['wedding', 'business', 'launch', 'banquet', 'ordination', 'comingofage'] },
  'ออกรถ ซื้อพาหนะ': { en: 'buying a car or vehicle', purposes: ['car'] },
  ขุดหลุมลงเสา: { en: 'digging holes and setting posts', purposes: ['renovation', 'groundbreaking', 'firstpillar', 'well', 'spirithouse'] },
  เรือ: { en: 'boats', purposes: ['travel', 'boat'] },
  เพาะปลูก: { en: 'planting', purposes: ['planting'] },
  เรื่องคู่ครอง: { en: 'matters of marriage', purposes: ['wedding', 'engagement', 'proposal', 'marriagereg', 'bridalbed', 'soninlaw'] },
  บวช: { en: 'ordination', purposes: ['ordination'] },
  บวงสรวง: { en: 'offerings to spirits', purposes: ['prayer', 'spirithouse', 'vowthanks', 'groundbreaking'] },
}
const DAY_NAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** The ฤกษ์ group in force at a minute of Thai time (UTC+7). */
function reukAt(spans: S.NakshatraSpan[], thaiMinute: number): Reuk | undefined {
  const m = thaiMinute - THAI_CLOCK_SHIFT
  return (spans.find((s) => m >= s.from && m < s.to) ?? spans[spans.length - 1])?.reuk
}
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))

export function thaiDay(ctx: DayCtx): ArtDay {
  const d = ctx.date
  const fit = forPurpose(FIT, ctx.purpose)
  const auspicious = fit.auspicious !== false
  const t = new Tally()
  const rules = S.thaiDayRules(d)
  const lunar = S.toThaiLunar(d)
  const planet = dayPlanetOf(d)
  const wd = ctx.weekday
  const pid = ruleId(ctx.purpose)

  // กาลโยค: the year's weekdays of victory, lordship, misfortune and ruin.
  for (const k of rules.kala) {
    if (k === 'thongchai') t.good(3, `วันธงชัย Victory day: this Thai year's best weekday for starting things.`)
    if (k === 'athibodi') t.good(['job', 'interview', 'lawsuit'].includes(pid) ? 3 : 2, `วันอธิบดี Lordship day: good for taking office and dealing with people above you.`)
    if (k === 'ubat') {
      if (auspicious) t.block(`วันอุบาทว์ Misfortune day of this Thai year: the textbook says avoid auspicious undertakings.`)
      else t.bad(1, `วันอุบาทว์ Misfortune day of this Thai year.`)
    }
    if (k === 'lokawinat') {
      if (auspicious) t.block(`วันโลกาวินาศ Ruin day: this Thai year's worst weekday for new beginnings.`)
      else t.bad(1, `วันโลกาวินาศ Ruin day of this Thai year.`)
    }
  }
  // Lunar-day (ดิถี) rules of the standard textbook.
  if (rules.good.length) t.good(rules.good.length, `Lucky lunar day: ${rules.good.map((g) => S.GOOD_DITHI[g].th).join(', ')}.`)
  if (rules.bans.length) {
    if (auspicious) t.block(`The textbook bans auspicious ceremonies today: ${rules.bans.map((b) => b.th).join(', ')}.`)
    else t.bad(1, `Textbook ban day: ${rules.bans.map((b) => b.th).join(', ')}.`)
  }
  if (rules.bad.length) t.bad(Math.min(rules.bad.length, 2) * 0.5, `Unlucky lunar-day names: ${rules.bad.join(', ')}.`)
  // ดิถีอัคนิโรธ: one undertaking to avoid on each ค่ำ.
  const akk = AKKHANIROTH[rules.akkhaniroth]
  if (akk && akk.purposes.includes(ctx.purpose.id)) t.bad(2, `ดิถีอัคนิโรธ: today the textbook says avoid ${rules.akkhaniroth} (${akk.en}).`)

  // The person's ทักษา: the weekday's role for them.
  if (ctx.person?.thaiPlanet) {
    const { place, feel } = taksaFeel(ctx.person.thaiPlanet, planet)
    if (place === 'กาลกิณี') {
      if (auspicious) t.block(`${DAY_NAME[wd]} is your วันกาลกิณี (Misfortune weekday in ทักษา): avoid it for anything important.`)
      else t.bad(2, `${DAY_NAME[wd]} is your วันกาลกิณี (Misfortune weekday).`)
    } else if (fit.places.includes(place)) t.good(fit.places[0] === place ? 3 : 2, `${DAY_NAME[wd]} is your ${place} day (${TAKSA_TEXT[place].en}: ${TAKSA_TEXT[place].text}), which serves this purpose.`)
    else if (feel === 'good') t.good(1, `${DAY_NAME[wd]} is your ${place} day (${TAKSA_TEXT[place].en}).`)
  }

  // Customs. Sources: Silpa Wattanatham (silpa-mag.com/?p=82913) on "ห้ามแต่งงานวันพุธ, ห้ามเผาศพวันศุกร์,
  // ห้ามขึ้นบ้านใหม่วันเสาร์, ห้ามตัดผมวันพุธ, สมรส 7, เผาผี 15".
  if (lunar.holyDay) {
    if (pid === 'prayer') t.good(3, 'วันพระ, a Buddhist holy day: the best day for merit, prayer and temple visits.')
    else if (['wedding', 'engagement', 'move', 'haircut', 'funeral'].includes(pid)) t.bad(2, 'วันพระ: custom avoids this on a holy day, when monks keep their own observances.')
  }
  if ((pid === 'wedding' || pid === 'engagement') && wd === 3) t.bad(3, 'Custom says do not marry on a Wednesday (ห้ามแต่งงานวันพุธ): Mercury is unsteady and a marriage should last.')
  if (pid === 'wedding' && lunar.day === 7) t.bad(wd === 5 ? 3 : 1, `สมรส 7: weddings are avoided on the 7th of the waxing or waning moon${wd === 5 ? ', above all on a Friday' : ''}.`)
  if ((pid === 'wedding' || pid === 'engagement') && rules.riangmon) t.good(2, 'ดิถีเรียงหมอน: a traditional wedding day.')
  if (pid === 'move' && wd === 6) t.bad(3, 'Custom says do not move into a new house on a Saturday (ห้ามขึ้นบ้านใหม่วันเสาร์).')
  if (pid === 'haircut' && wd === 3) t.block('Custom says no haircut on a Wednesday (ห้ามตัดผมวันพุธ).')
  if (pid === 'funeral' && wd === 5) t.block('Custom says no cremation on a Friday (ห้ามเผาศพวันศุกร์).')
  if (pid === 'funeral' && lunar.day === 15) t.bad(2, 'เผาผี 15: cremation is avoided on the 15th of the moon.')

  // The Moon's ฤกษ์ through the day; judge the group in force at 09:00 Thai time.
  const spans = S.moonNakshatras(d)
  const r = reukAt(spans, 9 * 60)
  if (r) {
    const label = `${S.REUK_TH[r]} (${REUK_TEXT[r]})`
    if (fit.reuk.includes(r)) t.good(2, `In the morning the Moon gives ${label}, which suits this purpose.`)
    else if (BAD_REUK.includes(r)) t.bad(1, `In the morning the Moon gives ${label}, one of the three harsh ฤกษ์.`)
    else t.good(0.5, `In the morning the Moon gives ${label}.`)
  }

  // Best watch (ยามอัฐกาล): a planet good for the person, inside a good ฤกษ์.
  let best: string | undefined
  let bestScore = 1
  for (const y of yamAttakan(d)) {
    const from = toMin(y.from)
    const to = from + 90
    if (y.night && from < 18 * 60) continue // night watches 5–8 fall after midnight, on the next civil day
    if (ctx.daytimeOnly && (from < 7 * 60 || to > 21 * 60)) continue
    const w = watchScore(ctx, fit, y.planet as DayPlanet, reukAt(spans, from + 45))
    if (w.kalakini) continue
    if (w.s > bestScore) {
      bestScore = w.s
      best = `${y.from}–${hm(to)} (${y.night ? 'night' : 'day'} watch ${y.index}, ruled by ${DAY_PLANET_TH[y.planet as DayPlanet]} ${DAY_PLANET_EN[y.planet as DayPlanet]}${w.why.length ? `: ${w.why.join(', ')}` : ''})`
    }
  }
  return t.done('thai', [6, 3, -1.5], { best, slots: watchSlots(ctx, fit, spans), slotsNote: SLOTS_NOTE })
}

const SLOTS_NOTE =
  'The ยามอัฐกาล watches, eight by day from 06:00 and eight by night from 18:00, each 1.5 hours and ruled by a planet, rated by your ทักษา and the Moon\'s ฤกษ์; before 06:00 the watches are the previous Thai day\'s night.'

/** One watch's score, as the best-watch search counts it. */
function watchScore(ctx: DayCtx, fit: { places: Place[]; reuk: Reuk[] }, planet: DayPlanet, rr: Reuk | undefined) {
  let s = 0
  const why: string[] = []
  let kalakini = false
  if (ctx.person?.thaiPlanet) {
    const { place, feel } = taksaFeel(ctx.person.thaiPlanet, planet)
    if (place === 'กาลกิณี') kalakini = true
    else if (fit.places.includes(place)) {
      s += 2
      why.push(`your ${place} planet`)
    } else if (feel === 'good') {
      s += 1
      why.push(`your ${place} planet`)
    }
  }
  let harsh = false
  if (rr && fit.reuk.includes(rr)) {
    s += 2
    why.push(S.REUK_TH[rr])
  } else if (rr && BAD_REUK.includes(rr)) {
    s -= 2
    harsh = true
  } else if (rr) s += 0.5
  return { s, why, kalakini, harsh }
}

/**
 * The civil day as ยามอัฐกาล watches: 00:00–06:00 is the last four night watches of the previous
 * Thai day (the Thai day runs from 06:00), then today's eight day watches and first four night watches.
 * Rated with the same score as the best watch: good from 1.5 (the best watch needs more than 1),
 * poor for the person's กาลกิณี planet or a net score of 0 or less (a harsh ฤกษ์ not outweighed).
 */
function watchSlots(ctx: DayCtx, fit: { places: Place[]; reuk: Reuk[] }, spans: S.NakshatraSpan[]): TimeSlot[] {
  const d = ctx.date
  const prev = new Date(Date.UTC(d.year, d.month - 1, d.day - 1))
  const prevDate = { year: prev.getUTCFullYear(), month: prev.getUTCMonth() + 1, day: prev.getUTCDate() }
  const prevName = DAY_NAME[prev.getUTCDay()]
  const watches = [...yamAttakan(prevDate).filter((y) => y.night && y.index >= 5).map((y) => ({ y, prev: true })), ...yamAttakan(d).filter((y) => !y.night || y.index <= 4).map((y) => ({ y, prev: false }))]
  return watches.map(({ y, prev }) => {
    const from = toMin(y.from)
    const to = from + 90
    const planet = y.planet as DayPlanet
    const rr = reukAt(spans, from + 45)
    const w = watchScore(ctx, fit, planet, rr)
    const rating: SlotRating = w.kalakini || w.s <= 0 ? 'poor' : w.s >= 1.5 ? 'good' : 'fair'
    const bits: string[] = []
    if (w.kalakini) bits.push('your กาลกิณี planet')
    bits.push(...w.why)
    if (w.harsh && rr) bits.push(`harsh ${S.REUK_TH[rr]}`)
    else if (rr && !fit.reuk.includes(rr)) bits.push(S.REUK_TH[rr])
    const label = `${y.night ? 'ยามกลางคืน' : 'ยามกลางวัน'} ${y.night ? 'Night' : 'Day'} watch ${y.index} (${DAY_PLANET_TH[planet]} ${DAY_PLANET_EN[planet]})${prev ? `, ${prevName}'s night` : ''}`
    return { from, to, rating, label, note: bits.join(', '), use: w.kalakini ? KALAKINI_USE : THAI_WATCH_USE[planet] }
  })
}
