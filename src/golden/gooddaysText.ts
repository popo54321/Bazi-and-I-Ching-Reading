// Text forms of Good days results, shared by the two Good days golden tests.
import { findDays, rankDays, type DayResult } from '../calendar/gooddays/finder.ts'
import { hm, type ArtDay } from '../calendar/gooddays/types.ts'
import { purposeById } from '../calendar/purposes.ts'
import { tr } from '../i18n/lang.ts'
import { BANGKOK } from '../arts/vedic/panchang.ts'
import { PEOPLE, gdOf, inLang, rowText } from './fixtures.ts'
import type { ArtId } from '../arts/types.ts'

export const PURPOSE_IDS = ['any', 'wedding', 'move']
const FROM = { year: 2027, month: 1, day: 1 }
const DAYS = 31

/** Each time slot on one line: times, rating, label, note and what the hour suits. */
function slotLines(a: ArtDay, lang: 'en' | 'th', full: boolean): string[] {
  const out = a.slotsNote ? [`    slots note: ${a.slotsNote}`] : []
  if (!full) return [...out, `    slots: ${(a.slots ?? []).map((s) => `${hm(s.from)}-${hm(s.to)} ${s.rating}`).join(', ')}`]
  for (const s of a.slots ?? []) out.push(`    ${hm(s.from)}-${hm(s.to)} ${s.rating} ${s.label}${s.note ? ` | ${s.note}` : ''}${s.use ? ` | ${tr(s.use, lang)}` : ''}`)
  return out
}

/** One day as readable lines: the overall verdict, then each art's grade, best time, reasons and warnings (and slots if asked: with labels when full, else times and ratings only). */
export function dayText(d: DayResult, slots?: 'en' | 'th', full = true): string {
  const out = [`${d.iso} wd${d.weekday}: ${d.grade} score ${d.score} (agree ${d.agree}, against ${d.against})`]
  if (d.together) {
    out.push(`  together: ${rowText(d.together.head)}`)
    for (const [t, r] of Object.entries(d.together.topics)) if (r) out.push(`    ${t}: ${rowText(r)}`)
  }
  for (const a of d.arts) {
    out.push(`  [${a.art}] ${a.grade} ${a.score}${a.best ? ` best ${a.best}` : ''}`)
    for (const r of a.reasons) out.push(`    + ${r}`)
    for (const w of a.warnings) out.push(`    ! ${w}`)
    if (slots) out.push(...slotLines(a, slots, full))
  }
  return out.join('\n')
}

const runs = new Map<string, DayResult[]>()
/** findDays (plain: the Good days screen's words) for Po in Bangkok, 31 days from 1 January 2027 (kept, so the same run is not done twice). */
export function run(arts: ArtId[], purposeId: string, daytimeOnly: boolean, lang: 'en' | 'th', plain = false): DayResult[] {
  const key = `${arts.join(',')}|${purposeId}|${daytimeOnly}|${lang}|${plain}`
  let r = runs.get(key)
  if (!r) runs.set(key, (r = inLang(lang, () => findDays(arts, { purpose: purposeById(purposeId)!, from: FROM, days: DAYS, person: gdOf(PEOPLE[0]), place: BANGKOK, daytimeOnly, lang, plain }))))
  return r
}

export const rankedText = (days: DayResult[]) => rankDays(days).map((d) => `${d.iso} ${d.grade} ${d.score}`).join('\n')
