// Feng shui Flying Stars 擇日: the daily star (日家紫白), the day officer (建除) with the almanac's
// suitable and unsuitable lists, the year breaker (歲破日) and month breaker (月破日), and where
// 五黃, 二黑, 三煞 and the breakers sit this year and month, which matters most for moving and
// renovation. With a Ming Gua, it also names the person's good directions that are clear this month.
import { STARS } from '../../systems/ninestar/ninestar'
import { solarYearMonth } from '../../systems/ninestar/ninestar'
import { fsDay, type Activity } from '../../systems/flyingstars/calendarDays'
import { BRANCHES, monthOverlay, yearOverlay, type Palace } from '../../systems/flyingstars/flyingstars'
import { PALACE_EN } from '../../systems/ninestar/ninestar'
import { Tally, type ArtDay, type DayCtx } from './types'

const ACT: Record<string, Activity | undefined> = {
  move: 'move', property: 'move', bed: 'move',
  renovation: 'renovate', planting: 'renovate',
  business: 'start', launch: 'start', contract: 'start', job: 'start', money: 'start',
}
const HOUSE = new Set(['move', 'renovation', 'property', 'bed'])
const OFFICER_EN: Record<string, string> = { 建: 'Establish', 除: 'Remove', 满: 'Full', 平: 'Balance', 定: 'Stable', 执: 'Initiate', 破: 'Destruction', 危: 'Danger', 成: 'Success', 收: 'Receive', 开: 'Open', 闭: 'Close' }
const MANSION_EN: Record<string, string> = { shengQi: '生氣 Life energy', tianYi: '天醫 Heavenly doctor', yanNian: '延年 Longevity', fuWei: '伏位 Stability' }

export function flyingStarsDay(ctx: DayCtx): ArtDay {
  const pid = ctx.purpose.id
  const t = new Tally()
  const d = fsDay(ctx.date)
  const star = STARS[d.star]
  const sname = `${star.ja.slice(0, 2)} ${star.en.replace(/ (Water|Earth|Wood|Metal|Fire)$/, '')}`

  // The day's star in the centre.
  switch (d.star) {
    case 9:
      t.good(3, `Day star ${sname}: the ruling star of Period 9 (2024–2043), bright and celebratory.`)
      break
    case 1:
    case 6:
    case 8:
      t.good(2, `Day star ${sname}: one of the three white stars, auspicious for most matters.`)
      break
    case 4:
      if (pid === 'study' || pid === 'wedding' || pid === 'engagement' || pid === 'interview') t.good(2, `Day star ${sname}: the scholar and romance star, good for this.`)
      else t.good(0.5, `Day star ${sname}: gentle, favours study and romance.`)
      break
    case 3:
      t.bad(pid === 'contract' || pid === 'lawsuit' || pid === 'interview' ? 2 : 1, `Day star ${sname}: the quarrel star; disputes and gossip come easily.`)
      break
    case 7:
      t.bad(pid === 'money' || pid === 'business' || pid === 'contract' || pid === 'launch' ? 2 : 1, `Day star ${sname}: the robbery star; guard money and agreements.`)
      break
    case 2:
      t.bad(pid === 'medical' ? 3 : 1.5, `Day star ${sname}: the sickness star.`)
      break
    case 5:
      if (HOUSE.has(pid)) t.block(`Day star ${sname}: the Five Yellow in the centre; never move in or break ground today.`)
      else t.bad(2.5, `Day star ${sname}: the Five Yellow, the heaviest misfortune star.`)
      break
  }

  // Officer and the almanac's lists.
  const off = `${d.officer} ${OFFICER_EN[d.officer] ?? ''} day`
  const act = ACT[pid]
  if (d.officer === '破') {
    if (pid !== 'funeral') t.block(`${off} (月破, the month breaker): avoid important starts.`)
  } else if (act) {
    const v = d.verdicts[act]
    if (v.verdict === 'good') t.good(3, `${off}: ${v.reasons.join('; ')}.`)
    else if (v.verdict === 'bad') t.block(`${off}: ${v.reasons.join('; ')}.`)
    else if (v.reasons.length) t.good(0, `${off}: ${v.reasons.join('; ')}.`)
  } else if (d.officer === '成' || d.officer === '开' || d.officer === '定') t.good(1, `${off}: a good officer.`)
  else if (d.officer === '闭' && pid !== 'funeral') t.bad(1, `${off}: poor for new starts.`)
  if (d.ji.includes('诸事不宜') && pid !== 'funeral') t.block('The almanac says nothing is suitable today.')

  // Year breaker day and the person's clash.
  const sy = solarYearMonth(Date.UTC(ctx.date.year, ctx.date.month - 1, ctx.date.day, 3))
  const yb = sy.yearBranch
  if (d.branch === BRANCHES[(BRANCHES.indexOf(yb) + 6) % 12] && pid !== 'funeral') t.block(`歲破日 Year breaker day: the day branch ${d.branch} clashes the year's ${yb}, the worst kind of day in the year.`)
  if (ctx.person && d.clash === ctx.person.solarYearBranch) t.bad(2, `The day clashes your birth-year branch ${ctx.person.solarYearBranch}.`)

  // Afflicted directions this year and month, for moving and building.
  if (HOUSE.has(pid) || pid === 'travel') {
    const y = yearOverlay(sy.year).afflictions
    const m = monthOverlay(sy.year, sy.month).afflictions
    const bad = new Map<Palace, string[]>()
    const add = (p: Palace, w: string) => p !== 'C' && bad.set(p, [...(bad.get(p) ?? []), w])
    add(y.five, 'year 五黃')
    add(y.two, 'year 二黑')
    add(y.sanSha.palace, 'year 三煞')
    add(y.breaker.palace, '歲破')
    add(m.five, 'month 五黃')
    add(m.two, 'month 二黑')
    add(m.breaker.palace, '月破')
    const list = [...bad].map(([p, w]) => `${PALACE_EN[p]} (${w.join(', ')})`).join('; ')
    t.warnings.push(pid === 'travel' ? `Afflicted directions to avoid heading towards: ${list}.` : `Do not break ground, renovate or move towards: ${list}.`)
    const kua = ctx.person?.kua
    if (kua && pid !== 'renovation') {
      const clear = (['shengQi', 'tianYi', 'yanNian', 'fuWei'] as const).filter((k) => !bad.has(kua.dirs[k]))
      if (clear.length) t.good(1, `Your good Ming Gua ${kua.kua} directions that are clear this month: ${clear.map((k) => `${PALACE_EN[kua.dirs[k]]} (${MANSION_EN[k]})`).join(', ')}.`)
      else t.bad(1, `All your good Ming Gua ${kua.kua} directions are afflicted this month.`)
    }
  }
  return t.done('flyingstars', [5, 3, -1.5])
}
