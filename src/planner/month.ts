// "Your month in plain words" (ROADMAP J15): every day of a month read for one person, the way a
// printed personal planner reads it. Everything comes from the Chinese almanac and the Bazi chart the
// app already works out; nothing new is calculated here:
// - the kind of day: the day officer (建除), as the Calendar's own plain word, with a tip from what the
//   officer suits and what it rules out (the same lists the Korean almanac uses, 12직);
// - what the day brings you: the day stem's Ten God against your Day Master (十神), as one word;
// - how it sits with you: the Bazi day verdict (flow.ts), the same green and red the Calendar uses;
// - a clash or a friendly link with your birth year or birth day branch (六冲, 六合, 三合);
// - a good direction: the almanac's joy god direction (喜神);
// - colours to wear: the Chinese day colours for you (src/arts/bazi/lucky.ts).
// No React here, so the print page and the tests use it too.
import { getCalendar, type CalendarDay } from '../core/almanac/index.ts'
import { almanacFor } from '../core/almanac/almanac.ts'
import type { TenGod } from '../core/ganzhi/index.ts'
import type { GdPerson } from '../calendar/gooddays/person.ts'
import { assessPillar, type Verdict } from '../arts/bazi/flow.ts'
import { baziDay } from '../arts/bazi/lucky.ts'
import type { Swatch } from '../lucky/lucky.ts'

/** The day officers in order, in the spelling the almanac library gives. */
export const OFFICER_ORDER = '建除满平定执破危成收开闭'
export type Officer = (typeof OFFICER_ORDER)[number]

/** A link between the day and the person's birth year or birth day. */
export interface PlanLink {
  kind: 'clash' | 'friend'
  /** Which of the person's pillars: the birth year (the zodiac animal) or the birth day (the self). */
  with: 'year' | 'day'
}

export interface PlanDay {
  /** YYYY-MM-DD. */
  iso: string
  day: number
  /** 0 = Sunday. */
  weekday: number
  /** The day officer, as the almanac library spells it. */
  officer: string
  /** The day stem's Ten God for the person. */
  god: TenGod
  verdict: Verdict
  /** Clashes first, then friendly links; birth day before birth year. */
  links: PlanLink[]
  /** The joy god's direction, in the almanac's English ('East', 'South-west'). */
  direction: string
  /** Colours to wear that day. */
  colours: Swatch[]
  /** The day pillar, for the small print. */
  pillar: string
  /** Solar terms that start this day (Chinese names), for the small print. */
  terms: string[]
}

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const FRIENDLY = new Set(['six-combine', 'three-harmony', 'half-three-harmony'])

/** The device's offset from UTC in hours, in the middle of a month (daylight saving included). */
export const deviceOffset = (year: number, month: number) => -new Date(year, month - 1, 15).getTimezoneOffset() / 60

function linksOf(rels: { type: string; with: string[] }[]): PlanLink[] {
  const out: PlanLink[] = []
  for (const kind of ['clash', 'friend'] as const)
    for (const w of ['day', 'year'] as const)
      if (rels.some((r) => (kind === 'clash' ? r.type === 'clash' : FRIENDLY.has(r.type)) && r.with.includes(w))) out.push({ kind, with: w })
  return out
}

/** One day for the person. */
export function planDay(d: CalendarDay, person: GdPerson): PlanDay {
  const [year, month, day] = d.date.split('-').map(Number)
  const f = assessPillar(d.day.stem, d.day.branch, person.pillars, person.strength)
  const a = almanacFor(year, month, day)
  const colours = baziDay({ year, month, day }, 0, person)?.rows[0]?.colours ?? []
  return {
    iso: d.date,
    day,
    weekday: WEEK.indexOf(d.weekday),
    officer: d.officer,
    god: f.stemTenGod,
    verdict: f.verdict,
    links: linksOf(f.relations),
    direction: a.directions.joy,
    colours,
    pillar: `${d.day.stem}${d.day.branch}`,
    terms: d.terms.map((t) => t.zh),
  }
}

/** Every day of a month for the person, in the time zone given (hours from UTC; the device's by default). */
export function monthPlan(year: number, month: number, person: GdPerson, utcOffset = deviceOffset(year, month)): PlanDay[] {
  return getCalendar(year, { utcOffset, month }).map((d) => planDay(d, person))
}

/** A month's best days for the person: good for them, on a day officer that allows it, with no clash. */
export function bestDays(days: PlanDay[], goodOfficer: (officer: string) => boolean, max = 5): PlanDay[] {
  return days.filter((d) => d.verdict === 'favourable' && goodOfficer(d.officer) && !d.links.some((l) => l.kind === 'clash')).slice(0, max)
}
