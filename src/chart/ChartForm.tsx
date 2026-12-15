import { useEffect, useRef, useState } from 'react'
import type { Gender, ZiHourRule } from './engine/chart'
import { BUILT_IN_PLACES, searchPlaces, type Place } from './engine/places'
import type { FormState } from './formState'

interface Props {
  value: FormState
  onChange: (f: FormState) => void
}

export default function ChartForm({ value: f, onChange }: Props) {
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => onChange({ ...f, [k]: v })
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Place[]>([])
  const [searching, setSearching] = useState(false)
  const abort = useRef<AbortController | null>(null)

  useEffect(() => {
    if (query.trim().length < 2) return
    const t = setTimeout(() => {
      abort.current?.abort()
      const ac = new AbortController()
      abort.current = ac
      setSearching(true)
      searchPlaces(query, ac.signal)
        .then(setResults)
        .catch(() => {})
        .finally(() => setSearching(false))
    }, 300)
    return () => clearTimeout(t)
  }, [query])

  const manual = f.place === null

  return (
    <form className="card chart-form" onSubmit={(e) => e.preventDefault()}>
      <div className="row">
        <label>
          Name <span className="muted small">(optional)</span>
          <input value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Po" />
        </label>
        <label>
          Birth date
          <input type="date" value={f.date} min="1800-01-01" max="2200-12-31" onChange={(e) => set('date', e.target.value)} required />
        </label>
        <label>
          Birth time
          <input type="time" value={f.time} disabled={f.timeUnknown} onChange={(e) => set('time', e.target.value)} />
          <span className="check small">
            <input type="checkbox" checked={f.timeUnknown} onChange={(e) => set('timeUnknown', e.target.checked)} /> Time unknown
          </span>
        </label>
        <fieldset>
          <legend>Gender</legend>
          {(['male', 'female', 'unspecified'] as Gender[]).map((g) => (
            <span key={g} className="check">
              <input type="radio" name="gender" checked={f.gender === g} onChange={() => set('gender', g)} />{' '}
              {g === 'unspecified' ? 'Not given' : g[0].toUpperCase() + g.slice(1)}
            </span>
          ))}
        </fieldset>
      </div>

      <div className="row">
        <div className="place">
          <label>
            Birth place
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                if (e.target.value.trim().length < 2) setResults([])
              }}
              placeholder={f.place ? `${f.place.name}, ${f.place.country}` : 'Search a city'}
            />
          </label>
          {searching && <div className="muted small">Searching…</div>}
          {results.length > 0 && (
            <ul className="place-results">
              {results.map((p, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({ ...f, place: p })
                      setQuery('')
                      setResults([])
                    }}
                  >
                    {p.name}, {p.country} <span className="muted small">{p.timeZone}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="small muted">
            {f.place ? (
              <>
                Using <b>{f.place.name}</b> · {f.place.timeZone} · {f.place.longitude.toFixed(2)}° ·{' '}
                <button type="button" className="link" onClick={() => set('place', null)}>
                  enter time zone by hand
                </button>
              </>
            ) : (
              <button type="button" className="link" onClick={() => set('place', BUILT_IN_PLACES[0])}>
                back to city search
              </button>
            )}
          </div>
          {manual && (
            <div className="row">
              <label>
                Time zone <span className="muted small">(IANA, e.g. Asia/Bangkok)</span>
                <input value={f.manualZone} onChange={(e) => set('manualZone', e.target.value)} placeholder="Asia/Bangkok" />
              </label>
              <label>
                Longitude <span className="muted small">(° east, negative for west)</span>
                <input value={f.manualLongitude} onChange={(e) => set('manualLongitude', e.target.value)} placeholder="100.5" />
              </label>
            </div>
          )}
        </div>
        <fieldset>
          <legend>Options</legend>
          <span className="check">
            <input type="checkbox" checked={f.useTrueSolarTime} onChange={(e) => set('useTrueSolarTime', e.target.checked)} /> Use
            true solar time
          </span>
          <label className="small">
            Hour 23:00–00:00 belongs to
            <select value={f.ziHourRule} onChange={(e) => set('ziHourRule', e.target.value as ZiHourRule)}>
              <option value="next-day">the next day (day changes at 23:00)</option>
              <option value="same-day">the same day (day changes at midnight)</option>
            </select>
          </label>
        </fieldset>
      </div>
    </form>
  )
}
