// Good days and Today as calendar events, for a calendar file a phone can open.
import type { DayResult } from '../../calendar/gooddays/finder.ts'
import { ART_NAMES, type ArtDay, type Place, type TimeSlot, type YMD } from '../../calendar/gooddays/types.ts'
import { bestStretch, goodStretches, hhmmWrap, type IcsEvent } from './ics.ts'

export type EventShape = 'day' | 'best'

interface Common {
  purpose: { id: string; en: string }
  place: Place
  /** Whose chart the days were picked for, if anyone's. */
  name?: string
  waking: boolean
}

const MAX_REASONS = 3

/** Text ending in a full stop (or the bracket or mark it already ends with). */
const sentence = (t: string) => (/[.!?)]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`)

/** One art's line in an event's notes. */
function artLine(a: ArtDay): string {
  const why = [...a.reasons.slice(0, MAX_REASONS), ...a.warnings.slice(0, 1).map((w) => `Watch: ${w}`)]
  return [`${ART_NAMES[a.art].name}: ${a.grade}.`, a.best ? `Best time ${sentence(a.best)}` : '', ...why.map(sentence)].filter(Boolean).join(' ')
}

function notes(d: DayResult, c: Common, slot?: TimeSlot): string {
  const head = [
    `Picked by Holy Moo${c.name ? ` for ${c.name}` : ''}, for: ${c.purpose.en}.`,
    d.arts.length > 1 ? `${d.agree} of ${d.arts.length} arts say good${d.against ? `, ${d.against} say avoid` : ''}.` : '',
    slot ? `${hhmmWrap(slot.from)}–${hhmmWrap(slot.to)} is the longest stretch the ${d.arts.length > 1 ? 'arts rate good together' : 'art rates good'}. Times are for ${c.place.name}.` : '',
  ].filter(Boolean)
  return [...head, '', ...d.arts.map(artLine), '', 'A tradition to reflect on, not a promise of how things will go.'].join('\n')
}

// The UID keeps the old name (@destiny-atlas), so a calendar that already holds an event
// updates it rather than adding a copy.
const uidOf = (date: YMD, purposeId: string, key: string) => `${date.year}${String(date.month).padStart(2, '0')}${String(date.day).padStart(2, '0')}-${purposeId}-${key}@destiny-atlas`

/**
 * One event per chosen day. With shape 'best' the event covers the day's longest good stretch
 * (falling back to the whole day when no stretch is good); with 'day' it is an all-day event.
 * `key` tells apart the same day picked by different arts, so their events do not overwrite each other.
 */
export function dayEvents(days: DayResult[], c: Common & { shape: EventShape; key: string }): IcsEvent[] {
  return days.map((d) => {
    const slot = c.shape === 'best' ? bestStretch(d.arts, c.waking) : undefined
    return {
      uid: uidOf(d.date, c.purpose.id, c.key),
      date: d.date,
      from: slot?.from,
      to: slot?.to,
      timeZone: c.place.timeZone,
      title: `${c.purpose.en}: ${slot ? 'good time' : `${d.grade.toLowerCase()} day`}`,
      description: notes(d, c, slot),
    }
  })
}

/** One event per good stretch still ahead today (the one running now counts), for the Today page. */
export function todayEvents(date: YMD, slots: TimeSlot[], minute: number, arts: ArtDay[], c: Common): IcsEvent[] {
  return goodStretches(slots, c.waking)
    .filter((s) => s.to > minute)
    .map((s) => ({
      uid: uidOf(date, c.purpose.id, `today-${s.from}`),
      date,
      from: s.from,
      to: s.to,
      timeZone: c.place.timeZone,
      title: `${c.purpose.en}: good time`,
      description: [
        `Picked by Holy Moo${c.name ? ` for ${c.name}` : ''}, for: ${c.purpose.en}.`,
        `${s.label || 'A good stretch'}. Times are for ${c.place.name}.`,
        '',
        ...arts.map(artLine),
        '',
        'A tradition to reflect on, not a promise of how things will go.',
      ].join('\n'),
    }))
}
