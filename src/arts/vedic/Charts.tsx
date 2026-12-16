// North Indian (diamond) and South Indian (grid) chart drawings.
import { SIGN_TH } from 'suriyayatra'
import { useLang } from '../../i18n/lang.ts'
import { RASHI, SIGN_EN } from './vedic.ts'
import { AREA_SHORT } from './plainTexts.ts'
import { AREA_SHORT_TH } from './plainTexts.th.ts'

export interface ChartMark {
  label: string
  /** Extra class, e.g. "retro" or "lagna". */
  tone?: 'strong' | 'weak' | 'lagna'
  title?: string
}

export interface ChartProps {
  title: string
  /** The art's own name for the chart, shown small and grey under the title. */
  term?: string
  lagnaSign: number
  /** Marks per sign (0 Aries to 11 Pisces). */
  marks: ChartMark[][]
  lagnaKnown: boolean
}

const S = 300
const H = S / 2
const Q = S / 4

// House polygons and label anchors, counter-clockwise from the top diamond (house 1).
const NORTH: { poly: [number, number][]; at: [number, number]; num: [number, number] }[] = [
  { poly: [[H, 0], [3 * Q, Q], [H, H], [Q, Q]], at: [H, Q - 8], num: [H, H - 14] },
  { poly: [[0, 0], [H, 0], [Q, Q]], at: [Q, 24], num: [Q, Q - 14] },
  { poly: [[0, 0], [Q, Q], [0, H]], at: [30, Q], num: [Q - 18, Q + 4] },
  { poly: [[0, H], [Q, Q], [H, H], [Q, 3 * Q]], at: [Q - 6, H], num: [H - 16, H + 4] },
  { poly: [[0, H], [Q, 3 * Q], [0, S]], at: [30, 3 * Q], num: [Q - 18, 3 * Q + 4] },
  { poly: [[0, S], [Q, 3 * Q], [H, S]], at: [Q, S - 30], num: [Q, 3 * Q + 18] },
  { poly: [[H, H], [3 * Q, 3 * Q], [H, S], [Q, 3 * Q]], at: [H, 3 * Q + 6], num: [H, H + 20] },
  { poly: [[H, S], [3 * Q, 3 * Q], [S, S]], at: [3 * Q, S - 30], num: [3 * Q, 3 * Q + 18] },
  { poly: [[S, S], [3 * Q, 3 * Q], [S, H]], at: [S - 30, 3 * Q], num: [3 * Q + 18, 3 * Q + 4] },
  { poly: [[S, H], [3 * Q, 3 * Q], [H, H], [3 * Q, Q]], at: [3 * Q + 6, H], num: [H + 16, H + 4] },
  { poly: [[S, 0], [3 * Q, Q], [S, H]], at: [S - 30, Q], num: [3 * Q + 18, Q + 4] },
  { poly: [[H, 0], [3 * Q, Q], [S, 0]], at: [3 * Q, 24], num: [3 * Q, Q - 14] },
]

function Labels({ x, y, marks, width }: { x: number; y: number; marks: ChartMark[]; width: number }) {
  const per = Math.max(1, Math.floor(width / 26))
  const rows: ChartMark[][] = []
  for (let i = 0; i < marks.length; i += per) rows.push(marks.slice(i, i + per))
  const top = y - ((rows.length - 1) * 13) / 2
  return (
    <>
      {rows.map((r, i) => (
        <text key={i} x={x} y={top + i * 13} textAnchor="middle" dominantBaseline="middle" className="vd-pl">
          {r.map((m, j) => (
            <tspan key={j} className={m.tone ? `vd-${m.tone}` : undefined}>
              {j ? ' ' : ''}
              {m.label}
              {m.title ? <title>{m.title}</title> : null}
            </tspan>
          ))}
        </text>
      ))}
    </>
  )
}

