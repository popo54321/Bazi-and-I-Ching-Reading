// Chinese 擇日: the existing finder (almanac plus the Bazi chart), shaped as an ArtDay.
import { Solar } from 'lunar-typescript'
import { almanacFor } from '../almanac'
import { rateDay } from '../goodDays'
import type { Branch, Stem } from '../../shared/ganzhi'
import type { ArtDay, DayCtx } from './types'

export function chineseDay(ctx: DayCtx): ArtDay {
  const { year, month, day } = ctx.date
  const l = Solar.fromYmd(year, month, day).getLunar()
  const a = almanacFor(year, month, day)
  const r = rateDay(a, l.getDayGan() as Stem, l.getDayZhi() as Branch, {
    purpose: ctx.purpose,
    from: ctx.date,
    days: 1,
    chart: ctx.person ? { pillars: ctx.person.pillars, strength: ctx.person.strength } : undefined,
    daytimeOnly: ctx.daytimeOnly,
  })
  const best = r.hours.length ? r.hours.map((h) => `${h.hour.range} (${h.hour.stem}${h.hour.branch} hour${h.reasons.length ? `: ${h.reasons.join(', ')}` : ''})`).join('; ') : undefined
  // The finder leaves out days scoring under 1; here only a day it rules out, or a clearly poor one, is Avoid.
  const grade = r.grade === 'Avoid' && r.score > -2 ? 'Fair' : r.grade
  return {
    art: 'bazi',
    score: r.score,
    grade,
    reasons: [`Day pillar ${r.stem}${r.branch}.`, ...r.reasons],
    warnings: r.warnings,
    best,
    almanac: a,
  }
}
