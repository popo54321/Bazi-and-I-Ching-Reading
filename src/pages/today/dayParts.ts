// Shared parts of the day reading: weekday and rating words, the saved choices,
// and every art's verdict on one day.
import type { ArtId } from '../../arts/types.ts'
import { PURPOSES } from '../../calendar/purposes.ts'
import { findDays } from '../../calendar/gooddays/finder.ts'
import { ART_ORDER, artNameIn, hm, type ArtDay, type Place, type SlotRating } from '../../calendar/gooddays/types.ts'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import { BANGKOK } from '../../core/time/index.ts'
import { tr, type Lang, type Tr } from '../../i18n/lang.ts'
import { KEYS, readJson } from '../../core/store/index.ts'
import { TODAY_IN_GROUP } from '../../core/tone/index.ts'

export const WEEK: Tr[] = [
  { en: 'Sunday', th: 'วันอาทิตย์' },
  { en: 'Monday', th: 'วันจันทร์' },
  { en: 'Tuesday', th: 'วันอังคาร' },
  { en: 'Wednesday', th: 'วันพุธ' },
  { en: 'Thursday', th: 'วันพฤหัสบดี' },
  { en: 'Friday', th: 'วันศุกร์' },
  { en: 'Saturday', th: 'วันเสาร์' },
]
export const WORD: Record<SlotRating, Tr> = { good: { en: 'Good', th: 'ดี' }, fair: { en: 'Fair', th: 'พอใช้' }, poor: { en: 'Poor', th: 'ไม่ดี' } }
const IN_GROUP: Partial<Record<ArtId, Tr>> = TODAY_IN_GROUP
export const end = (m: number) => (m >= 1440 ? '24:00' : hm(m))

export interface Saved {
  purpose: string
  place: 'bangkok' | 'birth'
  waking: boolean
  /** Arts the person has switched off with the filter. */
  hidden: ArtId[]
}
export function load(): Saved {
  const d: Saved = { purpose: 'any', place: 'bangkok', waking: false, hidden: [] }
  try {
    const v = readJson<Partial<Saved>>(KEYS.today, {})
    return {
      purpose: PURPOSES.some((p) => p.id === v.purpose) ? v.purpose! : d.purpose,
      place: v.place === 'birth' ? 'birth' : 'bangkok',
      waking: typeof v.waking === 'boolean' ? v.waking : d.waking,
      hidden: Array.isArray(v.hidden) ? v.hidden.filter((a): a is ArtId => ART_ORDER.includes(a as ArtId)) : [],
    }
  } catch {
    return d
  }
}

export const artName = (a: ArtId) => (IN_GROUP[a] ? tr(IN_GROUP[a]) : artNameIn(a))
export const placeName = (p: Place) => (p === BANGKOK ? tr({ en: p.name, th: 'กรุงเทพฯ' }) : p.name)

/** Every art's verdict on one day (ISO date) at a place. */
export function artsFor(iso: string, purposeId: string, place: Place, waking: boolean, person: GdPerson | null, lang: Lang = 'en'): ArtDay[] {
  const [year, month, day] = iso.split('-').map(Number)
  const purpose = PURPOSES.find((p) => p.id === purposeId) ?? PURPOSES[0]
  return findDays(ART_ORDER, { purpose, from: { year, month, day }, days: 1, person, place, daytimeOnly: waking, lang })[0]?.arts ?? []
}

/** The weekday (0 = Sunday) of an ISO date. */
export const weekdayOf = (d: { year: number; month: number; day: number }) => new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay()

/** An ISO date as year, month and day. */
export const ymdOfIso = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number)
  return { year, month, day }
}
