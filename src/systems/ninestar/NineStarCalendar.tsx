import { useMemo, useState } from 'react'
import NumberInput from '../../shared/NumberInput'
import { usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import Board from './Board'
import { PALACE_EN, STARS, board, dayDirections, monthPeriod, nineStarChart, nineStarMonth, relation, solarYearMonth, type DayInfo, type NineStarChart } from './ninestar'
import { starName } from './reading'
import { MARK_TEXT, PALACE_THEME, RELATION_TEXT, ROKUYO_TEXT } from './texts'
import '../../calendar/calendar.css'
import './ninestar.css'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const KEY = 'bazi.ninestarCalendar'
const ROK_CLASS: Record<string, string> = { 大安: 'rok-taian', 仏滅: 'rok-butsumetsu' }

function useMe() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const me = s.people.find((p) => p.id === s.meId)
    if (!me) return null
    const { chart } = chartFor(me.form, zi)
    if (!chart) return null
    return { name: me.form.name.trim() || 'you', chart: nineStarChart(chart) }
  }, [s, zi])
}

const feelOf = (me: NineStarChart, d: DayInfo) => {
  const r = relation(me.honmei, d.star)
  return r === 'supports-you' || r === 'same' ? 'good' : r === 'controls-you' ? 'bad' : 'neutral'
}

export default function NineStarCalendar() {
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
  const ok = ym.year >= 1901 && ym.year <= 2099
  const days = useMemo(() => (ok ? nineStarMonth(ym.year, ym.month) : []), [ym, ok])
  const first = new Date(Date.UTC(ym.year, ym.month - 1, 1)).getUTCDay()
  const sel = selected ? days[selected - 1] : undefined
  const solar = useMemo(() => {
    if (!ok || !me) return []
    const a = solarYearMonth(Date.UTC(ym.year, ym.month - 1, 1, 6))
    const b = solarYearMonth(Date.UTC(ym.year, ym.month - 1, 28, 6))
    const ps = [monthPeriod(me.chart, a.year, a.month)]
    if (b.month !== a.month) ps.push(monthPeriod(me.chart, b.year, b.month))
    return ps
  }, [ym, ok, me])

  return (
    <div className="calendar ns-cal">
      <h2>Japanese calendar 暦 · 九星 and 六曜</h2>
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
      {!ok && <p className="error">This calendar covers 1901 to 2099.</p>}
      <p className="small muted">
        Each day shows its day star (日家九星), its 六曜 (the six-day luck cycle that Japanese people still check for weddings and funerals), and special lucky or unlucky days.
        {me && <> For {me.name} ({STARS[me.chart.honmei].ja}), a green edge marks days whose star supports yours and a red edge days whose star presses on yours.</>}
      </p>
      <div className="grid">
        {WEEK.map((w) => (
          <div key={w} className="wd">{w}</div>
        ))}
        {Array.from({ length: first }, (_, k) => <div key={`x${k}`} />)}
        {days.map((d) => {
          const feel = me ? feelOf(me.chart, d) : 'neutral'
          return (
            <button key={d.date.day} className={`day ${ROK_CLASS[d.rokuyo] ?? ''} feel-${feel} ${selected === d.date.day ? 'selected' : ''}`} onClick={() => setSelected(d.date.day)}>
              <span className="date">{d.date.day}</span>
              <span className="ns-star" style={{ color: STARS[d.star].hex }}>{STARS[d.star].ja.slice(0, 2)}</span>
              <span className="ns-rokuyo">{d.rokuyo}</span>
              {d.marks.map((m) => (
                <span key={m} className={`ns-mark ${MARK_TEXT[m].good ? 'good' : 'bad'}`}>{m.replace('の日', '')}</span>
              ))}
            </button>
          )
        })}
      </div>
      {sel && <DayDetail d={sel} me={me?.chart} />}
      {solar.length > 0 && me && (
        <section>
          <h3>Your directions this month</h3>
          {solar.map((p) => {
            const best = p.dirs.filter((d) => d.status === 'best').map((d) => PALACE_EN[d.palace])
            const bad = p.dirs.filter((d) => d.status === 'bad').map((d) => PALACE_EN[d.palace])
            return (
              <div key={`${p.solarYear}-${p.solarMonth}`} className="ns-month">
                <Board board={p.board} title={`${p.branch} month, ${STARS[p.center].ja} centre`} mine={me.chart.honmei} dirs={p.dirs} />
                <p className="small">
                  Your star is in the {PALACE_THEME[p.mine].name}: {PALACE_THEME[p.mine].text}. Best directions: {best.join(', ') || 'none'}. Avoid: {bad.join(', ')}.
                </p>
              </div>
            )
          })}
        </section>
      )}
    </div>
  )
}

function DayDetail({ d, me }: { d: DayInfo; me?: NineStarChart }) {
  const r = ROKUYO_TEXT[d.rokuyo]
  const dirs = me ? dayDirections(me, d) : undefined
  return (
    <section className="detail">
      <h3>
        {d.date.day} {MONTHS[d.date.month - 1]} {d.date.year} · {d.ganzhi}日 · lunar {d.lunar.month}/{d.lunar.day}
      </h3>
      <p>
        Day star <b style={{ color: STARS[d.star].hex }}>{starName(d.star)}</b>
      </p>
      <p>
        <b>{d.rokuyo} ({r.en}):</b> {r.text}.
      </p>
      {d.marks.map((m) => (
        <p key={m} className={MARK_TEXT[m].good ? 'good-text' : 'bad-text'}>
          <b>{m} ({MARK_TEXT[m].en}):</b> {MARK_TEXT[m].text}.
        </p>
      ))}
      {me && (
        <p className="personal">
          <b>For you:</b> the day star and your {STARS[me.honmei].ja} meet as {RELATION_TEXT[relation(me.honmei, d.star)]}.
        </p>
      )}
      <Board board={board(d.star)} title="Day board (for short trips and errands)" mine={me?.honmei} dirs={dirs} />
    </section>
  )
}
