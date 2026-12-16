// Thai ฤกษ์ (day choosing): the year's กาลโยค weekdays, the lunar-day (ดิถี) rules of the
// standard textbook, the person's ทักษา weekday roles (วันกาลกิณี above all), วันพระ customs,
// the Moon's ฤกษ์ group, and the best ยามอัฐกาล watch.
import { KALAKINI_USE, THAI_WATCH_USE } from '../../calendar/gooddays/hourUse.ts'
import { S, type DayPlanet } from './thai.ts'
import { dayPlanetOf, taksaFeel, yamAttakan, THAI_CLOCK_SHIFT } from './thaiDays.ts'
import { Tally, hm, type ArtDay, type DayCtx, type SlotRating, type TimeSlot } from '../../calendar/gooddays/types.ts'
import { forPurpose, ruleId } from '../../calendar/purposes.ts'
import { gdWords } from '../../calendar/gooddays/wordSet.ts'
import type { GoodDaysWords } from '../../calendar/gooddays/words.types.ts'
import { WAKING } from '../../core/time/index.ts'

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
  // Modern purposes with places of their own: fun with friends (ศรี, บริวาร) in เทวีฤกษ์, the day of
  // effort (อุตสาหะ) and might (เดช) for a challenge, and a first date read as an engagement is.
  gaming: { places: ['ศรี', 'บริวาร'], reuk: ['thewi'] },
  challenge: { places: ['อุตสาหะ', 'เดช'], reuk: ['racha'] },
  firstdate: { places: ['ศรี', 'บริวาร', 'มนตรี'], reuk: ['thewi', 'mahatthano'] },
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
  const words = gdWords(ctx.lang, ctx.plain)
  const w = words.thai
  const t = new Tally()
  const rules = S.thaiDayRules(d)
  const lunar = S.toThaiLunar(d)
  const planet = dayPlanetOf(d)
  const wd = ctx.weekday
  const pid = ruleId(ctx.purpose)

  // กาลโยค: the year's weekdays of victory, lordship, misfortune and ruin.
  for (const k of rules.kala) {
    if (k === 'thongchai') t.good(3, w.thongchai)
    if (k === 'athibodi') t.good(['job', 'interview', 'lawsuit'].includes(pid) ? 3 : 2, w.athibodi)
    if (k === 'ubat') {
      if (auspicious) t.block(w.ubatBlock)
      else t.bad(1, w.ubat)
    }
    if (k === 'lokawinat') {
      if (auspicious) t.block(w.lokaBlock)
      else t.bad(1, w.loka)
    }
  }
  // Lunar-day (ดิถี) rules of the standard textbook.
  if (rules.good.length) t.good(rules.good.length, w.goodDithi(rules.good.map((g) => S.GOOD_DITHI[g].th)))
  if (rules.bans.length) {
    if (auspicious) t.block(w.banBlock(rules.bans.map((b) => b.th)))
    else t.bad(1, w.ban(rules.bans.map((b) => b.th)))
  }
  if (rules.bad.length) t.bad(Math.min(rules.bad.length, 2) * 0.5, w.badDithi(rules.bad))
  // ดิถีอัคนิโรธ: one undertaking to avoid on each ค่ำ.
  const akk = AKKHANIROTH[rules.akkhaniroth]
  if (akk && akk.purposes.includes(ctx.purpose.id)) t.bad(2, w.akkhaniroth(rules.akkhaniroth, akk.en))

  // The person's ทักษา: the weekday's role for them.
  if (ctx.person?.thaiPlanet) {
    const { place, feel } = taksaFeel(ctx.person.thaiPlanet, planet)
    if (place === 'กาลกิณี') {
      if (auspicious) t.block(w.kalakiniBlock(wd))
      else t.bad(2, w.kalakini(wd))
    } else if (fit.places.includes(place)) t.good(fit.places[0] === place ? 3 : 2, w.placeServes(wd, place))
    else if (feel === 'good') t.good(1, w.placeGood(wd, place))
  }

  // Customs. Sources: Silpa Wattanatham (silpa-mag.com/?p=82913) on "ห้ามแต่งงานวันพุธ, ห้ามเผาศพวันศุกร์,
  // ห้ามขึ้นบ้านใหม่วันเสาร์, ห้ามตัดผมวันพุธ, สมรส 7, เผาผี 15".
  if (lunar.holyDay) {
    if (pid === 'prayer') t.good(3, w.holyPrayer)
    else if (['wedding', 'engagement', 'move', 'haircut', 'funeral'].includes(pid)) t.bad(2, w.holyAvoid)
  }
  if ((pid === 'wedding' || pid === 'engagement') && wd === 3) t.bad(3, w.noWedWednesday)
  if (pid === 'wedding' && lunar.day === 7) t.bad(wd === 5 ? 3 : 1, w.samrot7(wd === 5))
  if ((pid === 'wedding' || pid === 'engagement') && rules.riangmon) t.good(2, w.riangmon)
  if (pid === 'move' && wd === 6) t.bad(3, w.noMoveSaturday)
  if (pid === 'haircut' && wd === 3) t.block(w.noHaircutWednesday)
  if (pid === 'funeral' && wd === 5) t.block(w.noCremationFriday)
  if (pid === 'funeral' && lunar.day === 15) t.bad(2, w.phaophi15)

  // The Moon's ฤกษ์ through the day; judge the group in force at 09:00 Thai time.
  const spans = S.moonNakshatras(d)
  const r = reukAt(spans, 9 * 60)
  if (r) {
    if (fit.reuk.includes(r)) t.good(2, w.reukSuits(r))
    else if (BAD_REUK.includes(r)) t.bad(1, w.reukHarsh(r))
    else t.good(0.5, w.reukPlain(r))
  }

  // Best watch (ยามอัฐกาล): a planet good for the person, inside a good ฤกษ์.
  let best: string | undefined
  let bestScore = 1
  for (const y of yamAttakan(d)) {
    const from = toMin(y.from)
    const to = from + 90
    if (y.night && from < 18 * 60) continue // night watches 5–8 fall after midnight, on the next civil day
    if (ctx.daytimeOnly && (from < WAKING.from || to > WAKING.to)) continue
    const ws = watchScore(ctx, fit, y.planet as DayPlanet, reukAt(spans, from + 45), w)
    if (ws.kalakini) continue
    if (ws.s > bestScore) {
      bestScore = ws.s
      best = w.best({ from: y.from, to: hm(to), night: y.night, index: y.index, planet: y.planet as DayPlanet, why: ws.why })
    }
  }
  return t.done('thai', [6, 3, -1.5], { best, slots: watchSlots(ctx, fit, spans, words), slotsNote: w.slotsNote })
}

