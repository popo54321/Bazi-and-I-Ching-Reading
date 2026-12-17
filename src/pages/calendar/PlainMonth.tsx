// The Calendar tab's "For you, in plain words" view (ROADMAP J15): every day of a month for the
// person in the header, with what kind of day it is, what it brings them and what to do.
import { useMemo, useState } from 'react'
import { usePerson } from '../../people/usePerson.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { officerTone } from '../../calendar/plainDay.ts'
import { bestDays, monthPlan } from '../../planner/month.ts'
import { BestDays, HowItWorks, MonthGrid, type HeadOf } from '../../planner/MonthGrid.tsx'
import { PLANNER_WORDS } from '../../planner/words.ts'

const thisMonth = () => {
  const d = new Date()
  return { year: d.getFullYear(), month: d.getMonth() + 1 }
}
const shift = (ym: { year: number; month: number }, by: number) => {
  const k = ym.year * 12 + ym.month - 1 + by
  return { year: Math.floor(k / 12), month: (k % 12) + 1 }
}

export default function PlainMonth({ head }: { head?: HeadOf }) {
  const [lang] = useLang()
  const w = pick(PLANNER_WORDS, lang)
  const who = usePerson()
  // Which month is open is page state only: it opens on this month every time.
  const [ym, setYm] = useState(thisMonth)
  const views = who?.views ?? null
  const days = useMemo(() => (views ? monthPlan(ym.year, ym.month, views) : []), [views, ym.year, ym.month])
  const best = useMemo(() => bestDays(days, (o) => officerTone(o) !== 'bad'), [days])
  const now = thisMonth()
  const years = Array.from({ length: 11 }, (_, k) => now.year - 1 + k)
  if (!who) return <p className="card small">{w.noPerson}</p>
  return (
    <section className="plan-month">
      <h3>{w.title(w.months[ym.month - 1], ym.year)}</h3>
      <p className="small muted">{w.intro(who.name)}</p>
      <div className="plan-nav">
        <button className="btn secondary" onClick={() => setYm(shift(ym, -1))} aria-label={w.prevMonth}>
          ‹ {w.prevMonth}
        </button>
        <select value={ym.month} onChange={(e) => setYm({ ...ym, month: Number(e.target.value) })} aria-label={w.months[ym.month - 1]}>
          {w.months.map((m, k) => (
            <option key={m} value={k + 1}>{m}</option>
          ))}
        </select>
        <select value={ym.year} onChange={(e) => setYm({ ...ym, year: Number(e.target.value) })} aria-label={String(ym.year)}>
          {(years.includes(ym.year) ? years : [...years, ym.year].sort((a, b) => a - b)).map((y) => (
            <option key={y} value={y}>{lang === 'th' ? y + 543 : y}</option>
          ))}
        </select>
        <button className="btn secondary" onClick={() => setYm(shift(ym, 1))} aria-label={w.nextMonth}>
          {w.nextMonth} ›
        </button>
        {(ym.year !== now.year || ym.month !== now.month) && (
          <button className="btn secondary" onClick={() => setYm(now)}>
            {w.thisMonth}
          </button>
        )}
      </div>
      <MonthGrid days={days} lang={lang} head={head} />
      <p className="small muted">
        {w.key} {w.keyBadge}
      </p>
      <BestDays days={best} lang={lang} monthName={w.months[ym.month - 1]} />
      <HowItWorks lang={lang} />
    </section>
  )
}
