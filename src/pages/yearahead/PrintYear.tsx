// "Print my year" (ROADMAP J15): the twelve months of Year ahead as one page to print or save as a
// PDF, like a printed personal planner. The year at a glance (all traditions, month by month), how to
// use your elements, then each month as a page: the month's all-traditions outlook and the plain
// day-by-day grid. The browser's own print window makes the PDF, so nothing leaves the device.
// The day grids use the Chinese reading only: the all-traditions verdict for every day of a year
// takes minutes (about 9 seconds a month), so each month gets its all-traditions outlook instead.
import { useEffect, useState } from 'react'
import type { PersonView } from '../../people/usePerson.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import type { YearAhead } from '../../yearahead/types.ts'
import { YEAR_TONE_WORD } from '../../core/tone/index.ts'
import { tr } from '../../i18n/lang.ts'
import { officerTone } from '../../calendar/plainDay.ts'
import { overallSentence } from '../../shared/agree/rows.ts'
import { bestDays, monthPlan, type PlanDay } from '../../planner/month.ts'
import { BestDays, MonthGrid } from '../../planner/MonthGrid.tsx'
import { ElementGuideCard } from '../../planner/ElementGuide.tsx'
import { PLANNER_WORDS } from '../../planner/words.ts'
import { APP_WORDS } from '../../app/words.ts'
import { YEARAHEAD_PAGE_WORDS as W } from './words.ts'

export default function PrintYear({ who, ya, lang, onBack }: { who: PersonView; ya: YearAhead; lang: Lang; onBack: () => void }) {
  const w = pick(PLANNER_WORDS, lang)
  const [plans, setPlans] = useState<PlanDay[][]>([])
  const person = who.views

  // Hide the app's header and footer on paper while this page is open.
  useEffect(() => {
    document.body.classList.add('printing-year')
    window.scrollTo(0, 0)
    return () => document.body.classList.remove('printing-year')
  }, [])

  // About a third of a second a month, so one month at a time: the page stays responsive and shows progress.
  useEffect(() => {
    let stop = false
    const out: PlanDay[][] = []
    const step = () => {
      if (stop) return
      const m = ya.months[out.length]
      out.push(monthPlan(m.year, m.month, person))
      setPlans([...out])
      if (out.length < ya.months.length) setTimeout(step, 0)
    }
    const t = setTimeout(step, 30)
    return () => {
      stop = true
      clearTimeout(t)
    }
  }, [ya, person])

  const ready = plans.length === ya.months.length
  const first = ya.months[0]
  const last = ya.months[ya.months.length - 1]
  return (
    <div className="print-year">
      <div className="print-actions no-print">
        <button className="btn" onClick={() => window.print()} disabled={!ready}>
          {w.printNow}
        </button>
        <button className="btn secondary" onClick={onBack}>
          {w.back}
        </button>
        <span className="small muted" role="status" aria-live="polite">
          {ready ? w.printHowTo : w.preparing(plans.length, ya.months.length)}
        </span>
      </div>

      <section className="print-section print-cover">
        <h2>{w.printTitle(who.name)}</h2>
        <p className="muted">{w.printFor(first.label, last.label, who.birth)}</p>
        <p className="small">
          <b>{pick(APP_WORDS, lang).entertainmentOnly}</b>
        </p>
      </section>

      <section className="print-section card">
        <h3>{w.yearAtAGlance}</h3>
        <p>
          <b>{pick(W, lang).bestMonths}</b> {ya.best.length ? ya.best.map((m) => m.label).join(lang === 'th' ? ' ' : ', ') : '–'}
        </p>
        <p>
          <b>{pick(W, lang).hardestMonths}</b> {ya.hardest.length ? ya.hardest.map((m) => m.label).join(lang === 'th' ? ' ' : ', ') : '–'}
        </p>
        <ul className="print-glance">
          {ya.months.map((m) => (
            <li key={m.label}>
              <b>{m.label}</b> <span className={`ya-tone ${m.tone}`}>{tr(YEAR_TONE_WORD[m.tone], lang)}</span> {overallSentence(m.together.overall, lang)}
            </li>
          ))}
        </ul>
      </section>

      <div className="print-section">
        <ElementGuideCard person={person} lang={lang} />
      </div>

      {ya.months.map((m, k) => {
        const days = plans[k]
        return (
          <section key={m.label} className="print-section print-month">
            <h3>
              {m.label} <span className={`ya-tone ${m.tone}`}>{tr(YEAR_TONE_WORD[m.tone], lang)}</span>
            </h3>
            <p className="print-month-out small">
              {w.monthOutlook} {overallSentence(m.together.overall, lang)}
            </p>
            {days ? (
              <>
                <MonthGrid days={days} lang={lang} />
                <BestDays days={bestDays(days, (o) => officerTone(o) !== 'bad')} lang={lang} monthName={w.months[m.month - 1]} />
              </>
            ) : (
              <p className="small muted">{w.preparing(plans.length, ya.months.length)}</p>
            )}
          </section>
        )
      })}

      <section className="print-section print-month small">
        <h3>{w.howTitle}</h3>
        <ul>
          {w.how.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <p>{w.key}</p>
        <p>
          <b>{pick(APP_WORDS, lang).entertainmentOnly}</b>
        </p>
      </section>
    </div>
  )
}
