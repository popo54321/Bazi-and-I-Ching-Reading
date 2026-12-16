import { pick, type Lang } from '../../i18n/lang.ts'
import { NINESTAR_WORDS } from './words.ts'
import { STARS, type Board as B, type DirectionInfo, type Palace, type Star } from './ninestar.ts'
import { PLAIN_NS_VIEW, plainWhy } from './plainView.ts'

/** Japanese layout: south at the top. */
const ROWS: Palace[][] = [
  ['SE', 'S', 'SW'],
  ['E', 'C', 'W'],
  ['NE', 'N', 'NW'],
]

/**
 * A nine-square board. With `plain`, each square leads with the number and a
 * plain word for the direction (best, good, avoid, you), and the Japanese name
 * sits underneath in small grey type.
 */
export default function Board({ board, title, mine, dirs, plain, lang }: { board: B; title: string; mine?: Star; dirs?: DirectionInfo[]; plain?: boolean; lang?: Lang }) {
  const w = pick(NINESTAR_WORDS, lang)
  const pv = pick(PLAIN_NS_VIEW, lang)
  return (
    <figure className="ns-board">
      <figcaption>{title}</figcaption>
      <div className={`ns-grid${plain ? ' plain' : ''}`}>
        {ROWS.flat().map((p) => {
          const s = board[p]
          const d = dirs?.find((x) => x.palace === p)
          const cls = `ns-cell${s === mine ? ' mine' : ''}${d ? ` ${d.status}` : ''}`
          if (!plain)
            return (
              <div key={p} className={cls} title={d?.reasons.join('; ')}>
                <span className="ns-dir">{p === 'C' ? '' : w.palace[p]}</span>
                <b style={{ color: STARS[s].hex }}>{STARS[s].ja.slice(0, 2)}</b>
                <span className="ns-num">{s}</span>
              </div>
            )
          const word = s === mine ? pv.you : d ? pv.status[d.status] : ''
          const why = d?.status === 'bad' ? plainWhy(d, pv).join(', ') : ''
          return (
            <div key={p} className={cls} title={`${p === 'C' ? '' : `${w.palace[p]}: `}${s} ${w.starEn[s]}${why ? ` (${why})` : ''}`}>
              <span className="ns-dir">{p === 'C' ? '' : w.palace[p]}</span>
              <b className="ns-big" style={{ color: STARS[s].hex }}>{s}</b>
              <span className="ns-ja">{STARS[s].ja.slice(0, 2)}</span>
              {word && <span className="ns-word">{word}</span>}
            </div>
          )
        })}
      </div>
    </figure>
  )
}
