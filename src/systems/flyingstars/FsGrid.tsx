import { STARS, type Board, type Palace, type Star } from '../ninestar/ninestar'
import { MOUNTAINS, ROWS, mountainLabel, norm, type NatalChart } from './flyingstars'
import type { Sector } from './home'
import { pick, tr, useLang } from '../../i18n/lang'
import { FLYINGSTARS_WORDS } from './words'
import { PLAIN_FS_VIEW, cellKind } from './plainView'


const col = (s: Star) => ({ color: STARS[s].hex })

/** A natal chart: mountain star top left, facing star top right, base star below; yearly and monthly stars in the corners. */
export function NatalGrid({ chart, sectors, year, month, selected, onPick }: { chart: NatalChart; sectors?: Sector[]; year?: Board; month?: Board; selected?: Palace; onPick?: (p: Palace) => void }) {
  const [lang] = useLang()
  const P = pick(FLYINGSTARS_WORDS, lang).palace
  const pv = PLAIN_FS_VIEW[lang]
  const th = lang === 'th'
  return (
    <div className="fs-grid" role="grid" aria-label={tr({ en: 'Flying star chart, south at the top', th: 'ผังดาวเหิน ทิศใต้อยู่ด้านบน' }, lang)}>
      {ROWS.flat().map((p) => {
        const s = sectors?.find((x) => x.palace === p)
        const side = p === chart.facing.palace ? 'facing' : p === chart.sitting.palace ? 'sitting' : ''
        return (
          <button key={p} type="button" className={`fs-cell ${s ? `v-${s.tone}` : ''} ${side} ${selected === p ? 'selected' : ''}`} onClick={() => onPick?.(p)} title={s ? `${P[p]}: ${pv.cellSentence[cellKind(s, p)]}` : P[p]}>
            <span className="fs-dir">{p === 'C' ? tr({ en: 'centre', th: 'กลาง' }, lang) : P[p]}{side === 'facing' ? ` · ${pv.front}` : side === 'sitting' ? ` · ${pv.back}` : ''}</span>
            <span className="fs-top">
              <b className="fs-m" style={col(chart.mountainStars[p])} title={tr({ en: 'mountain star 山星', th: 'ดาวภูเขา 山星' }, lang)}>{chart.mountainStars[p]}</b>
              <b className="fs-f" style={col(chart.facingStars[p])} title={tr({ en: 'facing star 向星', th: 'ดาวหน้าบ้าน 向星' }, lang)}>{chart.facingStars[p]}</b>
            </span>
            {s && (
              <span className="fs-word">
                {pv.cell[cellKind(s, p)][0]}
                {pv.cell[cellKind(s, p)][1] && <br />}
                {pv.cell[cellKind(s, p)][1]}
              </span>
            )}
            <span className="fs-base" title={tr({ en: 'base star 運星', th: 'ดาวยุค 運星' }, lang)}>{chart.base[p]}</span>
            {(year || month) && (
              <span className="fs-visit">
                {year && <span title={tr({ en: 'year star 年星', th: 'ดาวประจำปี 年星' }, lang)}>{th ? 'ป' : 'Y'}{year[p]}</span>}
                {month && <span title={tr({ en: 'month star 月星', th: 'ดาวประจำเดือน 月星' }, lang)}>{th ? 'ด' : 'M'}{month[p]}</span>}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** A plain nine-star board with 5 and 2 marked. */
export function SimpleGrid({ board, title, marks }: { board: Board; title: string; marks?: Partial<Record<Palace, string[]>> }) {
  const P = pick(FLYINGSTARS_WORDS, useLang()[0]).palace
  return (
    <figure className="fs-board">
      <figcaption>{title}</figcaption>
      <div className="fs-sgrid">
        {ROWS.flat().map((p) => {
          const s = board[p]
          return (
            <div key={p} className={`fs-scell${s === 5 ? ' five' : s === 2 ? ' two' : ''}`}>
              <span className="fs-dir">{p === 'C' ? '' : P[p]}</span>
              <b style={col(s)}>{s}</b>
              {marks?.[p]?.map((m) => <span key={m} className="fs-tag">{m}</span>)}
            </div>
          )
        })}
      </div>
    </figure>
  )
}

/** The 24 mountains ring with the facing and sitting marked. South at the top, as on a luopan. */
export function MountainRing({ facing, size = 230 }: { facing: number; size?: number }) {
  const r = 100
  const pt = (b: number, rad: number) => [-rad * Math.sin((b * Math.PI) / 180), rad * Math.cos((b * Math.PI) / 180)]
  const f = norm(facing)
  const [fx, fy] = pt(f, 92)
  const [sx, sy] = pt(f + 180, 92)
  return (
    <svg className="fs-ring" viewBox="-115 -115 230 230" width={size} height={size} role="img" aria-label={tr({ en: `Compass of the 24 mountains, facing ${Math.round(f)} degrees`, th: `เข็มทิศ 24 ทิศย่อย หน้าบ้านหัน ${Math.round(f)} องศา` })}>
      <circle r={r} className="ring-out" />
      <circle r={62} className="ring-in" />
      {MOUNTAINS.map((m) => {
        const [x1, y1] = pt(m.centre - 7.5, 62)
        const [x2, y2] = pt(m.centre - 7.5, r)
        const [tx, ty] = pt(m.centre, 81)
        const [lx, ly] = pt(m.centre, 50)
        const palaceEdge = m.index % 3 === 0
        return (
          <g key={m.zh}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} className={palaceEdge ? 'edge major' : 'edge'} />
            <text x={tx} y={ty} className={`mt${m.yang ? ' yang' : ' yin'}`} textAnchor="middle" dominantBaseline="central">{m.zh}</text>
            {m.index % 3 === 1 && (
              <text x={lx} y={ly} className="pal" textAnchor="middle" dominantBaseline="central">{mountainLabel(m).slice(0, -1)}</text>
            )}
          </g>
        )
      })}
      <line x1={sx} y1={sy} x2={fx} y2={fy} className="axis" />
      <circle cx={fx} cy={fy} r={6} className="face-dot" />
      <circle cx={sx} cy={sy} r={4} className="sit-dot" />
    </svg>
  )
}
