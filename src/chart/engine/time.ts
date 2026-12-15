// Time helpers: time-zone offsets and true solar time.

export interface LocalDateTime {
  year: number
  month: number // 1-12
  day: number
  hour: number
  minute: number
}

/** Offset in minutes (local minus UTC) of an IANA time zone at a given UTC instant. */
export function zoneOffsetMinutes(timeZone: string, utcMillis: number): number {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = Object.fromEntries(fmt.formatToParts(new Date(utcMillis)).map((p) => [p.type, p.value]))
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  )
  return Math.round((asUtc - Math.floor(utcMillis / 1000) * 1000) / 60000)
}

/**
 * Convert a wall-clock time in an IANA zone to a UTC instant (ms).
 * Handles daylight saving and historical offsets via the platform's zone database.
 * For a time that falls in a DST gap or overlap, picks the earlier valid reading.
 */
export function localToUtc(t: LocalDateTime, timeZone: string): number {
  const naive = Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute)
  let guess = naive - zoneOffsetMinutes(timeZone, naive) * 60000
  // Second pass settles cases where the offset differs either side of the instant.
  guess = naive - zoneOffsetMinutes(timeZone, guess) * 60000
  return guess
}

/** Read a UTC instant as wall-clock time at a fixed offset (minutes east of UTC). */
export function utcToFixedOffset(utcMillis: number, offsetMinutes: number): LocalDateTime & { second: number } {
  const d = new Date(utcMillis + offsetMinutes * 60000)
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
  }
}

/**
 * Equation of time in minutes (apparent solar time minus mean solar time),
 * NOAA approximation. Accurate to about half a minute.
 */
export function equationOfTimeMinutes(utcMillis: number): number {
  const d = new Date(utcMillis)
  const start = Date.UTC(d.getUTCFullYear(), 0, 1)
  const dayOfYear = Math.floor((utcMillis - start) / 86400000) + 1
  const hour = d.getUTCHours() + d.getUTCMinutes() / 60
  const isLeap = new Date(Date.UTC(d.getUTCFullYear(), 1, 29)).getUTCMonth() === 1
  const g = ((2 * Math.PI) / (isLeap ? 366 : 365)) * (dayOfYear - 1 + (hour - 12) / 24)
  return (
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g))
  )
}

/**
 * True (apparent) solar time offset from UTC in minutes for a longitude at an instant:
 * 4 minutes per degree east, plus the equation of time.
 */
export function trueSolarOffsetMinutes(longitude: number, utcMillis: number): number {
  return longitude * 4 + equationOfTimeMinutes(utcMillis)
}
