import { useMemo, useState } from 'react'
import NumberInput from '../../shared/NumberInput'
import { usePeople } from '../../people/people'
import { ageOn, cycleAt, cycleLabel, dateNumbers, label, personalMonth, personalYear, single, universalMonth, universalYear, type DateNumbers, type YMD } from './numerology'
import { numerologyMonth, type NumDay } from './calendarDays'
import { CHALLENGE_TEXT, DAY_SUITS, PERSONAL_MONTH, PERSONAL_YEAR, THEME } from './texts'
import '../../calendar/calendar.css'
import './numerology.css'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const KEY = 'bazi.numerologyCalendar'

interface Me {
  name: string
  birth: YMD
  date: DateNumbers
}

function useMe(): Me | null {
  const s = usePeople()
  return useMemo(() => {
    const me = s.people.find((p) => p.id === s.meId)
    if (!me) return null
    const [year, month, day] = me.form.date.split('-').map(Number)
    if (!year || !month || !day) return null
    const birth = { year, month, day }
    return { name: me.form.name.trim() || 'you', birth, date: dateNumbers(birth) }
  }, [s])
}

export default function NumerologyCalendar() {
  const [ym, setYm] = useState<{ year: number; month: number }>(() => {
    const now = new Date()
    try {
      return { year: now.getFullYear(), month: now.getMonth() + 1, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
      return { year: now.getFullYear(), month: now.getMonth() + 1 }
    }
  })
  const [selected, setSelected] = useState<number>()
  const me = useMe()
  const set = (p: Partial<typeof ym>) => {
    const n = { ...ym, ...p }
    setYm(n)
    setSelected(undefined)
    localStorage.setItem(KEY, JSON.stringify(n))
  }
  const ok = ym.year >= 1 && ym.year <= 9999
  const days = useMemo(() => (ok ? numerologyMonth(ym.year, ym.month, me ?? undefined) : []), [ym, ok, me])
  const first = ok ? new Date(Date.UTC(ym.year, ym.month - 1, 1)).getUTCDay() : 0
  const [today] = useState(() => new Date())
  const isToday = (d: YMD) => d.year === today.getFullYear() && d.month === today.getMonth() + 1 && d.day === today.getDate()
  const sel = selected ? days[selected - 1] : undefined
  const py = me ? personalYear(me.birth, ym.year) : undefined
  const pm = me ? personalMonth(me.birth, ym.year, ym.month) : undefined

  return (
    <div className="calendar nu-cal">
      <h2>Numerology calendar</h2>
      <div className="controls">
        <label>
          Year <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          Month
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {MONTHS.map((m, k) => (
              <option key={m} value={k + 1}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </div>
      {ok && (
        <p className="small">
          {ym.year} is a Universal Year {cycleLabel(universalYear(ym.year))} and {MONTHS[ym.month - 1]} a Universal Month {cycleLabel(universalMonth(ym.year, ym.month))}: the mood everyone shares.
          {me && py && pm && (
            <>
              {' '}For {me.name} (Life Path {label(me.date.lifePath)}): Personal Year <b>{cycleLabel(py)}</b>, {PERSONAL_YEAR[py.value].theme.toLowerCase()}; Personal Month <b>{cycleLabel(pm)}</b>, {PERSONAL_MONTH[pm.value]}.
            </>
          )}
        </p>
      )}
      <p className="small muted">
        Each day shows its Universal Day number (U), the same for everyone.
        {me ? (
          <> The large number is {me.name}&apos;s Personal Day (birth month + birth day + the date, reduced). Gold marks days that equal the Life Path; green edges mark days in the same number family (1-5-7, 2-4-8 or 3-6-9), which flow easily; red edges mark days that equal the current Challenge number, when that lesson tends to show up. Numerology has no truly bad days, only days that suit some things better than others.</>
        ) : (
          <> Choose a person as &quot;me&quot; on the people page to see Personal Days.</>
        )}
      </p>
      <div className="grid">
        {WEEK.map((w) => (
          <div key={w} className="wd">
            {w}
          </div>
        ))}
        {Array.from({ length: first }, (_, k) => (
          <div key={`x${k}`} />
        ))}
        {days.map((d) => (
          <button key={d.date.day} className={`day nu-day feel-${d.feel}${selected === d.date.day ? ' selected' : ''}${isToday(d.date) ? ' today' : ''}`} onClick={() => setSelected(d.date.day)}>
            <span className="date">{d.date.day}</span>
            {d.pd && <span className="nu-pd">{d.pd.value}</span>}
            <span className="nu-ud">U {d.ud.value}</span>
            {(d.pd?.master || d.ud.master) && <span className="nu-badge gold">{d.pd?.master ?? d.ud.master}</span>}
          </button>
        ))}
      </div>
      {sel && <DayDetail d={sel} me={me} />}
    </div>
  )
}

function DayDetail({ d, me }: { d: NumDay; me: Me | null }) {
  const u = DAY_SUITS[d.ud.value]
  const ch = me ? me.date.challenges[cycleAt(me.date.challenges, ageOn(me.birth, d.date))].number.value : 0
  return (
    <section className="detail">
      <h3>
        {d.date.day} {MONTHS[d.date.month - 1]} {d.date.year}
      </h3>
      <p>
        <b>Universal Day {cycleLabel(d.ud)}</b> ({THEME[d.ud.value]}): a general mood for {u.suits}.
      </p>
      {me && d.pd && (
        <>
          <p className="personal">
            <b>
              Personal Day {cycleLabel(d.pd)} for {me.name}
            </b>
            : {THEME[d.pd.value]}. Good for {DAY_SUITS[d.pd.value].suits}. Less good for {DAY_SUITS[d.pd.value].avoid}.
            {d.pd.master && ` It passes through the master number ${d.pd.master}, so intuition and nerves are both heightened.`}
          </p>
          {d.feel === 'mine' && <p className="good-text">This day carries your Life Path number, {single(me.date.lifePath.value)}: a day when you are most yourself and your efforts land well.</p>}
          {d.feel === 'good' && <p className="good-text">This day is in the same number family as your Life Path, so things tend to flow.</p>}
          {d.feel === 'test' && <p className="bad-text">This day matches your current Challenge ({ch}): {CHALLENGE_TEXT[ch]}. Be patient with yourself.</p>}
        </>
      )}
    </section>
  )
}
