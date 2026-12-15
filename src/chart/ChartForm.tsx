import { useEffect, useRef, useState } from 'react'
import type { Gender, ZiHourRule } from './engine/chart'
import { BUILT_IN_PLACES, searchPlaces, type Place } from './engine/places'
import type { FormState } from './formState'
import { artTimeOf, type ArtTime } from './engine/artTime'

export interface TimeNotes {
  solar?: string
  zi?: string
  saju?: string
  ziwei?: string
  thai?: string
}

interface Props {
  value: FormState
  onChange: (f: FormState) => void
  /** What the time choices do to this particular birth. */
  timeNotes?: TimeNotes
  /** Show the details read-only (a locked person). */
  locked?: boolean
}

export default function ChartForm({ value: f, onChange, timeNotes, locked = false }: Props) {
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
    <form className={`card chart-form${locked ? ' locked' : ''}`} onSubmit={(e) => e.preventDefault()}>
      <fieldset className="lock-fieldset" disabled={locked}>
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
          Birth time <span className="muted small">(as on the clock)</span>
          <input type="time" value={f.time} disabled={f.timeUnknown} onChange={(e) => set('time', e.target.value)} />
          <span className="check small">
            <input type="checkbox" checked={f.timeUnknown} onChange={(e) => set('timeUnknown', e.target.checked)} /> Time unknown
          </span>
        </label>
        <fieldset>
          <legend>Gender</legend>
          {(['male', 'female'] as Gender[]).map((g) => (
            <span key={g} className="check">
              <input type="radio" name="gender" checked={f.gender === g} onChange={() => set('gender', g)} />{' '}
              {g === 'male' ? 'Male' : 'Female'}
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
              <label>
                Latitude <span className="muted small">(° north, negative for south)</span>
                <input value={f.manualLatitude ?? ''} onChange={(e) => set('manualLatitude', e.target.value)} placeholder="13.75" />
              </label>
            </div>
          )}
        </div>
        <fieldset className="time-options">
          <legend>How to count the birth time</legend>
          <div className="option-block">
            <span className="check">
              <input type="checkbox" checked={f.useTrueSolarTime} onChange={(e) => set('useTrueSolarTime', e.target.checked)} />{' '}
              <b>Use sun time</b> (true solar time)
            </span>
            <details className="explain small">
              <summary>What is this, and should I tick it?</summary>
              <p>
                Clocks follow a time zone, so everyone in a zone shares one clock time. The sun does not: it reaches its highest point a few minutes
                earlier in the east of a zone and later in the west, and the Earth's tilted orbit shifts it by up to 16 minutes through the year.
              </p>
              <p>
                Chinese astrology was built on sun time. Ticking this box moves your birth time to where the sun actually was. Most traditional masters
                tick it; many popular websites do not, which is why two sites can give different hour pillars.
              </p>
              <p>
                It only matters when the birth time is close to the start of a two-hour period (an odd hour such as 09:00 or 11:00). The line below
                tells you whether it changes anything for this birth. Korean Saju and Zi Wei follow this box unless you set them below. Thai,
                Western, Hindu and Nine Star Ki readings use the real sky, so it does not touch them.
              </p>
            </details>
            {timeNotes?.solar && <div className="time-note small">{timeNotes.solar}</div>}
          </div>
          <div className="option-block">
            <label className="small">
              <b>Births between 23:00 and midnight</b> count as
              <select value={f.ziHourRule} onChange={(e) => set('ziHourRule', e.target.value as ZiHourRule)}>
                <option value="next-day">the next day (classical rule)</option>
                <option value="same-day">the same day (modern rule)</option>
              </select>
            </label>
            <details className="explain small">
              <summary>Why is there a choice?</summary>
              <p>
                The Chinese day starts with the 子 (Rat) hour, which runs from 23:00 to 01:00. The classical rule therefore starts the new day at
                23:00. Some modern schools keep the calendar day until midnight. This is shared with the calendar, and Korean Saju and Zi Wei
                follow it unless you set them below.
              </p>
            </details>
            {timeNotes?.zi && <div className="time-note small">{timeNotes.zi}</div>}
          </div>
          <ArtTimeChoices value={artTimeOf(f)} onChange={(k, v) => set('artTime', { ...f.artTime, [k]: v })} notes={timeNotes} />
        </fieldset>
      </div>
      </fieldset>
    </form>
  )
}

