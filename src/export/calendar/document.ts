// The calendar export: one Markdown document for Claude to read, with a person's birth
// details, each chosen art's profile, the periods and a day-by-day calendar over a range.
// Every number comes from the arts' own calculation and text functions.
import { PURPOSES } from '../../calendar/goodDays'
import { findDays, rankDays } from '../../calendar/gooddays/finder'
import { gdPerson } from '../../calendar/gooddays/person'
import { ART_NAMES, type ArtId } from '../../calendar/gooddays/types'
import { ALL_GROUPED } from '../../systems/groups'
import type { SystemId } from '../../systems/systems'
import { baziExport, flyingStarsExport, ziweiExport } from './arts/chinese'
import { nineStarExport, sajuExport } from './arts/eastAsia'
import { thaiExport, vedicExport } from './arts/south'
import type { ArtExport, ArtState } from './arts/types'
import { numerologyExport, westernExport } from './arts/west'
import { demote, offsetLabel, pickPlace, readingText, type ExportCtx, type ExportPerson, type PlaceChoice } from './context'
import { dashList as list } from '../../core/text'
import { daysInMonth, isoOf, pad2, type YMD } from '../../core/time'
import { MAX_DAYS, WEEKDAY, daysBetween, monthsOf, spanDays } from './range'

const BY_ID: Record<SystemId, ArtExport> = {
  bazi: baziExport,
  ziwei: ziweiExport,
  flyingstars: flyingStarsExport,
  ninestar: nineStarExport,
  saju: sajuExport,
  thai: thaiExport,
  vedic: vedicExport,
  western: westernExport,
  numerology: numerologyExport,
}
/** The arts in the app's group order (Chinese, Japanese, Korean, Thai, Indian, Western). */
export const EXPORT_ARTS: ArtExport[] = ALL_GROUPED.map((id) => BY_ID[id])
export const artExport = (id: SystemId) => BY_ID[id]

export interface Include {
  /** Each art's full chart data (its "Copy chart data" text). */
  profile: boolean
  /** Each art's profile reading. */
  reading: boolean
  /** Month- and year-level periods in the range. */
  periods: boolean
  /** The day-by-day calendar. */
  days: boolean
  /** Good days verdicts for this purpose id, or null for none. */
  goodDays: string | null
}

export const DEFAULT_INCLUDE: Include = { profile: true, reading: false, periods: true, days: true, goodDays: null }

export interface ExportRequest {
  person: ExportPerson
  /** A second person, for compatibility questions: birth details, profiles and periods. */
  second?: ExportPerson | null
  arts: SystemId[]
  from: YMD
  to: YMD
  include: Include
  place: PlaceChoice
  /** When the export is made ("now" for the profile texts). */
  today?: Date
}

/** One step of building the document, so a long export can show progress. */
export interface ExportTask {
  label: string
  /** The art this piece belongs to, so the preview can show it in that art's colours. */
  art?: SystemId
  run: () => string
}

const H = (n: number, t: string) => `${'#'.repeat(n)} ${t}`
const ARTS_LABEL = (arts: ArtExport[]) => arts.map((a) => a.title).join('; ')

function birthLine(p: ExportPerson): string {
  const i = p.chart.input
  const d = `${i.date.year}-${pad2(i.date.month)}-${pad2(i.date.day)}`
  const t = i.time ? `${pad2(i.time.hour)}:${pad2(i.time.minute)}` : 'time unknown'
  const place = [i.placeName, i.latitude != null && i.longitude != null ? `lat ${i.latitude.toFixed(2)}, long ${i.longitude.toFixed(2)}` : i.longitude != null ? `long ${i.longitude.toFixed(2)}` : null].filter(Boolean).join(', ')
  const rules = [
    i.time ? (i.useTrueSolarTime ? `true solar time used for the pillars (${Math.round(p.chart.solarCorrectionMinutes)} minutes from clock time)` : 'clock time used for the pillars') : null,
    i.ziHourRule === 'next-day' ? 'the day changes at 23:00' : 'the day changes at midnight',
  ].filter(Boolean)
  const pillars = p.chart.pillars.map((x) => `${x.key} ${x.stem}${x.branch}`).join(', ')
  return [
    `- Name: ${p.name}`,
    `- Born: ${d} ${t}, ${i.timeZone} (${offsetLabel(i.timeZone, p.chart.utcMillis)})${place ? `, ${place}` : ''}`,
    `- Gender: ${i.gender}`,
    `- Birth moment (UTC): ${new Date(p.chart.utcMillis).toISOString().slice(0, 16).replace('T', ' ')}`,
    `- Bazi pillars: ${pillars}; ${rules.join('; ')}`,
  ].join('\n')
}

