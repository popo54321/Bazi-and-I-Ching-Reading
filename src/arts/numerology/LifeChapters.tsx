import { label } from './numerology.ts'
import type { numerologyChart } from './reading.ts'
import type { NumerologyWords } from './words.ts'
import type { PlainNumerologyView } from './plainView.ts'

type NumerologyChart = ReturnType<typeof numerologyChart>

/** The four chapters of life (pinnacles) with what each brings and what to work on. */
export default function LifeChapters({ c, w, pv }: { c: NumerologyChart; w: NumerologyWords; pv: PlainNumerologyView }) {
  return (
    <>
      <h3>
        {pv.chaptersTitle[0]} <span className="nu-term">{pv.chaptersTitle[1]}</span>
      </h3>
      <table className="nu-table">
        <thead>
          <tr>
            <th>{pv.ages}</th>
            <th>
              {pv.brings[0]} <span className="nu-term">{pv.brings[1]}</span>
            </th>
            <th>
              {pv.workOn[0]} <span className="nu-term">{pv.workOn[1]}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {c.date.pinnacles.map((p, i) => (
            <tr key={i} className={i === c.pinnacle ? 'now' : ''}>
              <td>{p.to === null ? `${p.from}+` : `${p.from}–${p.to}`}</td>
              <td>
                <b>{label(p.number)}</b> {w.theme[p.number.value]}
              </td>
              <td>
                <b>{c.date.challenges[i].number.value}</b> {w.challengeBrief(c.date.challenges[i].number.value)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
