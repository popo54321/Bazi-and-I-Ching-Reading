import { cycleLabel, personalYear } from './numerology'
import type { numerologyChart } from './reading'
import type { NumerologyWords } from './words'
import type { PlainNumerologyView } from './plainView'

type NumerologyChart = ReturnType<typeof numerologyChart>

/** Nine years of the personal-year round, from last year on. */
export default function PersonalYears({ c, w, pv }: { c: NumerologyChart; w: NumerologyWords; pv: PlainNumerologyView }) {
  return (
    <>
      <h3>
        {pv.yearsTitle[0]} <span className="nu-term">{pv.yearsTitle[1]}</span>
      </h3>
      <div className="nu-years">
        {Array.from({ length: 9 }, (_, k) => c.today.year - 1 + k).map((y) => {
          const py = personalYear(c.birth, y)
          return (
            <div key={y} className={`nu-year${y === c.today.year ? ' now' : ''}`} title={w.personalYear[py.value]?.theme}>
              <span className="small">{y}</span>
              <b>{cycleLabel(py)}</b>
              <span className="nu-year-theme">{w.personalYear[py.value]?.theme}</span>
            </div>
          )
        })}
      </div>
      <p className="small muted">{pv.yearsNote(cycleLabel(c.years[0].py), cycleLabel(c.pm))}</p>
    </>
  )
}