function ctxFor(req: ExportRequest, person: ExportPerson, from: YMD, to: YMD, today: Date): ExportCtx {
  const { place, fallback } = pickPlace(req.person.chart, req.place)
  return { person, place, placeFallback: fallback, from, to, days: daysBetween(from, to), today }
}

/** Splits the range into calendar-month pieces, so day lines are built (and shown as progress) a month at a time. */
function chunks(from: YMD, to: YMD): { from: YMD; to: YMD }[] {
  return monthsOf(from, to).map(({ year, month }) => {
    const a = year === from.year && month === from.month ? from : { year, month, day: 1 }
    const b = year === to.year && month === to.month ? to : { year, month, day: daysInMonth(year, month) }
    return { from: a, to: b }
  })
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function checkRequest(req: Pick<ExportRequest, 'from' | 'to' | 'arts'>): string | null {
  const n = spanDays(req.from, req.to)
  if (n < 1) return 'The end date is before the start date.'
  if (n > MAX_DAYS) return `The range is ${n} days; the most is ${MAX_DAYS}.`
  if (!req.arts.length) return 'Tick at least one art.'
  return null
}

/** The steps that make the document, in order. Joining their results gives the whole text. */
export function exportTasks(req: ExportRequest): ExportTask[] {
  const err = checkRequest(req)
  if (err) throw new Error(err)
  const today = req.today ?? new Date()
  const arts = EXPORT_ARTS.filter((a) => req.arts.includes(a.id))
  const main = ctxFor(req, req.person, req.from, req.to, today)
  const second = req.second ? ctxFor(req, req.second, req.from, req.to, today) : null
  const inc = req.include
  const n = main.days.length
  const purpose = inc.goodDays ? PURPOSES.find((p) => p.id === inc.goodDays) ?? null : null
  const tasks: ExportTask[] = []
  const add = (label: string, run: () => string, art?: SystemId) => tasks.push({ label, run, art })
  const first = main.days[0]
  const last = main.days[n - 1]

  add('Header', () => {
    const parts = [inc.profile && 'profile chart data', inc.reading && 'profile readings', inc.periods && 'periods (luck pillars, years, months, dashas) in the range', inc.days && 'a day-by-day calendar', purpose && `good days for ${purpose.en.toLowerCase()}`]
    const placeNote = `${main.place.name} (${main.place.timeZone}, ${offsetLabel(main.place.timeZone, Date.UTC(first.year, first.month - 1, first.day, 12))})${main.placeFallback ? ' (the birth place has no coordinates, so Bangkok is used)' : ''}`
    return [
      H(1, `Divination calendar for ${req.person.name}: ${first.iso} to ${last.iso}`),
      '',
      `This document was made by ${req.person.name}'s divination app (Destiny Atlas), which works out each art in the browser by fixed classical rules. It holds ${list(parts as string[])} for ${arts.length} art${arts.length > 1 ? 's' : ''}. Please treat the charts, pillars, dates and times as correct and do not recalculate them; if something looks inconsistent, say so. Each "Day by day" list has one line per day with the fields in the order given above it; "-" means nothing that day. Readings in the app are rule-based summaries: weigh them, do not just repeat them.`,
      '',
      `- Made: ${isoOf({ year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() })}`,
      `- Range: ${first.iso} (${WEEKDAY[first.weekday]}) to ${last.iso} (${WEEKDAY[last.weekday]}), ${n} day${n > 1 ? 's' : ''}`,
      `- Calendar place and clock: ${placeNote}. Dates are ISO (YYYY-MM-DD) and times 24-hour local time unless an art says otherwise (the Thai calendar keeps Thai time, the Korean calendar Korean time).`,
      `- Arts: ${ARTS_LABEL(arts)}`,
      '',
      H(2, `Person: ${req.person.name}`),
      '',
      birthLine(req.person),
      ...(req.second ? ['', H(2, `Second person: ${req.second.name}`), '', 'Included for compatibility questions: birth details, profiles and periods below. The day-by-day lines are for the first person only.', '', birthLine(req.second)] : []),
      '',
      H(2, 'School choices'),
      '',
      ...arts.map((a) => `- ${a.title}: ${a.school(req.person)}`),
      '',
    ].join('\n')
  })

  for (const a of arts) {
    const state: ArtState = {}
    add(`${a.title}: profile`, () => {
      const out = ['', H(2, a.title), '', `Timing: ${a.timing(main)}`]
      for (const c of [main, second]) {
        if (!c) continue
        const who = c === second ? ` (${c.person.name})` : req.second ? ` (${c.person.name})` : ''
        if (inc.profile) out.push('', H(3, `Profile chart data${who}`), '', demote(a.profile(c.person, today), 4))
        if (inc.reading) {
          const r = a.reading(c.person, today)
          out.push('', H(3, `Profile reading${who}`), '', r ? readingText(r, 4) : 'This art cannot read this chart.')
        }
        if (inc.periods) {
          const ps = a.periods(c)
          out.push('', H(3, `Periods in this range${who}`), '', ...(ps.length ? ps.map((p) => (p.startsWith('  ') ? p.replace(/^( +)/, (s) => `${s}- `) : `- ${p}`)) : ['- none']))
        }
      }
      return out.join('\n')
    }, a.id)
    if (inc.days) {
      add(`${a.title}: days`, () => ['', H(3, `Day by day${req.second ? ` (${req.person.name})` : ''}`), '', `Fields: ${a.dayFields}`, ''].join('\n'), a.id)
      for (const ch of chunks(req.from, req.to)) {
        add(`${a.title}: ${MONTH_NAMES[ch.from.month - 1]} ${ch.from.year}`, () => {
          const lines = a.days({ ...main, from: ch.from, to: ch.to, days: daysBetween(ch.from, ch.to) }, state)
          return lines.length ? lines.map((l) => `- ${l}`).join('\n') : '- (no day lines for this art: see the profile above)'
        }, a.id)
      }
      if (a.notes) add(`${a.title}: notes`, () => ['', ...a.notes!(main, state).map((x) => `- ${x}`)].join('\n'), a.id)
    }
  }

  if (purpose) {
    const ids = arts.map((a) => a.id as ArtId)
    const person = gdPerson(req.person.chart, req.person.name)
    const kept: ReturnType<typeof findDays> = []
    add('Good days: header', () =>
      ['', H(2, `Good days for: ${purpose.en}`), '', `From the app's Good days finder (擇日) with ${ids.length > 1 ? 'all ticked arts together' : 'one art'}: each art grades the day Excellent, Good, Fair or Avoid by its own rules for this purpose; ${ids.length > 1 ? 'the overall grade counts the arts that say Good or Excellent less those that say Avoid (Excellent when two-thirds agree with at most one against). ' : ''}Best times are local time in ${main.place.name}, between 07:00 and 21:00.`, '', 'Fields: date weekday | overall grade (arts for / against) | each art\'s grade | best times', ''].join('\n'),
    )
    for (const ch of chunks(req.from, req.to)) {
      add(`Good days: ${MONTH_NAMES[ch.from.month - 1]} ${ch.from.year}`, () => {
        const days = findDays(ids, { purpose, from: ch.from, days: spanDays(ch.from, ch.to), person, place: main.place })
        kept.push(...days)
        return days
          .map((d) => `- ${d.iso} ${WEEKDAY[d.weekday]} | ${d.grade} (${d.agree} for, ${d.against} against) | ${d.arts.map((x) => `${ART_NAMES[x.art].name} ${x.grade}`).join(', ')} | ${list(d.arts.filter((x) => x.best).map((x) => `${ART_NAMES[x.art].name} ${x.best}`), '; ')}`)
          .join('\n')
      })
    }
    add('Good days: summary', () => {
      const top = rankDays(kept).slice(0, 5)
      const worst = kept.filter((d) => d.grade === 'Avoid').map((d) => d.iso)
      const reasons = top.map((d) => `- ${d.iso} ${WEEKDAY[d.weekday]} (${d.grade}): ${d.arts.map((x) => `${ART_NAMES[x.art].name}: ${list(x.reasons.slice(0, 2), '; ')}${x.warnings.length ? ` (but ${x.warnings.slice(0, 1).join('')})` : ''}`).join(' · ')}`)
      return ['', 'Best days, best first:', ...(reasons.length ? reasons : ['- none in this range']), '', `Days to avoid for this purpose: ${list(worst)}.`].join('\n')
    })
  }

  add('Suggested prompt', () => {
    const range = `${first.iso} to ${last.iso}`
    const steps = [
      `Read this calendar against my profile charts above for ${range}. Treat every chart, date and time as correct.`,
      'Start with the overall tone of the period for me, art by art, then where the arts agree and where they differ.',
      'Pick the best days (and times where given) for important starts, meetings, money and travel, and the hardest days to keep quiet, with the reasons each art gives.',
      'Point out any period that changes inside the range (luck pillar, year or month pillar, 大運/대운, 大限/流年, dasha, Personal Year or Month, Nine Star or Flying Star boards) and what it means for me.',
      req.second ? `Compare ${req.second.name}'s charts with mine: where we help each other, where we clash, and good days for us to do things together.` : null,
      purpose ? `Use the Good days list for ${purpose.en.toLowerCase()} and tell me which dates you would choose and why.` : null,
      'Write in plain British English, explain each term the first time you use it, and keep it reflective rather than fatalistic.',
    ].filter(Boolean)
    return ['', H(2, 'Suggested prompt (edit before sending)'), '', '```text', `I am ${req.person.name}.`, ...steps.map((s, i) => `${i + 1}. ${s}`), '', 'My question: (write it here)', '```', ''].join('\n')
  })
  return tasks
}

/** The whole document, built in one go. */
export function buildExport(req: ExportRequest): string {
  return exportTasks(req)
    .map((t) => t.run())
    .join('\n')
}

/** Rough characters per day line for each art, measured on real exports; used for the size estimate. */
export const CHARS_PER_DAY: Record<SystemId, number> = { bazi: 330, ziwei: 190, flyingstars: 150, ninestar: 230, saju: 210, thai: 420, vedic: 400, western: 230, numerology: 170 }
const PROFILE_CHARS: Record<SystemId, number> = { bazi: 2400, ziwei: 1200, flyingstars: 500, ninestar: 1600, saju: 2200, thai: 1300, vedic: 3500, western: 1700, numerology: 1500 }
const READING_CHARS = 7000

/** A size estimate in characters, before building. */
export function estimateChars(req: Pick<ExportRequest, 'arts' | 'from' | 'to' | 'include' | 'second'>): number {
  const n = Math.max(0, spanDays(req.from, req.to))
  const months = Math.max(1, Math.ceil(n / 30))
  const people = req.second ? 2 : 1
  let total = 2500
  for (const id of req.arts) {
    if (req.include.profile) total += PROFILE_CHARS[id] * people
    if (req.include.reading) total += READING_CHARS * people
    if (req.include.periods) total += (300 + 150 * months) * people
    if (req.include.days) total += 300 + CHARS_PER_DAY[id] * n
  }
  if (req.include.goodDays) total += 1500 + n * (40 + 22 * req.arts.length)
  return Math.round(total)
}
