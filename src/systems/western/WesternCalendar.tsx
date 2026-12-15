import { useMemo, useState } from 'react'
import NumberInput from '../../shared/NumberInput'
import { usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import { POINT_GLYPH, SIGN_GLYPH, fmtDeg, placePoint, BODIES, type Point } from '../../astro/ephemeris'
import { transits, westernChart } from './western'
import { ASPECT_TEXT, POINT_TEXT } from './texts'
import { HOUR_USE, QUARTER, planetaryHours, retroPeriods, westernMonth, type WDay, type WEvent } from './westernDays'
import '../../calendar/calendar.css'
import './western.css'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const KEY = 'bazi.westernCalendar'
const BANGKOK = { latitude: 13.7563, longitude: 100.5018 }
const hm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
const dm = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`
const name = (k: string) => (k === 'Node' ? 'North Node' : k)

function useMe() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const me = s.people.find((p) => p.id === s.meId)
    if (!me) return null
    const { chart } = chartFor(me.form, zi)
    if (!chart) return null
    const { latitude, longitude } = chart.input
    const natal = westernChart(chart.utcMillis, { timeKnown: !!chart.input.time, latitude, longitude })
    return { name: me.form.name.trim() || 'you', natal, place: latitude != null && longitude != null ? { latitude, longitude } : null }
  }, [s, zi])
}

function eventText(e: WEvent): string {
  if (e.kind === 'ingress') return `${POINT_GLYPH[e.body]} ${e.body} enters ${SIGN_GLYPH[e.to]} ${e.to}`
  if (e.kind === 'station') return `${POINT_GLYPH[e.body]} ${e.body} turns ${e.direct ? 'direct' : 'retrograde'}`
  if (e.kind === 'phase') return `${QUARTER[e.quarter].glyph} ${QUARTER[e.quarter].name}`
  return `${e.solar ? 'Solar' : 'Lunar'} eclipse (${e.type})`
}

export default function WesternCalendar() {
  const [ym, setYm] = useState<{ year: number; month: number }>(() => {
    const now = new Date()
    try {
      return { year: now.getFullYear(), month: now.getMonth() + 1, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
      return { year: now.getFullYear(), month: now.getMonth() + 1 }
    }
  })
  const [selected, setSelected] = useState<string>()
  const me = useMe()
  const set = (p: Partial<typeof ym>) => {
    const n = { ...ym, ...p }
    setYm(n)
    localStorage.setItem(KEY, JSON.stringify(n))
  }
  const ok = ym.year >= 1700 && ym.year <= 2200
  const days = useMemo(() => (ok ? westernMonth(ym.year, ym.month) : []), [ym, ok])
  const retro = useMemo(() => (ok ? retroPeriods(ym.year) : []), [ym.year, ok])
  const sel = days.find((d) => d.iso === selected)
  const sunSign = me?.natal.planets[0].sign
  const ascSign = me?.natal.asc?.sign

  return (
    <div className="calendar">
      <h2>Western astrology calendar</h2>
      <div className="controls">
        <label>
          Year <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          Month
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {MONTHS.map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      {!ok && <p className="error">This calendar covers 1700 to 2200.</p>}
      <p className="small muted">
        Times are in this device's time zone. Each day shows the Moon's sign at noon, moon phases, planets changing sign and planets turning backwards (retrograde) or forwards.
        {me && sunSign && <> Days when the Moon is in your Sun sign ({sunSign}){ascSign ? ` or rising sign (${ascSign})` : ''} are underlined: you tend to feel more yourself and noticed.</>}
      </p>
      <div className="grid">
        {WEEK.map((w) => (
          <div key={w} className="wd">{w}</div>
        ))}
        {Array.from({ length: days[0]?.date.getDay() ?? 0 }, (_, k) => <div key={`x${k}`} />)}
        {days.map((d) => {
          const mine = me && (d.moonSign === sunSign || d.moonSign === ascSign)
          return (
            <button key={d.iso} className={`day ${mine ? 'v-favourable' : ''} ${d.iso === selected ? 'selected' : ''}`} onClick={() => setSelected(d.iso)}>
              <span className="date">{d.date.getDate()}</span>
              <span className="lunar">☽ {SIGN_GLYPH[d.moonSign]} {d.moonSign.slice(0, 3)}</span>
              {d.events
                .filter((e) => e.kind !== 'ingress' || e.body !== 'Moon')
                .map((e, i) => (
                  <span key={i} className={`term ${e.kind === 'phase' || e.kind === 'eclipse' ? 'jie' : ''}`}>{eventText(e).split(' ').slice(0, e.kind === 'phase' ? 3 : 4).join(' ')}</span>
                ))}
            </button>
          )
        })}
      </div>
      {sel && <WesternDayDetail d={sel} me={me} />}
      <section>
        <h3>Retrograde periods in {ym.year}</h3>
        <p className="small muted">When a planet seems to move backwards, its matters slow down and come back for review. Mercury retrograde is the best known: double-check messages, travel and contracts.</p>
        <ul className="small">
          {retro.map((r, i) => (
            <li key={i}>
              {POINT_GLYPH[r.body]} {r.body}: {dm(r.from)} {r.from.getFullYear()} to {dm(r.to)} {r.to.getFullYear()}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function WesternDayDetail({ d, me }: { d: WDay; me: ReturnType<typeof useMe> }) {
  const noon = new Date(d.date.getFullYear(), d.date.getMonth(), d.date.getDate(), 12)
  const place = me?.place ?? BANGKOK
  const hours = planetaryHours(d.date, place.latitude, place.longitude)
  const tr = me ? transits(me.natal, noon) : []
  const phaseAngle = d.phase
  const phaseName = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'][Math.floor((((phaseAngle + 22.5) % 360) + 360) % 360 / 45) % 8]
  const nowHour = hours?.find((h) => h.from <= new Date() && new Date() < h.to)
  return (
    <section className="detail">
      <h3>
        {d.date.getDate()} {MONTHS[d.date.getMonth()]} {d.date.getFullYear()} ({WEEK[d.date.getDay()]})
      </h3>
      <p>
        Moon in <b>{SIGN_GLYPH[d.moonSign]} {d.moonSign}</b> at noon · {phaseName}, {Math.round(((1 - Math.cos((phaseAngle * Math.PI) / 180)) / 2) * 100)}% lit
      </p>
      {d.events.length > 0 && (
        <ul>
          {d.events.map((e, i) => (
            <li key={i}>
              {hm(e.at)}: {eventText(e)}
              {e.kind === 'phase' ? `, ${QUARTER[e.quarter].text}.` : ''}
              {e.kind === 'ingress' && e.body !== 'Moon' ? `: ${POINT_TEXT[e.body].role} takes on the style of ${e.to}.` : ''}
              {e.kind === 'station' ? (e.direct ? ': its matters start moving forward again.' : ': its matters slow down and come back for review.') : ''}
            </li>
          ))}
        </ul>
      )}
      <h4>Planets at noon</h4>
      <div className="hours">
        {BODIES.map((b) => {
          const p = placePoint(b, noon)
          return (
            <span key={b}>
              {POINT_GLYPH[b]} {b} <b>{fmtDeg(p)}</b>
              {p.retrograde ? ' ℞' : ''}
            </span>
          )
        })}
      </div>
      {me && (
        <>
          <h4>Slow planets touching {me.name === 'you' ? 'your' : `${me.name}'s`} chart</h4>
          {tr.length ? (
            <ul className="small">
              {tr.map((a, i) => (
                <li key={i} className={a.nature === 'tension' ? 'tension' : a.nature === 'harmony' ? 'harmony' : ''}>
                  {name(a.a)} {a.glyph} your {name(a.b)} ({a.name.toLowerCase()}, {a.orb}°): {ASPECT_TEXT[a.name]}.
                </li>
              ))}
            </ul>
          ) : (
            <p className="small">No exact slow-planet aspects to your chart on this day.</p>
          )}
        </>
      )}
      {hours && (
        <>
          <h4>Planetary hours</h4>
          <p className="small muted">
            An old European and Arabic tradition: each daylight and night-time hour (a twelfth of the time from sunrise to sunset, or sunset to sunrise) is ruled by a planet. Worked out for {me?.place ? 'your birth place' : 'Bangkok'}.
          </p>
          <div className="hours">
            {hours.map((h) => (
              <span key={`${h.night}${h.index}`} className={nowHour === h ? 'now-hour' : ''} title={HOUR_USE[h.ruler]}>
                {hm(h.from)}–{hm(h.to)} <b>{POINT_GLYPH[h.ruler as Point]} {h.ruler}</b>
              </span>
            ))}
          </div>
          <ul className="small">
            {Object.entries(HOUR_USE).map(([k, v]) => (
              <li key={k}>
                {POINT_GLYPH[k as Point]} {k} hours suit {v}.
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
