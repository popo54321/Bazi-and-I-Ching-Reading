import { POINT_GLYPH, SIGNS, SIGN_GLYPH } from '../../astro/ephemeris'
import type { WesternChart } from './western'
import { tr } from '../../i18n/lang'

const EL_COLOUR: Record<string, string> = { Fire: 'var(--fire)', Earth: 'var(--earth)', Air: 'var(--gold)', Water: 'var(--water)' }
const SIGN_EL = ['Fire', 'Earth', 'Air', 'Water']

/** A natal wheel with the ascendant on the left, as in most Western charts. */
export default function Wheel({ chart, size = 360 }: { chart: WesternChart; size?: number }) {
  const c = size / 2
  const rO = c - 4
  const rS = rO - 28
  const rP = rS - 22
  const rI = rS - 60
  const asc = chart.asc?.lon ?? 0
  const pt = (lon: number, r: number) => {
    const a = ((180 + asc - lon) * Math.PI) / 180
    return [c + r * Math.cos(a), c - r * Math.sin(a)]
  }
  // Spread planets that sit close together.
  const sorted = [...chart.planets].sort((a, b) => a.lon - b.lon)
  const shown: { key: string; lon: number; at: number }[] = []
  for (const p of sorted) {
    let at = p.lon
    const prev = shown[shown.length - 1]
    if (prev && at - prev.at < 7) at = prev.at + 7
    shown.push({ key: p.key, lon: p.lon, at })
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="wheel" role="img" aria-label={tr({ en: 'Birth chart wheel', th: 'วงดวงกำเนิด' })}>
      <circle cx={c} cy={c} r={rO} fill="none" stroke="var(--border)" />
      <circle cx={c} cy={c} r={rS} fill="none" stroke="var(--border)" />
      <circle cx={c} cy={c} r={rI} fill="none" stroke="var(--border)" />
      {SIGNS.map((s, i) => {
        const [x1, y1] = pt(i * 30, rS)
        const [x2, y2] = pt(i * 30, rO)
        const [tx, ty] = pt(i * 30 + 15, (rS + rO) / 2)
        return (
          <g key={s}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--border)" />
            <text x={tx} y={ty} textAnchor="middle" dominantBaseline="central" fontSize="15" fill={EL_COLOUR[SIGN_EL[i % 4]]}>
              {SIGN_GLYPH[s]}
            </text>
          </g>
        )
      })}
      {chart.cusps?.map((h, i) => {
        const [x1, y1] = pt(h, rI)
        const [x2, y2] = pt(h, rS)
        const [tx, ty] = pt(h + 4, rI + 9)
        const angle = i % 3 === 0
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={angle ? 'var(--accent)' : 'var(--border)'} strokeWidth={angle ? 1.6 : 1} />
            <text x={tx} y={ty} fontSize="8" textAnchor="middle" dominantBaseline="central" fill="var(--muted)">
              {i + 1}
            </text>
          </g>
        )
      })}
      {chart.aspects
        .filter((a) => a.nature !== 'blend' && a.a !== 'Lilith' && a.b !== 'Lilith' && a.orb < 6)
        .map((a, i) => {
          const la = a.a === 'Ascendant' ? chart.asc!.lon : a.a === 'Midheaven' ? chart.mc!.lon : chart.planets.find((p) => p.key === a.a)!.lon
          const lb = a.b === 'Ascendant' ? chart.asc!.lon : a.b === 'Midheaven' ? chart.mc!.lon : chart.planets.find((p) => p.key === a.b)!.lon
          const [x1, y1] = pt(la, rI)
          const [x2, y2] = pt(lb, rI)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={a.nature === 'harmony' ? 'var(--water)' : a.nature === 'tension' ? 'var(--fire)' : 'var(--muted)'} strokeWidth={0.8} opacity={0.7} />
        })}
      {shown.map((p) => {
        const [x, y] = pt(p.at, rP)
        const [x1, y1] = pt(p.lon, rS)
        const [x2, y2] = pt(p.lon, rS - 5)
        return (
          <g key={p.key}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink)" />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="14" fill="var(--ink)">
              {POINT_GLYPH[p.key as keyof typeof POINT_GLYPH]}
            </text>
          </g>
        )
      })}
      {chart.asc && (
        <text x={6} y={c - 6} fontSize="10" fill="var(--accent)">
          {tr({ en: 'Rising', th: 'ลัคนา' })}
          <title>{tr({ en: 'Rising sign (Ascendant): how you come across', th: 'ลัคนา บุคลิกที่คนอื่นเห็น' })}</title>
        </text>
      )}
    </svg>
  )
}
