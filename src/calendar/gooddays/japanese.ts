// Japanese day choosing (日取り): 六曜 (大安 best, 仏滅 avoid, 友引 for weddings but never funerals),
// the special almanac days (天赦日, 一粒万倍日, 不成就日, 三隣亡, 寅の日, 巳の日), and Nine Star Ki
// for the person: the day star against their main star, and lucky directions for travel and moving.
import { PALACE_EN, STARS, dayDirections, dayInfo, monthPeriod, relation, solarYearMonth, yearPeriod, type Palace, type Rokuyo } from '../../systems/ninestar/ninestar'
import { Tally, type ArtDay, type DayCtx } from './types'

const STARTS = new Set(['any', 'wedding', 'engagement', 'business', 'contract', 'money', 'move', 'property', 'renovation', 'travel', 'job', 'launch', 'study', 'planting', 'pets'])
const CELEBRATION = new Set(['wedding', 'engagement'])
const MONEY = new Set(['business', 'money', 'launch', 'contract', 'property'])

const ROKUYO_EN: Record<Rokuyo, string> = { 大安: 'Great peace', 赤口: 'Red mouth', 先勝: 'Win first', 友引: 'Pull a friend', 先負: 'Lose first', 仏滅: 'Buddha’s death' }
/** The traditional good hours of each 六曜. */
const ROKUYO_TIME: Record<Rokuyo, string | undefined> = {
  大安: 'any time of day (大安 is good all day)',
  先勝: 'the morning, before 14:00 (先勝: “the early one wins”)',
  友引: 'morning or evening; avoid 11:00–13:00 (友引)',
  先負: 'the afternoon, from 14:00 (先負: “haste loses”)',
  赤口: 'only 11:00–13:00 (赤口 is good at noon alone)',
  仏滅: undefined,
}

export function japaneseDay(ctx: DayCtx): ArtDay {
  const pid = ctx.purpose.id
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
  if (m.includes('天赦日')) t.good(4, '天赦日 Heaven’s pardon day: the best day of the year, when heaven forgives everything; ideal for any start.')
  if (m.includes('一粒万倍日')) {
    if (STARTS.has(pid)) t.good(MONEY.has(pid) ? 3 : 2, '一粒万倍日 One grain, ten-thousandfold: what starts today multiplies (also true of debts, so do not borrow).')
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
  return t.done('ninestar', [5, 3, -1.5], { best })
}
