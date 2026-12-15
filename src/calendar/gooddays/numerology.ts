// Numerology day choosing: the Personal Day number that suits the purpose, then the Universal Day,
// with the Personal Year and Month as background (Hans Decoz's cycles).
import { ageOn, cycleAt, cycleLabel, personalDay, personalMonth, personalYear, universalDay } from '../../systems/numerology/numerology'
import { dayFeel } from '../../systems/numerology/calendarDays'
import { DAY_SUITS } from '../../systems/numerology/texts'
import { Tally, type ArtDay, type DayCtx } from './types'
import { forPurpose, ruleId } from '../purposes'

/**
 * For each purpose: the best day numbers, other good ones, and numbers that work against it.
 * 1 starts, 2 partnerships, 3 launches and celebration, 4 contracts and work, 5 travel and change,
 * 6 home, marriage and moving, 7 study, rest and healing, 8 money and business, 9 endings.
 * Master days: 11 for inspiration and spiritual matters, 22 for building something large.
 */
const FIT: Record<string, { best: number[]; good: number[]; poor: number[]; master?: (11 | 22)[] }> = {
  any: { best: [1, 8], good: [3, 4, 6], poor: [7, 9] },
  wedding: { best: [6], good: [2, 3], poor: [5, 7, 9] },
  engagement: { best: [2, 6], good: [3], poor: [7, 9] },
  business: { best: [8, 1], good: [3, 4], poor: [7, 9], master: [22] },
  contract: { best: [4, 2], good: [8], poor: [5, 9] },
  money: { best: [8], good: [4, 1], poor: [7, 9] },
  move: { best: [6], good: [5, 4], poor: [7, 9] },
  property: { best: [4, 8], good: [6], poor: [5, 9], master: [22] },
  renovation: { best: [4], good: [6, 8], poor: [5, 9], master: [22] },
  travel: { best: [5], good: [3, 1], poor: [4] },
  job: { best: [1, 8], good: [4], poor: [7, 9] },
  interview: { best: [8, 1], good: [3, 2], poor: [7] },
  launch: { best: [3, 1], good: [5, 8], poor: [7, 9], master: [22] },
  study: { best: [7], good: [4, 1], poor: [5], master: [11] },
  medical: { best: [7], good: [6, 9], poor: [1, 5] },
  bed: { best: [6], good: [2], poor: [5] },
  haircut: { best: [3, 6], good: [5], poor: [4] },
  prayer: { best: [7], good: [9, 2], poor: [], master: [11] },
  planting: { best: [4, 6], good: [2], poor: [5] },
  pets: { best: [6], good: [2], poor: [5] },
  lawsuit: { best: [8], good: [4, 9], poor: [2, 7] },
  funeral: { best: [9], good: [7], poor: [1, 3] },
  // Purposes with a number of their own; the rest use their base purpose's numbers.
  resign: { best: [9], good: [5, 1], poor: [6, 4] },
  proposal: { best: [2, 6], good: [3], poor: [7, 9, 5] },
  naming: { best: [1, 3], good: [6, 2], poor: [9] },
  exam: { best: [7, 1], good: [4, 8], poor: [5, 9], master: [11] },
  creative: { best: [3], good: [7, 1, 5], poor: [4], master: [11] },
  emigrate: { best: [5], good: [1, 9], poor: [4, 6] },
  diet: { best: [1, 4], good: [7, 9], poor: [3, 6] },
  hiring: { best: [2, 8], good: [4, 6], poor: [5, 9] },
  repay: { best: [9, 8], good: [4], poor: [1, 3] },
  separation: { best: [9], good: [5, 7], poor: [2, 6] },
}

export function numerologyDay(ctx: DayCtx): ArtDay {
  const fit = forPurpose(FIT, ctx.purpose)
  const t = new Tally()
  const { year, month, day } = ctx.date
  const ud = universalDay(year, month, day)
  const p = ctx.person
  const judge = (n: { value: number; master?: number }, who: 'Personal' | 'Universal', w: number) => {
    const name = `${who} Day ${cycleLabel(n as never)}`
    if (n.master && fit.master?.includes(n.master as 11 | 22)) t.good(3 * w, `${name}: a master day that suits this purpose${n.master === 11 ? ' (inspiration and insight)' : ' (building something that lasts)'}.`)
    else if (fit.best.includes(n.value)) t.good(3 * w, `${name}: ${DAY_SUITS[n.value].suits}. The best number for this.`)
    else if (fit.good.includes(n.value)) t.good(1.5 * w, `${name}: ${DAY_SUITS[n.value].suits}.`)
    else if (fit.poor.includes(n.value)) t.bad(2 * w, `${name}: a poor fit; this number is better for ${DAY_SUITS[n.value].suits}, and warns against ${DAY_SUITS[n.value].avoid}.`)
  }
  if (p?.numerology) {
    const birth = p.birth
    const pd = personalDay(birth, year, month, day)
    judge(pd, 'Personal', 1)
    const py = personalYear(birth, year)
    const pm = personalMonth(birth, year, month)
    const ch = p.numerology.challenges[cycleAt(p.numerology.challenges, ageOn(birth, ctx.date))].number.value
    const feel = dayFeel(pd.value, p.numerology.lifePath.value, ch)
    if (feel === 'mine') t.good(1, `The Personal Day equals your Life Path ${p.numerology.lifePath.value}: a day that feels like your own.`)
    else if (feel === 'test') t.bad(1, `The Personal Day equals your current Challenge number ${ch}: that lesson tends to show up today.`)
    const starts = !['funeral', 'prayer', 'medical'].includes(ruleId(ctx.purpose))
    if (starts && py.value === 9) t.bad(1, 'You are in a Personal Year 9, a year for finishing rather than founding; keep new ventures small until January.')
    if (starts && py.value === 1) t.good(1, 'You are in a Personal Year 1, the start of a new nine-year cycle: good for beginnings.')
    if (fit.best.includes(pm.value)) t.good(1, `Your Personal Month ${cycleLabel(pm)} also suits this.`)
  }
  judge(ud, 'Universal', p?.numerology ? 0.5 : 1)
  return t.done('numerology', p?.numerology ? [4.5, 3, -1.5] : [3, 1.5, -1], {
    slotsNote: 'Numerology rates whole days, not hours: the Personal and Universal Day numbers hold from midnight to midnight.',
  })
}
