import type { ArtTime } from './engine/artTime'
import type { ChartInput, Gender, ZiHourRule } from './engine/chart'
import { BUILT_IN_PLACES, type Place } from './engine/places'

export interface FormState {
  name: string
  date: string // yyyy-mm-dd
  time: string // hh:mm
  timeUnknown: boolean
  place: Place | null
  manualZone: string
  manualLongitude: string
  manualLatitude: string
  gender: Gender
  useTrueSolarTime: boolean
  ziHourRule: ZiHourRule
  /** Korean, Zi Wei and Thai ways of counting the birth time; missing means the defaults. */
  artTime?: Partial<ArtTime>
}

export const DEFAULT_FORM: FormState = {
  name: '',
  date: '1990-01-01',
  time: '12:00',
  timeUnknown: false,
  place: BUILT_IN_PLACES[0],
  manualZone: '',
  manualLongitude: '',
  manualLatitude: '',
  gender: 'male',
  useTrueSolarTime: false,
  ziHourRule: 'next-day',
}

export function formToInput(f: FormState): ChartInput {
  const [year, month, day] = f.date.split('-').map(Number)
  if (!year || !month || !day) throw new Error('Enter a birth date.')
  let time: ChartInput['time'] = null
  if (!f.timeUnknown) {
    const [hour, minute] = f.time.split(':').map(Number)
    if (Number.isNaN(hour) || Number.isNaN(minute)) throw new Error('Enter a birth time, or tick "Time unknown".')
    time = { hour, minute }
  }
  let timeZone: string
  let longitude: number | undefined
  let latitude: number | undefined
  if (f.place) {
    timeZone = f.place.timeZone
    longitude = f.place.longitude
    latitude = f.place.latitude
  } else {
    timeZone = f.manualZone.trim()
    if (!timeZone) throw new Error('Enter a time zone, such as Asia/Bangkok.')
    try {
      new Intl.DateTimeFormat('en', { timeZone })
    } catch {
      throw new Error(`"${timeZone}" is not a time zone name. Try one like Asia/Bangkok.`)
    }
    if (f.manualLongitude.trim()) {
      longitude = Number(f.manualLongitude)
      if (Number.isNaN(longitude) || Math.abs(longitude) > 180) throw new Error('Longitude must be between -180 and 180.')
    }
    if ((f.manualLatitude ?? '').trim()) {
      latitude = Number(f.manualLatitude)
      if (Number.isNaN(latitude) || Math.abs(latitude) > 90) throw new Error('Latitude must be between -90 and 90.')
    }
  }
  return {
    date: { year, month, day },
    time,
    timeZone,
    longitude,
    latitude,
    placeName: f.place?.name,
    gender: f.gender,
    useTrueSolarTime: f.useTrueSolarTime,
    ziHourRule: f.ziHourRule,
    artTime: f.artTime,
  }
}

