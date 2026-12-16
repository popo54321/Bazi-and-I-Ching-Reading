// Japanese day choosing (日取り): 六曜 (大安 best, 仏滅 avoid, 友引 for weddings but never funerals),
// the special almanac days (天赦日, 一粒万倍日, 不成就日, 三隣亡, 寅の日, 巳の日), and Nine Star Ki
// for the person: the day star against their main star, and lucky directions for travel and moving.
import { ROKUYO_USE } from './hourUse'
import { PALACE_EN, STARS, dayDirections, dayInfo, monthPeriod, relation, solarYearMonth, yearPeriod, type Palace, type Rokuyo } from '../../systems/ninestar/ninestar'
import { Tally, type ArtDay, type DayCtx, type SlotRating, type TimeSlot } from './types'
import { ruleId } from '../purposes'

const STARTS = new Set(['any', 'wedding', 'engagement', 'business', 'contract', 'money', 'move', 'property', 'renovation', 'travel', 'job', 'launch', 'study', 'planting', 'pets'])
const CELEBRATION = new Set(['wedding', 'engagement'])
const MONEY = new Set(['business', 'money', 'launch', 'contract', 'property'])

const ROKUYO_EN: Record<Rokuyo, string> = { 大安: 'Great peace', 赤口: 'Red mouth', 先勝: 'Win first', 友引: 'Pull a friend', 先負: 'Lose first', 仏滅: 'Buddha’s death' }
/** The traditional good hours of each 六曜. */
const ROKUYO_TIME: Record<Rokuyo, string | undefined> = {
  大安: 'any time of day (大安 is good all day)',
  先勝: 'the morning, before noon (先勝: “the early one wins”)',
  友引: 'morning or evening; avoid 11:00–13:00 (友引)',
  先負: 'the afternoon, from 14:00 (先負: “haste loses”)',
  赤口: 'only 11:00–13:00 (赤口 is good at noon alone)',
  仏滅: undefined,
}

/**
 * The traditional good and bad times of each 六曜, as clock hours (hour from, hour to, rating, why).
 * National Diet Library, 日本の暦 (ndl.go.jp/koyomi/chapter3/s3.html): 先勝 午前は吉、午後は凶; 友引 朝夕は吉、正午は凶;
 * 先負 午前は凶、午後は吉; 仏滅 万事凶; 大安 万事大吉; 赤口 正午は吉、朝夕は凶. Noon is the 午の刻, 11:00–13:00.
 * Many almanacs narrow 先勝's bad afternoon to 14:00–18:00 and start 先負's good afternoon at 14:00, so 12:00–14:00
 * is fair on both; 友引's early afternoon (13:00–17:00), between noon and evening, is fair.
 */
const ROKUYO_HOURS: Record<Rokuyo, [number, number, SlotRating, string][]> = {
  大安: [[0, 24, 'good', '大安: good all day']],
  先勝: [
    [0, 12, 'good', '先勝: before noon is lucky'],
    [12, 14, 'fair', '先勝: afternoon, before the bad stretch'],
    [14, 18, 'poor', '先勝: the unlucky afternoon'],
    [18, 24, 'fair', '先勝: evening, after the bad stretch'],
  ],
  友引: [
    [0, 11, 'good', '友引: night and morning are lucky'],
    [11, 13, 'poor', '友引: noon is unlucky'],
    [13, 17, 'fair', '友引: between noon and evening'],
    [17, 24, 'good', '友引: evening and night are lucky'],
  ],
  先負: [
    [0, 12, 'poor', '先負: before noon is unlucky'],
    [12, 14, 'fair', '先負: early afternoon, turning lucky'],
    [14, 24, 'good', '先負: afternoon and evening are lucky'],
  ],
  仏滅: [[0, 24, 'poor', '仏滅: unlucky all day']],
  赤口: [
    [0, 11, 'poor', '赤口: unlucky outside noon'],
    [11, 13, 'good', '赤口: noon alone is lucky'],
    [13, 24, 'poor', '赤口: unlucky outside noon'],
  ],
}

/** The twelve 刻 (two-hour periods on the modern clock, 子 from 23:00). */
const KOKU = ['子 Rat', '丑 Ox', '寅 Tiger', '卯 Rabbit', '辰 Dragon', '巳 Snake', '午 Horse', '未 Goat', '申 Monkey', '酉 Rooster', '戌 Dog', '亥 Pig']

