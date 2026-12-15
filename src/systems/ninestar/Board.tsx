import { pick } from '../../i18n/lang'
import { NINESTAR_WORDS } from './words'
import { STARS, type Board as B, type DirectionInfo, type Palace, type Star } from './ninestar'

/** Japanese layout: south at the top. */
const ROWS: Palace[][] = [
  ['SE', 'S', 'SW'],
  ['E', 'C', 'W'],
  ['NE', 'N', 'NW'],
]

export default function Board({ board, title, mine, dirs }: { board: B; title: string; mine?: Star; dirs?: DirectionInfo[] }) {
  return (
    <figure className="ns-board">
      <figcaption>{title}</figcaption>
      <div className="ns-grid">
        {ROWS.flat().map((p) => {
          const s = board[p]
          const d = dirs?.find((x) => x.palace === p)
          return (
            <div key={p} className={`ns-cell${s === mine ? ' mine' : ''}${d ? ` ${d.status}` : ''}`} title={d?.reasons.join('; ')}>
              <span className="ns-dir">{p === 'C' ? '' : pick(NINESTAR_WORDS).palace[p]}</span>
              <b style={{ color: STARS[s].hex }}>{STARS[s].ja.slice(0, 2)}</b>
              <span className="ns-num">{s}</span>
            </div>
          )
        })}
      </div>
    </figure>
  )
}
