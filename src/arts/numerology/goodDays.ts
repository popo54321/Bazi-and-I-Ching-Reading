// Numerology day choosing: the Personal Day number that suits the purpose, then the Universal Day,
// with the Personal Year and Month as background (Hans Decoz's cycles).
import { ageOn, cycleAt, cycleLabel, personalDay, personalMonth, personalYear, universalDay } from './numerology.ts'
import { dayFeel } from './calendarDays.ts'
import { Tally, type ArtDay, type DayCtx } from '../../calendar/gooddays/types.ts'
import { forPurpose, ruleId } from '../../calendar/purposes.ts'
import { gdWords } from '../../calendar/gooddays/wordSet.ts'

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
  // Modern purposes: 3 and 5 for play, 1 and 8 for winning, 1 and 4 for a hard start, 2 and 6 for a date.
  gaming: { best: [3, 5], good: [1], poor: [4, 9] },
  ranked: { best: [1, 8], good: [4, 5], poor: [2, 7] },
  competition: { best: [1, 8], good: [4, 5], poor: [2, 7] },
  challenge: { best: [1, 4], good: [8, 5], poor: [7, 9] },
  firstdate: { best: [2, 6], good: [3], poor: [7, 9] },
}

export function numerologyDay(ctx: DayCtx): ArtDay {
  const fit = forPurpose(FIT, ctx.purpose)
  const w = gdWords(ctx.lang, ctx.plain).numerology
  const t = new Tally()
  const { year, month, day } = ctx.date
  const ud = universalDay(year, month, day)
  const p = ctx.person
  const judge = (n: { value: number; master?: number }, who: 'Personal' | 'Universal', k: number) => {
    const name = w.name(who, cycleLabel(n as never))
    if (n.master && fit.master?.includes(n.master as 11 | 22)) t.good(3 * k, w.master(name, n.master))
    else if (fit.best.includes(n.value)) t.good(3 * k, w.best(name, n.value))
    else if (fit.good.includes(n.value)) t.good(1.5 * k, w.good(name, n.value))
    else if (fit.poor.includes(n.value)) t.bad(2 * k, w.poor(name, n.value))
  }
  if (p?.numerology) {
    const birth = p.birth
    const pd = personalDay(birth, year, month, day)
    judge(pd, 'Personal', 1)
    const py = personalYear(birth, year)
    const pm = personalMonth(birth, year, month)
    const ch = p.numerology.challenges[cycleAt(p.numerology.challenges, ageOn(birth, ctx.date))].number.value
    const feel = dayFeel(pd.value, p.numerology.lifePath.value, ch)
    if (feel === 'mine') t.good(1, w.mine(p.numerology.lifePath.value))
    else if (feel === 'test') t.bad(1, w.test(ch))
    const starts = !['funeral', 'prayer', 'medical'].includes(ruleId(ctx.purpose))
    if (starts && py.value === 9) t.bad(1, w.year9)
    if (starts && py.value === 1) t.good(1, w.year1)
    if (fit.best.includes(pm.value)) t.good(1, w.month(cycleLabel(pm)))
  }
  judge(ud, 'Universal', p?.numerology ? 0.5 : 1)
  return t.done('numerology', p?.numerology ? [4.5, 3, -1.5] : [3, 1.5, -1], {
    slotsNote: w.slotsNote,
  })
}