/** The day's 刻, split where the 六曜's good and bad times change, each rated for the purpose. */
export function rokuyoSlots(r: Rokuyo, pid: string): TimeSlot[] {
  const parts = ROKUYO_HOURS[r].map(([a, b, rating, note]): [number, number, SlotRating, string] => {
    if (r === '友引' && pid === 'funeral') return [a, b, 'poor', '友引: never a funeral, at any hour']
    if (r === '仏滅' && (pid === 'funeral' || pid === 'prayer')) return [a, b, 'fair', '仏滅: no bar to rites for the dead']
    return [a, b, rating, note]
  })
  const cuts = new Set([0, 24, ...Array.from({ length: 12 }, (_, i) => 2 * i + 1), ...parts.map((p) => p[0])])
  const marks = [...cuts].sort((x, y) => x - y)
  const out: TimeSlot[] = []
  for (let i = 0; i + 1 < marks.length; i++) {
    const a = marks[i]
    const b = marks[i + 1]
    const k = Math.floor(((a + 1) % 24) / 2)
    const p = parts.find((x) => x[0] <= a && a < x[1])!
    const last = out[out.length - 1]
    const kokuStart = (2 * k + 23) % 24
    const name = `${KOKU[k].split(' ')[0]}の刻 (${KOKU[k].split(' ')[1]} hour)`
    if (last && last.label.startsWith(name) && last.rating === p[2] && last.note === p[3] && a !== 0) {
      last.to = b * 60
      continue
    }
    let label = name
    if (k === 0) label += a === 0 ? ', from 23:00 the night before' : ', on to 01:00'
    else if (a !== kokuStart || b !== (kokuStart + 2) % 24) label += a === kokuStart ? ', first part' : ', second part'
    out.push({ from: a * 60, to: b * 60, rating: p[2], label, note: p[3], use: ROKUYO_USE[p[2]] })
  }
  // A 刻 cut in two by a change in rating names its two parts; one left whole does not.
  for (const s of out) if (/, (first|second) part$/.test(s.label) && s.to - s.from === 120) s.label = s.label.replace(/, (first|second) part$/, '')
  return out
}

