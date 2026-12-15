// The Year ahead page: twelve months for the person marked "me", read by every art with a monthly
// cycle, with the dates in the window when something bigger turns over.
import { useMemo, useState } from 'react'
import '../calendar/calendar.css'
import './yearahead.css'
import { useGdPerson } from '../calendar/gooddays/useGdPerson'
import { usePageArt } from '../systems/pageTheme'
import { fmtYmd, YA_ART, yearAhead, type Tone, type YaMonth } from './yearAhead'

const TONE_WORD: Record<Tone, string> = { good: 'Good', mixed: 'Mixed', hard: 'Hard', neutral: 'Not rated' }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** This month in Bangkok, and the twelve after it, as start choices. */
function startChoices(now = new Date()) {
  const d = new Date(now.getTime() + 7 * 3_600_000)
  const y = d.getUTCFullYear()
  const m = d.getUTCMonth() + 1
  return Array.from({ length: 13 }, (_, k) => {
    const year = y + Math.floor((m - 1 + k) / 12)
    const month = ((m - 1 + k) % 12) + 1
    return { year, month, key: `${year}-${month}`, label: `${MONTHS[month - 1]} ${year}${k === 0 ? ' (this month)' : ''}` }
  })
}

function MonthCard({ m }: { m: YaMonth }) {
  return (
    <div className={`card ya-month ya-${m.tone}`}>
      <h3>
        {m.label} <span className={`ya-tone ${m.tone}`}>{TONE_WORD[m.tone]}</span>
        {m.tone !== 'neutral' && (
          <span className="small muted">
            {' '}
            {m.good} of {m.arts.filter((a) => a.tone !== 'neutral').length} say good{m.hard ? `, ${m.hard} hard` : ''}
          </span>
        )}
      </h3>
      <ul className="ya-arts">
        {m.arts.map((a) => (
          <li key={a.art}>
            <span className="ya-art-name">{YA_ART[a.art]?.name ?? a.art}</span>
            <span className={`ya-tone ${a.tone}`}>{TONE_WORD[a.tone]}</span>
            <span className="small">
              <b>{a.title}.</b> {a.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** What the four marks mean, shown above the months so nobody has to guess. */
function ToneKey() {
  return (
    <div className="card ya-key small">
      <p>
        <b>How to read the marks.</b> Each art gives its own mark for the month:
      </p>
      <ul>
        <li>
          <span className="ya-tone good">Good</span> the art says the month works in your favour.
        </li>
        <li>
          <span className="ya-tone mixed">Mixed</span> the art sees help and trouble in about equal measure, or nothing strong either way.
        </li>
        <li>
          <span className="ya-tone hard">Hard</span> the art warns of trouble, so take more care.
        </li>
        <li>
          <span className="ya-tone neutral">Not rated</span> the art says what the month is about but does not call it good or bad. Numerology and Thai work
          this way, so they are left out of the count.
        </li>
      </ul>
      <p>
        The mark beside each month comes from counting the arts that rate it. It is Good when the arts saying good outnumber those saying hard by at least a
        third of the arts that rate the month, Hard the other way round, and Mixed otherwise. With five arts rating, that means a lead of two.
      </p>
    </div>
  )
}

export default function YearAheadPage() {
  usePageArt(null)
  const who = useGdPerson()
  const choices = useMemo(() => startChoices(), [])
  const [startKey, setStartKey] = useState(choices[0].key)
  const start = choices.find((c) => c.key === startKey) ?? choices[0]
  const person = who?.person ?? null
  // About half a second of sums, so only when the person or the start month changes.
  const ya = useMemo(() => (person ? yearAhead(person, { year: start.year, month: start.month }) : null), [person, start.year, start.month])

  if (!who || !person || !ya) {
    return (
      <div className="calendar year-ahead">
        <h2>Year ahead 流年</h2>
        <p className="card">The year ahead is read from a birth chart. Enter birth details on the Birth details tab, then come back here.</p>
      </div>
    )
  }

  const shown = Object.entries(YA_ART).filter(([id]) => id !== 'ziwei' || (person.timeKnown && person.ziwei))
  return (
    <div className="calendar year-ahead">
      <h2>Year ahead 流年</h2>
      <p className="muted">
        Twelve months for {who.name}, from {start.label.replace(' (this month)', '')}. Each art reads the months its own way; a month is marked good or hard
        when clearly more of them lean that way.
      </p>
      <div className="controls">
        <label>
          Starting
          <select value={startKey} onChange={(e) => setStartKey(e.target.value)}>
            {choices.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="card ya-summary">
        <p>
          <b>Best months:</b> {ya.best.length ? ya.best.map((m) => m.label).join(', ') : 'no month stands out as clearly good'}.
        </p>
        <p>
          <b>Hardest months:</b> {ya.hardest.length ? ya.hardest.map((m) => m.label).join(', ') : 'no month stands out as clearly hard'}.
        </p>
        <div className="ya-strip" aria-label="Month by month">
          {ya.months.map((m) => (
            <span key={m.label} className={`ya-cell ${m.tone}`} title={`${m.label}: ${TONE_WORD[m.tone]}`}>
              {MONTHS[m.month - 1].slice(0, 3)}
            </span>
          ))}
        </div>
      </div>

      {ya.events.length > 0 && (
        <>
          <h3>Dates to note</h3>
          <ul className="ya-events">
            {ya.events.map((e, k) => (
              <li key={k}>
                <span className="ya-date">{fmtYmd(e.date)}</span>
                <span className="ya-art-name">{YA_ART[e.art]?.name ?? e.art}</span>
                <span className="small">
                  <b>{e.title}.</b> {e.text}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>Month by month</h3>
      <ToneKey />
      {ya.months.map((m) => (
        <MonthCard key={m.label} m={m} />
      ))}

      <details className="small muted ya-how">
        <summary>How each art reads the year</summary>
        <ul>
          {shown.map(([id, a]) => (
            <li key={id}>
              <b>{a!.name}:</b> {a!.how}.
            </li>
          ))}
          <li>
            <b>Feng shui</b> is left out: its Flying Stars read a home, not a person.
          </li>
          {!person.timeKnown && (
            <li>
              <b>Zi Wei</b> is left out because the birth time is not known.
            </li>
          )}
          <li>Numerology and Thai say what the month is about without calling it good or hard, so they show as “Not rated” and do not count towards the month’s mark.</li>
        </ul>
      </details>
    </div>
  )
}
