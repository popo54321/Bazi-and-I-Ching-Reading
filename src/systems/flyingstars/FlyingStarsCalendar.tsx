import { useMemo, useState } from 'react'
import NumberInput from '../../shared/NumberInput'
import { enActivity } from '../../calendar/almanac'
import { usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import { STARS, board, solarYearMonth } from '../ninestar/ninestar'
import { ACTIVITY_EN, ACTIVITY_SHORT, avoidDay, clashesPerson, fsMonth, type Activity, type FsDay } from './calendarDays'
import { BRANCH_ANIMAL, BRANCHES, monthOverlay, yearBranchOf, yearOverlay, type Overlay, type Palace } from './flyingstars'
import { SimpleGrid } from './FsGrid'
import { homeChart, loadHomes, type Home } from './home'
import { MONTHS_EN, OFFICER_TEXT, PALACE_EN, SOLAR_MONTH_START, STAR_FS } from './texts'
import '../../calendar/calendar.css'
import './flyingstars.css'

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const KEY = 'bazi.flyingstarsCalendar'
const ACTS: Activity[] = ['move', 'renovate', 'start']

function useMe() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const me = s.people.find((p) => p.id === s.meId) ?? s.people.find((p) => p.id === s.activeId)
    if (!me) return null
    const { chart } = chartFor(me.form, zi)
    if (!chart) return null
    const sy = solarYearMonth(chart.utcMillis).year
    return { name: me.form.name.trim() || 'you', yearBranch: yearBranchOf(sy), homes: loadHomes(me.id) }
  }, [s, zi])
}

function marks(o: Overlay, year?: Overlay): Partial<Record<Palace, string[]>> {
  const m: Partial<Record<Palace, string[]>> = {}
  const add = (p: Palace, t: string) => (m[p] = [...(m[p] ?? []), t])
  const a = o.afflictions
  add(a.breaker.palace, year ? '月破' : '歲破')
  add(a.sanSha.palace, '三煞')
  if (!year) add(a.taiSui.palace, '太歲')
  return m
}