export function NorthChart({ title, term, lagnaSign, marks }: ChartProps) {
  const [lang] = useLang()
  const th = lang === 'th'
  return (
    <figure className="vd-chart">
      <svg viewBox={`-2 -2 ${S + 4} ${S + 4}`} role="img" aria-label={th ? `${title} แบบอินเดียเหนือ` : `${title}, North Indian style`}>
        <rect x={0} y={0} width={S} height={S} className="vd-frame" />
        <line x1={0} y1={0} x2={S} y2={S} className="vd-line" />
        <line x1={S} y1={0} x2={0} y2={S} className="vd-line" />
        <polygon points={`${H},0 ${S},${H} ${H},${S} 0,${H}`} className="vd-line" fill="none" />
        <polygon points={NORTH[0].poly.map((p) => p.join(',')).join(' ')} className="vd-asc" />
        {NORTH.map((h, i) => {
          const sign = (lagnaSign + i) % 12
          return (
            <g key={i}>
              <text x={h.num[0]} y={h.num[1]} textAnchor="middle" dominantBaseline="middle" className="vd-num">
                {sign + 1}
                <title>{th ? `ภพที่ ${i + 1} ${AREA_SHORT_TH[i]}: ราศี${SIGN_TH[sign]}` : `House ${i + 1}, ${AREA_SHORT[i]}: ${SIGN_EN[sign]} (${RASHI[sign]})`}</title>
              </text>
              <Labels x={h.at[0]} y={h.at[1]} marks={marks[sign]} width={i % 3 === 0 ? 90 : 60} />
            </g>
          )
        })}
      </svg>
      <figcaption>
        {title}
        {term ? <span className="plain-term">{term}</span> : null}
      </figcaption>
    </figure>
  )
}

// South Indian layout: signs fixed, Pisces top left, running clockwise.
const SOUTH: [number, number][] = [
  [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0],
]

export function SouthChart({ title, term, lagnaSign, marks, lagnaKnown }: ChartProps) {
  const c = S / 4
  const [lang] = useLang()
  const th = lang === 'th'
  return (
    <figure className="vd-chart">
      <svg viewBox={`-2 -2 ${S + 4} ${S + 4}`} role="img" aria-label={th ? `${title} แบบอินเดียใต้` : `${title}, South Indian style`}>
        {SOUTH.map(([col, row], sign) => (
          <g key={sign}>
            <rect x={col * c} y={row * c} width={c} height={c} className={sign === lagnaSign ? 'vd-cell vd-asc' : 'vd-cell'} />
            {sign === lagnaSign && <line x1={col * c} y1={row * c + 18} x2={col * c + 18} y2={row * c} className="vd-line" />}
            <text x={col * c + c - 4} y={row * c + 11} textAnchor="end" className="vd-num">
              {th ? SIGN_TH[sign] : SIGN_EN[sign].slice(0, 3)}
              <title>{th ? `ราศี${SIGN_TH[sign]}` : `${RASHI[sign]} (${SIGN_EN[sign]})`}</title>
            </text>
            <Labels x={col * c + c / 2} y={row * c + c / 2 + 6} marks={sign === lagnaSign ? [{ label: th ? (lagnaKnown ? 'ลัคนา' : 'ล.จันทร์') : lagnaKnown ? 'Asc' : 'Mo-L', tone: 'lagna', title: th ? (lagnaKnown ? 'ลัคนา บุคลิกที่คนอื่นเห็น' : 'จันทรลัคนา นับเรื่องในชีวิตจากราศีของดาวจันทร์') : lagnaKnown ? 'Your rising sign (lagna): how you come across' : 'Moon sign used in place of the rising sign (Chandra lagna)' }, ...marks[sign]] : marks[sign]} width={c - 6} />
          </g>
        ))}
        <rect x={c} y={c} width={2 * c} height={2 * c} className="vd-centre" />
        <text x={H} y={H} textAnchor="middle" dominantBaseline="middle" className="vd-title">
          {title}
        </text>
      </svg>
      <figcaption>
        {title}
        {term ? <span className="plain-term">{term}</span> : null}
      </figcaption>
    </figure>
  )
}