/** Korean Saju, Zi Wei and Thai each have their own way of counting the birth time. */
function ArtTimeChoices({ value: t, onChange, notes }: { value: ArtTime; onChange: <K extends keyof ArtTime>(k: K, v: ArtTime[K]) => void; notes?: TimeNotes }) {
  const sameAs = (art: 'saju' | 'ziwei', label: string, explain: string) => (
    <div className="option-block">
      <b>{label}</b>
      <div className="art-time-row small">
        <label>
          Sun time
          <select value={t[`${art}Solar`]} onChange={(e) => onChange(`${art}Solar`, e.target.value as ArtTime['sajuSolar'])}>
            <option value="bazi">same as Bazi</option>
            <option value="on">use sun time</option>
            <option value="off">use clock time</option>
          </select>
        </label>
        <label>
          23:00 to midnight
          <select value={t[`${art}Zi`]} onChange={(e) => onChange(`${art}Zi`, e.target.value as ArtTime['sajuZi'])}>
            <option value="bazi">same as Bazi</option>
            <option value="next-day">the next day</option>
            <option value="same-day">the same day</option>
          </select>
        </label>
      </div>
      <details className="explain small">
        <summary>Why might this differ from Bazi?</summary>
        <p>{explain}</p>
      </details>
      {notes?.[art] && <div className="time-note small">{notes[art]}</div>}
    </div>
  )
  return (
    <fieldset className="art-time">
      <legend>Each art’s own way</legend>
      {sameAs(
        'saju',
        'Korean Saju 사주',
        'Most Korean 만세력 apps use sun time: Korea’s clocks follow 135°E while Seoul lies near 127°E, so the hours start about 30 minutes late (23:30, 01:30 and so on). Korean schools also split on 야자시 (night 子 hour): some keep a birth between 23:00 and midnight on the same day, others move it to the next.',
      )}
      {sameAs(
        'ziwei',
        'Zi Wei 紫微斗數',
        'Zi Wei uses only the lunar date and the two-hour period of birth. Some Zi Wei teachers read clock time where Bazi masters use sun time, and books disagree on whether a birth after 23:00 belongs to the next lunar day (早子 and 晚子).',
      )}
      <div className="option-block">
        <label className="small">
          <b>Thai ไทย:</b> the birth day starts at
          <select value={t.thaiDayStart} onChange={(e) => onChange('thaiDayStart', e.target.value as ArtTime['thaiDayStart'])}>
            <option value="six">06:00 (the textbook rule)</option>
            <option value="sunrise">sunrise at the birth place</option>
            <option value="midnight">midnight (the calendar date)</option>
          </select>
        </label>
        <details className="explain small">
          <summary>Why does this matter?</summary>
          <p>
            Thai astrology reads your birth day for วันเกิด and ทักษา. The textbook starts the day at 06:00, so a birth at 03:00 on a Friday counts as
            Thursday. Some astrologers start it at the real sunrise, and many apps simply use the calendar date. Wednesday after 18:00 is ราหู
            under every rule.
          </p>
        </details>
        {notes?.thai && <div className="time-note small">{notes.thai}</div>}
      </div>
      <p className="small muted">
        Nothing to choose for the others: Western, Hindu and Nine Star Ki read the exact moment of birth, the Hindu day already starts at sunrise
        as the tradition sets it, and feng shui and numerology use only the date.
      </p>
    </fieldset>
  )
}
