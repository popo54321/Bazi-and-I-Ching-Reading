import { useMemo, useState } from 'react'
import './calendar.css'
import { PURPOSES, findGoodDays, type GoodDay } from './goodDays'
import { enActivity } from './almanac'
import { analyseMyChart, myChartText, useMyChart } from '../shared/myChart'
import { TEN_GOD_EN } from '../shared/ganzhi'
import { assessPillar } from '../shared/flow'

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function DayCard({ d, withChart }: { d: GoodDay; withChart: boolean }) {
  const [open, setOpen] = useState(false)
  const a = d.almanac
  return (
    <div className={`good-day grade-${d.grade.toLowerCase()}`}>
      <div className="gd-head" onClick={() => setOpen(!open)}>
        <span className="gd-date">
          {d.date} <span className="muted">{d.weekday}</span>
        </span>
        <span className="cn">{d.stem + d.branch}</span>
        <span className={`grade ${d.grade.toLowerCase()}`}>{d.grade}</span>
        <span className="small muted">score {d.score > -50 ? d.score : '–'}</span>
      </div>
      {d.hours.length > 0 && (
        <div className="small">
          Best hours: {d.hours.map((h) => `${h.hour.range} (${h.hour.stem}${h.hour.branch})`).join(', ')}
        </div>
      )}
      <ul className="small">
        {d.reasons.map((r) => (
          <li key={r} className="harmony">{r}</li>
        ))}
        {d.warnings.map((r) => (
          <li key={r} className="tension">{r}</li>
        ))}
      </ul>
      <button className="link-btn small" onClick={() => setOpen(!open)}>
        {open ? 'Hide almanac' : 'Full almanac for this day'}
      </button>
      {open && (
        <div className="small almanac">
          <p>
            <b>Suitable 宜:</b> {a.yi.map((y) => `${y} ${enActivity(y)}`).join(', ')}
          </p>
          <p>
            <b>Avoid 忌:</b> {a.ji.map((y) => `${y} ${enActivity(y)}`).join(', ')}
          </p>
          <p>
            Officer {a.officer} {a.officerEn} · {a.yellowPath ? 'Yellow' : 'Black'} Path god {a.god} · Mansion {a.mansion} ({a.mansionLucky ? 'lucky' : 'unlucky'}) · Clashes{' '}
            {a.clashDesc} · Sha {a.shaDirection}
          </p>
          <p>
            Joy god {a.directions.joy} · Wealth god {a.directions.wealth} · Nobleman {a.directions.nobleman}
          </p>
          <p>Good spirits: {a.goodSpirits.join(' ')} · Bad spirits: {a.badSpirits.join(' ')}</p>
          {d.hours.map((h) => (
            <p key={h.hour.branch}>
              {h.hour.range} {h.hour.stem + h.hour.branch}: {h.reasons.join(', ')}
            </p>
          ))}
          {withChart && <p className="muted">Personal outlook for this day: {d.personal}.</p>}
        </div>
      )}
    </div>
  )
}

export default function GoodDaysView() {
  const my = useMyChart()
  const mine = useMemo(() => (my ? analyseMyChart(my) : null), [my])
  const [purposeId, setPurposeId] = useState('contract')
  const [from, setFrom] = useState(today)
  const [days, setDays] = useState(60)
  const [useChart, setUseChart] = useState(true)
  const [when, setWhen] = useState<'all' | 'weekdays' | 'weekends'>('all')
  const [daytime, setDaytime] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const purpose = PURPOSES.find((p) => p.id === purposeId)!

  const results = useMemo(() => {
    const [y, m, d] = from.split('-').map(Number)
    if (!y || !m || !d) return []
    return findGoodDays({
      purpose,
      from: { year: y, month: m, day: d },
      days: Math.min(Math.max(days, 1), 400),
      chart: useChart && mine ? { pillars: mine.pillars, strength: mine.analysis.strength } : undefined,
      weekdaysOnly: when === 'weekdays',
      weekendsOnly: when === 'weekends',
      daytimeOnly: daytime,
    })
  }, [purpose, from, days, useChart, mine, when, daytime])

  const ranked = [...results].filter((d) => d.grade !== 'Avoid').sort((a, b) => b.score - a.score)
  const shown = showAll ? results : ranked.slice(0, 10)

  return (
    <div className="calendar good-days">
      <h2>Good day finder 擇日</h2>
      <p className="small muted">
        Ranks each day by the Chinese almanac (suitable and unsuitable activities, Yellow and Black Path gods, the 12 Officers, the 28
        Mansions) and, when your chart is set, by your useful elements and clashes with your own pillars. Days that clash your day
        branch or that the almanac rules out are left out.
      </p>
      <div className="controls">
        <label>
          What for
          <select value={purposeId} onChange={(e) => setPurposeId(e.target.value)}>
            {PURPOSES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.en} · {p.th}
              </option>
            ))}
          </select>
        </label>
        <label>
          From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label>
          Days to search <input type="number" min={1} max={400} value={days} onChange={(e) => setDays(Number(e.target.value))} />
        </label>
        <label>
          Which days
          <select value={when} onChange={(e) => setWhen(e.target.value as typeof when)}>
            <option value="all">Any day</option>
            <option value="weekdays">Weekdays only</option>
            <option value="weekends">Weekends only</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={daytime} onChange={(e) => setDaytime(e.target.checked)} /> Daytime hours only (07:00–21:00)
        </label>
        <label className="check">
          <input type="checkbox" checked={useChart} disabled={!mine} onChange={(e) => setUseChart(e.target.checked)} /> Use my chart
          {my ? ` (${myChartText(my)})` : ''}
        </label>
      </div>
      {!my && <p className="small">Set your chart on the Chart tab (the "This is my chart" button) to make the picks personal.</p>}
      {mine && useChart && (
        <p className="small muted">
          Your useful elements: {mine.analysis.strength.favourable.join(', ')}. Days with these elements, and days that combine with your
          day branch, score higher.
        </p>
      )}
      <p>
        {ranked.length} good days found in {results.length} searched.{' '}
        <button className="link-btn" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Show the best 10' : 'Show every day in order'}
        </button>
      </p>
      <div className="good-list">
        {shown.map((d) => (
          <DayCard key={d.date} d={d} withChart={!!(useChart && mine)} />
        ))}
      </div>
      {mine && shown.length > 0 && (
        <p className="small muted">
          Ten Gods of the top day for you: {(() => {
            const f = assessPillar(shown[0].stem, shown[0].branch, mine.pillars, mine.analysis.strength)
            return `${TEN_GOD_EN[f.stemTenGod]} / ${TEN_GOD_EN[f.branchTenGod]}`
          })()}
          .
        </p>
      )}
    </div>
  )
}
