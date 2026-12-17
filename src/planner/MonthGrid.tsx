// A month of PlanDays as a grid: seven columns on a wide screen and on paper, one day per row on a
// phone, so every cell can hold its tip. Used by the Calendar's "For you, in plain words" view and by
// "Print my year".
import type { RowResult } from '../core/agree/index.ts'
import { AGREE_WORDS } from '../core/agree/index.ts'
import { directionWord } from '../core/almanac/almanac.ts'
import { officerTone, officerWord } from '../calendar/plainDay.ts'
import { pick, tr, type Lang } from '../i18n/lang.ts'
import type { PlanDay } from './month.ts'
import { PLANNER_WORDS } from './words.ts'
import { PLAIN_LUCK } from '../arts/bazi/plainLuck.ts'
import './planner.css'

/** The all-traditions result for a day: undefined while it is still being worked out. */
export type HeadOf = (iso: string) => RowResult | null | undefined

function Cell({ d, lang, head }: { d: PlanDay; lang: Lang; head?: HeadOf }) {
  const w = pick(PLANNER_WORDS, lang)
  const tone = officerTone(d.officer)
  const h = head?.(d.iso)
  const v = h?.verdict
  return (
    <article className={`plan-day v-${d.verdict}`} aria-label={`${d.day} ${w.weekdays[d.weekday]}`}>
      <header className="plan-head">
        <span className="plan-date">{d.day}</span>
        <span className="plan-wd">{w.weekdays[d.weekday]}</span>
        <span className={`plan-kind ${tone ?? ''}`}>{officerWord(d.officer, lang)}</span>
        {v && <span className={`agree-badge plan-grade ${h?.raw === 'split' && !h.settledBy ? 'split' : v}`} title={w.together}>{pick(AGREE_WORDS, lang).verdict[v]}</span>}
      </header>
      <p className="plan-brings">
        {w.brings(PLAIN_LUCK[lang].godShort[d.god])}
        {d.verdict !== 'mixed' && <b className={d.verdict === 'favourable' ? 'good' : 'bad'}> · {d.verdict === 'favourable' ? w.you.good : w.you.bad}</b>}
      </p>
      {d.links.length > 0 && (
        <p className="plan-links">
          {d.links.map((l) => (
            <span key={l.kind + l.with} className={`plan-link ${l.kind}`}>{w[l.kind][l.with]}</span>
          ))}
        </p>
      )}
      <p className="plan-tip">{w.tip[d.officer]}</p>
      <p className="plan-foot">
        <span>{w.direction(directionWord(d.direction, lang))}</span>
        <span className="plan-colours" title={d.colours.map((c) => tr(c.name, lang)).join(', ')}>
          {w.wear}
          {d.colours.map((c) => (
            <span key={c.hex} className="plan-dot" style={{ background: c.hex }} aria-label={tr(c.name, lang)} role="img" />
          ))}
        </span>
      </p>
      <p className="plan-term">
        {d.officer} · {d.pillar}
        {d.terms.length > 0 && ` · ${d.terms.join(' ')}`}
      </p>
    </article>
  )
}

export function MonthGrid({ days, lang, head }: { days: PlanDay[]; lang: Lang; head?: HeadOf }) {
  const w = pick(PLANNER_WORDS, lang)
  if (!days.length) return null
  // Weeks start on Monday, as on the Calendar tab.
  const lead = (days[0].weekday + 6) % 7
  const order = [1, 2, 3, 4, 5, 6, 0]
  return (
    <div className="plan-grid">
      {order.map((k) => (
        <div key={k} className="plan-wdh" aria-hidden="true">{w.weekdays[k]}</div>
      ))}
      {Array.from({ length: lead }, (_, k) => <div key={`x${k}`} className="plan-blank" aria-hidden="true" />)}
      {days.map((d) => (
        <Cell key={d.iso} d={d} lang={lang} head={head} />
      ))}
    </div>
  )
}

/** The month's best days as a short list: date, weekday and the tip. */
export function BestDays({ days, lang, monthName }: { days: PlanDay[]; lang: Lang; monthName: string }) {
  const w = pick(PLANNER_WORDS, lang)
  return (
    <section className="plan-best">
      <h4>{w.best}</h4>
      {days.length ? (
        <ul>
          {days.map((d) => (
            <li key={d.iso}>
              <b>
                {w.weekdays[d.weekday]} {d.day} {monthName}
              </b>{' '}
              {officerWord(d.officer, lang)} · {w.brings(PLAIN_LUCK[lang].godShort[d.god])}
            </li>
          ))}
        </ul>
      ) : (
        <p className="small muted">{w.noBest}</p>
      )}
    </section>
  )
}

/** Where each part of the grid comes from, in small print. */
export function HowItWorks({ lang }: { lang: Lang }) {
  const w = pick(PLANNER_WORDS, lang)
  return (
    <details className="plan-how small">
      <summary>{w.howTitle}</summary>
      <ul>
        {w.how.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </details>
  )
}