export function japaneseDay(ctx: DayCtx): ArtDay {
  const pid = ruleId(ctx.purpose)
  const t = new Tally()
  const info = dayInfo(ctx.date)
  const r = info.rokuyo
  const rk = `${r} ${ROKUYO_EN[r]}`

  // 六曜.
  if (r === '大安') t.good(3, `${rk}: the best of the six days, good for everything.`)
  else if (r === '友引') {
    if (pid === 'funeral') t.block(`${rk}: never a funeral, which would “pull a friend” after the dead.`)
    else if (CELEBRATION.has(pid)) t.good(2, `${rk}: good for weddings and celebrations, which “bring friends” to share the joy.`)
    else t.good(1, `${rk}: good in the morning and evening.`)
  } else if (r === '先勝') t.good(1, `${rk}: good in the morning, poor in the afternoon.`)
  else if (r === '先負') t.good(0, `${rk}: keep things quiet in the morning; the afternoon is better.`)
  else if (r === '赤口') t.bad(1, `${rk}: unlucky except at noon (11:00–13:00).`)
  else if (r === '仏滅') {
    if (CELEBRATION.has(pid)) t.block(`${rk}: the unluckiest of the six days; weddings and engagements are not held.`)
    else if (pid === 'funeral' || pid === 'prayer') t.good(0, `${rk}: no bar to rites for the dead.`)
    else t.bad(3, `${rk}: the unluckiest of the six days; most people avoid starts and moves.`)
  }

  // Special almanac days.
  const m = info.marks
  if (m.includes('天赦日')) t.good(4, '天赦日 Heaven’s pardon day: the luckiest day in the Japanese calendar, when heaven forgives everything; good for any start.')
  if (m.includes('一粒万倍日')) {
    if (ctx.purpose.id === 'loan') t.bad(3, '一粒万倍日 One grain, ten-thousandfold: a debt taken on today multiplies too, so borrowing is avoided.')
    else if (STARTS.has(pid)) t.good(MONEY.has(pid) ? 3 : 2, '一粒万倍日 One grain, ten-thousandfold: what starts today multiplies (also true of debts, so do not borrow).')
    else if (pid === 'funeral') t.bad(1, '一粒万倍日: grief may “multiply”; some avoid funerals today.')
  }
  if (m.includes('不成就日')) {
    if (STARTS.has(pid) || CELEBRATION.has(pid)) t.block('不成就日 Day of no success: whatever starts today does not come to fruit.')
    else t.bad(1, '不成就日 Day of no success.')
  }
  if (m.includes('三隣亡')) {
    if (pid === 'renovation') t.block('三隣亡 Three-neighbour ruin: the day building work is never started (fire spreads to three houses).')
    else if (pid === 'move' || pid === 'property') t.bad(2, '三隣亡: a day builders avoid; some extend it to moving in and buying a house.')
  }
  if (m.includes('寅の日')) {
    if (pid === 'travel' || pid === 'money' || pid === 'business') t.good(2, '寅の日 Tiger day: the tiger goes a thousand ri and comes home, good for travel and money.')
    else if (pid === 'wedding' || pid === 'funeral') t.bad(2, `寅の日 Tiger day: avoided for ${pid === 'wedding' ? 'weddings (the bride may “come home”)' : 'funerals (death may “return”)'}.`)
  }
  if (m.some((x) => x.startsWith('己巳') || x === '巳の日')) {
    const strong = m.includes('己巳の日')
    if (MONEY.has(pid)) t.good(strong ? 2 : 1, `${strong ? '己巳の日' : '巳の日'} Snake day of Benzaiten: good for money and the arts${strong ? ', the strongest of them (every 60 days)' : ''}.`)
    else if (pid === 'wedding') t.bad(1, '巳の日: some avoid weddings, as Benzaiten is jealous.')
  }

  // Nine Star Ki for the person.
  const c = ctx.person?.nineStar
  let directionsNote: string | undefined
  if (c) {
    const rel = relation(c.honmei, info.star)
    const star = STARS[info.star].ja
    if (rel === 'supports-you') t.good(1.5, `The day star ${star} supports your main star ${STARS[c.honmei].ja}.`)
    else if (rel === 'same') t.good(1, `The day star ${star} is the same element as your main star.`)
    else if (rel === 'controls-you') t.bad(1, `The day star ${star} controls your main star ${STARS[c.honmei].ja}: a day of pressure for you.`)
    if (pid === 'travel' || pid === 'move' || pid === 'property') {
      const good = (ds: { palace: Palace; status: string }[]) => new Set(ds.filter((x) => x.status === 'best' || x.status === 'good').map((x) => x.palace))
      const day = good(dayDirections(c, info))
      let set = day
      if (pid !== 'travel') {
        // Moving and buying a home read the year and month boards first; the day only fine-tunes.
        const sy = solarYearMonth(Date.UTC(ctx.date.year, ctx.date.month - 1, ctx.date.day, 3))
        const y = good(yearPeriod(c, sy.year).dirs)
        const mo = good(monthPeriod(c, sy.year, sy.month).dirs)
        set = new Set([...y].filter((p) => mo.has(p) && day.has(p)))
        const ym = [...y].filter((p) => mo.has(p))
        if (!ym.length) t.bad(2, 'No direction is lucky for you in both this year and this month: a move now goes against Nine Star Ki.')
        else if (set.size) t.good(1.5, `Lucky directions to move towards (year, month and day all agree): ${[...set].map((p) => PALACE_EN[p]).join(', ')}.`)
        else t.good(0.5, `Lucky directions this year and month: ${ym.map((p) => PALACE_EN[p]).join(', ')} (not lucky on this day itself).`)
      } else if (set.size) t.good(1, `Lucky directions to travel towards today: ${[...set].map((p) => PALACE_EN[p]).join(', ')}.`)
      directionsNote = set.size ? [...set].map((p) => PALACE_EN[p]).join(', ') : undefined
    }
  }
  const best = ROKUYO_TIME[r] ? `${ROKUYO_TIME[r]}${directionsNote ? `; head ${directionsNote}` : ''}` : undefined
  return t.done('ninestar', [5, 3, -1.5], {
    best,
    slots: rokuyoSlots(r, pid),
    slotsNote: `The day's twelve 刻 (two-hour periods on the modern clock), rated by the traditional good and bad times of ${r} ${ROKUYO_EN[r]}.`,
  })
}
