import { pick } from '../../i18n/lang'
import { label } from './numerology'
import { essenceRuns, type numerologyChart } from './reading'
import type { NumerologyWords } from './words'
import type { PlainNumerologyView } from './plainView'
import { NUMEROLOGY_VIEW_WORDS as W } from './viewWords'

type NumerologyChart = ReturnType<typeof numerologyChart>

/** The letters in play at each age (the transits and essence). */
export default function EssenceTable({ c, w, pv }: { c: NumerologyChart; w: NumerologyWords; pv: PlainNumerologyView }) {
  return (
      <>
        <h3>
          {pv.essenceTitle[0]} <span className="nu-term">{pv.essenceTitle[1]}</span>
        </h3>
        <p className="small muted">{pv.essenceNote}</p>
        <div className="nu-scroll">
          <table className="nu-table">
            <thead>
              <tr>
                <th>{pick(W).age}</th>
                <th>{pv.body}</th>
                <th>{pv.mind}</th>
                <th>{pv.spirit}</th>
                <th>
                  {pv.yearTheme[0]} <span className="nu-term">{pv.yearTheme[1]}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {essenceRuns(c.essence).map((r) => (
                <tr key={r.from} className={r.from <= c.age && c.age <= r.to ? 'now' : ''}>
                  <td>{r.from === r.to ? r.from : `${r.from}–${r.to}`}</td>
                  <td>{r.e.physical.letter} ({r.e.physical.value})</td>
                  <td>{r.e.mental.letter} ({r.e.mental.value})</td>
                  <td>{r.e.spiritual.letter} ({r.e.spiritual.value})</td>
                  <td>
                    <b>{label(r.e.essence)}</b> {w.theme[r.e.essence.value]}
                    {r.e.essence.karmic && <span className="nu-badge red">{pv.karmic(r.e.essence.karmic)}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
  )
}