/** One watch's score, as the best-watch search counts it. */
function watchScore(ctx: DayCtx, fit: { places: Place[]; reuk: Reuk[] }, planet: DayPlanet, rr: Reuk | undefined, w: GoodDaysWords['thai']) {
  let s = 0
  const why: string[] = []
  let kalakini = false
  if (ctx.person?.thaiPlanet) {
    const { place, feel } = taksaFeel(ctx.person.thaiPlanet, planet)
    if (place === 'กาลกิณี') kalakini = true
    else if (fit.places.includes(place)) {
      s += 2
      why.push(w.yourPlanet(place))
    } else if (feel === 'good') {
      s += 1
      why.push(w.yourPlanet(place))
    }
  }
  let harsh = false
  if (rr && fit.reuk.includes(rr)) {
    s += 2
    why.push(w.reukName(rr))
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
function watchSlots(ctx: DayCtx, fit: { places: Place[]; reuk: Reuk[] }, spans: S.NakshatraSpan[], words: GoodDaysWords): TimeSlot[] {
  const tw = words.thai
  const d = ctx.date
  const prev = new Date(Date.UTC(d.year, d.month - 1, d.day - 1))
  const prevDate = { year: prev.getUTCFullYear(), month: prev.getUTCMonth() + 1, day: prev.getUTCDate() }
  const prevDay = prev.getUTCDay()
  const watches = [...yamAttakan(prevDate).filter((y) => y.night && y.index >= 5).map((y) => ({ y, prev: true })), ...yamAttakan(d).filter((y) => !y.night || y.index <= 4).map((y) => ({ y, prev: false }))]
  return watches.map(({ y, prev }) => {
    const from = toMin(y.from)
    const to = from + 90
    const planet = y.planet as DayPlanet
    const rr = reukAt(spans, from + 45)
    const w = watchScore(ctx, fit, planet, rr, tw)
    const rating: SlotRating = w.kalakini || w.s <= 0 ? 'poor' : w.s >= 1.5 ? 'good' : 'fair'
    const bits: string[] = []
    if (w.kalakini) bits.push(tw.kalakiniPlanet)
    bits.push(...w.why)
    if (w.harsh && rr) bits.push(tw.harsh(rr))
    else if (rr && !fit.reuk.includes(rr)) bits.push(tw.reukName(rr))
    const label = tw.watchLabel({ night: y.night, index: y.index, planet, prevWeekday: prev ? prevDay : null })
    return { from, to, rating, label, note: words.comma(bits), use: w.kalakini ? KALAKINI_USE : THAI_WATCH_USE[planet] }
  })
}