export default function FlyingStarsCalendar() {
  const [ym, setYm] = useState<{ year: number; month: number }>(() => {
    const now = new Date()
    try {
      return { year: now.getFullYear(), month: now.getMonth() + 1, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
      return { year: now.getFullYear(), month: now.getMonth() + 1 }
    }
  })
  const [selected, setSelected] = useState<number>()
  const [today] = useState(() => new Date())
  const me = useMe()
  const set = (p: Partial<typeof ym>) => {
    const n = { ...ym, ...p }
    setYm(n)
    setSelected(undefined)
    localStorage.setItem(KEY, JSON.stringify(n))
  }
  const ok = ym.year >= 1901 && ym.year <= 2099
  const days = useMemo(() => (ok ? fsMonth(ym.year, ym.month) : []), [ym, ok])
  const sel = selected ? days[selected - 1] : undefined
  const periods = useMemo(() => {
    if (!ok) return []
    const a = solarYearMonth(Date.UTC(ym.year, ym.month - 1, 1, 6))
    const b = solarYearMonth(Date.UTC(ym.year, ym.month - 1, 28, 6))
    const ps = [{ y: yearOverlay(a.year), m: monthOverlay(a.year, a.month) }]
    if (b.month !== a.month) ps.push({ y: yearOverlay(b.year), m: monthOverlay(b.year, b.month) })
    return ps
  }, [ym, ok])
  const isToday = (d: FsDay) => d.date.year === today.getFullYear() && d.date.month === today.getMonth() + 1 && d.date.day === today.getDate()

  return (
    <div className="calendar fs-cal">
      <h2>Flying Star calendar 玄空擇日 · 通勝</h2>
      <div className="controls">
        <label>
          Year <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          Month
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {MONTHS_EN.map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      {!ok && <p className="error">This calendar covers 1901 to 2099.</p>}
      <p className="small muted">
        Each day shows the daily flying star in the centre (日家紫白), the Tong Shu day officer (建除十二神) and whether the almanac favours moving house, building work or starting work. Green tags show what the almanac favours that day: <span className="fs-leg good">Move</span> moving house, <span className="fs-leg good">Build</span> renovation or breaking ground, <span className="fs-leg good">Start</span> opening a business or starting work. <span className="fs-leg bad">Avoid</span> marks the month breaker (破) and days the almanac closes to everything. Click a day for what to avoid. Today has a dark border.
        {me && <> A red corner marks days that clash {me.name === 'you' ? 'your' : `${me.name}'s`} birth animal ({BRANCH_ANIMAL[BRANCHES.indexOf(me.yearBranch)]}): avoid big steps on those.</>}
      </p>
      <div className="grid">
        {WEEK.map((w) => (
          <div key={w} className="wd">{w}</div>
        ))}
        {Array.from({ length: days[0]?.weekday ?? 0 }, (_, k) => <div key={`x${k}`} />)}
        {days.map((d) => {
          const clash = me ? clashesPerson(d, me.yearBranch) : false
          return (
            <button key={d.date.day} className={`day fs-day${isToday(d) ? ' fs-today' : ''}${clash ? ' fs-clash' : ''}${selected === d.date.day ? ' selected' : ''}${d.officer === '破' ? ' fs-po' : ''}`} onClick={() => setSelected(d.date.day)}>
              <span className="date">{d.date.day}</span>
              <span className="fs-dstar" style={{ color: STARS[d.star].hex }}>{d.star}<span className="cn"> {STAR_FS[d.star].zh.slice(0, 2)}</span></span>
              <span className="fs-off cn">{OFFICER_TEXT[d.officer]?.zh ?? d.officer} {d.ganzhi}</span>
              <span className="fs-acts">
                {avoidDay(d) ? (
                  <span className="fs-leg bad">Avoid</span>
                ) : (
                  ACTS.filter((a) => d.verdicts[a].verdict === 'good').map((a) => (
                    <span key={a} className="fs-leg good">{ACTIVITY_SHORT[a]}</span>
                  ))
                )}
              </span>
            </button>
          )
        })}
      </div>
      {sel && <DayDetail d={sel} clash={me ? clashesPerson(sel, me.yearBranch) : false} />}
      {periods.length > 0 && (
        <section>
          <h3>Where the bad stars sit this month</h3>
          <p className="small muted">
            Five Yellow (五黃, yellow squares) and the Sickness Star (二黑, grey squares) are the two stars to keep quiet. Do not start renovation or drilling in their sectors, nor where the Year Breaker (歲破), the Month Breaker (月破) or the Three Killings (三煞) fall. Sectors are measured from the centre of the home, south at the top.
          </p>
          {periods.map(({ y, m }) => (
            <div key={`${m.solarYear}-${m.solarMonth}`} className="fs-period">
              <SimpleGrid board={y.board} title={`Year from 4 Feb ${y.solarYear}: ${y.afflictions.branch} (${BRANCH_ANIMAL[BRANCHES.indexOf(y.afflictions.branch)]})`} marks={marks(y)} />
              <SimpleGrid board={m.board} title={`${m.afflictions.branch} month from ${SOLAR_MONTH_START[(m.solarMonth ?? 1) - 1]}`} marks={marks(m, y)} />
              <div className="small fs-period-text">
                <p>
                  <b>Year {y.solarYear}:</b> 五黃 in the {PALACE_EN[y.afflictions.five]}, 二黑 in the {PALACE_EN[y.afflictions.two]}. Grand Duke 太歲 at {y.afflictions.taiSui.zh} ({Math.round(y.afflictions.taiSui.centre)}°), Year Breaker 歲破 at {y.afflictions.breaker.zh}, Three Killings 三煞 in the {PALACE_EN[y.afflictions.sanSha.palace]} ({y.afflictions.sanSha.mountains}). At a desk, do not face the Grand Duke, and do not sit with your back to the Three Killings.
                </p>
                <p>
                  <b>This month:</b> 五黃 in the {PALACE_EN[m.afflictions.five]}, 二黑 in the {PALACE_EN[m.afflictions.two]}, Month Breaker 月破 at {m.afflictions.breaker.zh}, monthly 三煞 in the {PALACE_EN[m.afflictions.sanSha.palace]}.
                  {m.afflictions.five === y.afflictions.two || m.afflictions.two === y.afflictions.five ? ` The ${PALACE_EN[m.afflictions.five === y.afflictions.two ? m.afflictions.five : m.afflictions.two]} holds both a 5 and a 2 this month: the most sensitive spot.` : ''}
                  {m.afflictions.five === y.afflictions.five ? ` The month's 5 doubles the year's 5 in the ${PALACE_EN[m.afflictions.five]}.` : ''}
                </p>
                {me?.homes.map((h) => <HomeNote key={h.id} h={h} y={y} m={m} />)}
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

function HomeNote({ h, y, m }: { h: Home; y: Overlay; m: Overlay }) {
  const c = homeChart(h)
  const at = (p: Palace) => (p === 'C' ? 'centre' : `${PALACE_EN[p]} (natal ${c.mountainStars[p]}/${c.facingStars[p]})`)
  return (
    <p>
      <b>{h.name}:</b> yearly 5 at {at(y.afflictions.five)}, monthly 5 at {at(m.afflictions.five)}, monthly 2 at {at(m.afflictions.two)}. The period star {c.period} visits the {PALACE_EN[(Object.entries(m.board).find(([, v]) => v === c.period)![0]) as Palace]} this month.
    </p>
  )
}

function DayDetail({ d, clash }: { d: FsDay; clash: boolean }) {
  const off = OFFICER_TEXT[d.officer]
  return (
    <section className="detail">
      <h3>
        {d.date.day} {MONTHS_EN[d.date.month - 1]} {d.date.year} · {d.ganzhi}日
      </h3>
      <p>
        Daily star <b style={{ color: STARS[d.star].hex }}>{d.star} {STAR_FS[d.star].zh.slice(0, 2)}</b> in the centre. Day stars are light: they matter for small jobs and short errands, and most when they add a 5 or 2 to a sector that already has one.
      </p>
      {off && (
        <p>
          <b className="cn">{off.zh}</b> {off.en} day officer (建除): {off.text}.
        </p>
      )}
      <ul>
        {ACTS.map((a) => {
          const v = d.verdicts[a]
          return (
            <li key={a} className={v.verdict === 'good' ? 'good-text' : v.verdict === 'bad' ? 'bad-text' : ''}>
              <b>{ACTIVITY_EN[a]}:</b> {v.verdict === 'good' ? 'suitable' : v.verdict === 'bad' ? 'avoid' : 'neither listed nor barred'}
              {v.reasons.length ? ` (${v.reasons.join('; ')})` : ''}.
            </li>
          )
        })}
      </ul>
      {clash && <p className="bad-text">This day clashes your birth animal, so even a suitable day is better left for others.</p>}
      <p className="small">
        Clashes people born in the year of the {BRANCH_ANIMAL[BRANCHES.indexOf(d.clash)]} ({d.clash}).
      </p>
      <p className="small">
        <b>Almanac suits:</b> {d.yi.map(enActivity).join(', ') || 'nothing listed'}. <b>Avoid:</b> {d.ji.map(enActivity).join(', ') || 'nothing listed'}.
      </p>
      <SimpleGrid board={board(d.star)} title="Day board" />
    </section>
  )
}
