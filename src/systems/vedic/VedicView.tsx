import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import { NorthChart, SouthChart, type ChartMark } from './Charts'
import { flags, strength, vedicExtras, vedicFromChart, vedicReading, vedicText } from './reading'
import {
  GRAHAS,
  GRAHA_ABBR,
  GRAHA_DEV,
  GRAHA_SA,
  NAKSHATRAS,
  RASHI,
  SIGN_EN,
  VARA,
  YOGAS,
  fmtDate,
  fmtDm,
  fmtDms,
  karanaName,
  ordinal,
  type VedicChart,
} from './vedic'
import { tr } from '../../i18n/lang'
import './vedic.css'

type Style = 'north' | 'south'
const STYLE_KEY = 'bazi.vedicStyle'

function marksFor(c: VedicChart, signOf: (p: (typeof GRAHAS)[number]) => number, withDeg: boolean): ChartMark[][] {
  const out: ChartMark[][] = Array.from({ length: 12 }, () => [])
  for (const p of GRAHAS) {
    const x = c.grahas.find((y) => y.key === p)!
    const st = strength(c, p)
    out[signOf(p)].push({
      label: `${GRAHA_ABBR[p]}${withDeg ? Math.floor(x.deg) : ''}${x.retro && p !== 'Rahu' && p !== 'Ketu' ? 'ᴿ' : ''}${x.combust ? 'ᶜ' : ''}`,
      tone: x.dignity === 'debilitated' ? 'weak' : st === 'strong' ? 'strong' : undefined,
      title: `${p} ${fmtDm(x.deg)} ${SIGN_EN[x.sign]}, ${x.dignity}`,
    })
  }
  return out
}

export default function VedicView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const chart = useMemo(() => vedicFromChart(base), [base])
  const [today] = useState(() => new Date())
  const ex = useMemo(() => vedicExtras(chart, today), [chart, today])
  const reading = useMemo(() => vedicReading(chart, { gender: base.input.gender, today, extras: ex }), [chart, base.input.gender, today, ex])
  const [style, setStyleState] = useState<Style>(() => (globalThis.localStorage?.getItem(STYLE_KEY) as Style) || 'north')
  const setStyle = (s: Style) => {
    setStyleState(s)
    globalThis.localStorage?.setItem(STYLE_KEY, s)
  }
  const [openMaha, setOpenMaha] = useState<number | null>(null)
  const tz = chart.place?.timeZone ?? base.input.timeZone
  const Chart = style === 'north' ? NorthChart : SouthChart
  const pc = chart.panchang
  const now = ex.now
  const at = today.getTime()
  const moon = chart.grahas[1]

  return (
    <>
      <section className="card vd-card">
        <h2>ज्योतिष · Vedic birth chart</h2>
        <p>
          {chart.lagnaKnown ? (
            <>
              Lagna (rising sign) <b>{RASHI[chart.lagna.sign]} {fmtDm(chart.lagna.deg)}</b> <span className="small muted">({SIGN_EN[chart.lagna.sign]})</span> ·{' '}
            </>
          ) : null}
          Moon <b>{RASHI[moon.sign]}</b> in <b>{NAKSHATRAS[moon.nak]}</b> pada {moon.pada} · Sun <b>{RASHI[chart.grahas[0].sign]}</b>
          {now && (
            <>
              {' '}· Period now <b>{now.maha.lord}–{now.antar.lord}</b>
            </>
          )}
        </p>
        {!chart.lagnaKnown && (
          <p className="small muted">
            {chart.timeKnown ? 'Add the birth place latitude to find the lagna.' : 'No birth time, so the lagna is unknown.'} The Moon’s sign is used as the first house (Chandra lagna); the nakshatra and dasha dates may be off if the Moon changed nakshatra that day.
          </p>
        )}
        <div className="vd-toolbar">
          <span className="small muted">Chart style:</span>
          <button className={`person-chip${style === 'north' ? ' active' : ''}`} onClick={() => setStyle('north')}>North Indian</button>
          <button className={`person-chip${style === 'south' ? ' active' : ''}`} onClick={() => setStyle('south')}>South Indian</button>
        </div>
        <div className="vd-charts">
          <Chart title="Rasi D1" lagnaSign={chart.lagna.sign} marks={marksFor(chart, (p) => chart.grahas.find((x) => x.key === p)!.sign, true)} lagnaKnown={chart.lagnaKnown} />
          <Chart title="Navamsa D9" lagnaSign={chart.lagna.d9} marks={marksFor(chart, (p) => chart.grahas.find((x) => x.key === p)!.d9, false)} lagnaKnown={chart.lagnaKnown} />
          <Chart title="Dasamsa D10" lagnaSign={chart.lagna.d10} marks={marksFor(chart, (p) => chart.grahas.find((x) => x.key === p)!.d10, false)} lagnaKnown={chart.lagnaKnown} />
        </div>
        <p className="small muted">
          {style === 'north'
            ? 'North Indian style: the top diamond is the 1st house (lagna) and houses run anticlockwise; the small numbers are the signs (1 Aries to 12 Pisces).'
            : 'South Indian style: the signs stay fixed (Pisces top left, running clockwise) and the lagna is marked Asc with a slanted line.'}{' '}
          Su Sun, Mo Moon, Ma Mars, Me Mercury, Ju Jupiter, Ve Venus, Sa Saturn, Ra Rahu, Ke Ketu; ᴿ retrograde, ᶜ combust; green strong, red debilitated. Navamsa (D9) is the chart of marriage and inner strength, Dasamsa (D10) of career.
        </p>
        <p className="small muted">
          Sidereal zodiac, Lahiri (Chitrapaksha) ayanamsa {fmtDms(chart.ayanamsa)}, whole-sign houses and mean nodes, as most Indian astrologers and software use by default.
        </p>
        <div className="table-wrap">
          <table className="planet-table vd-table">
            <thead>
              <tr><th>Graha</th><th>Position</th><th>House</th><th>Nakshatra · pada · lord</th><th>Dignity</th><th>D9</th></tr>
            </thead>
            <tbody>
              {chart.lagnaKnown && (
                <tr>
                  <td>Lagna</td>
                  <td>{fmtDm(chart.lagna.deg)} {RASHI[chart.lagna.sign]}</td>
                  <td>1</td>
                  <td>{NAKSHATRAS[chart.lagna.nak]} {chart.lagna.pada} · {chart.lagna.nakLord}</td>
                  <td />
                  <td>{SIGN_EN[chart.lagna.d9]}</td>
                </tr>
              )}
              {chart.grahas.map((x) => {
                const f = flags(chart, x.key)
                return (
                  <tr key={x.key}>
                    <td>{GRAHA_DEV[x.key]} <span className="small muted">{x.key} ({GRAHA_SA[x.key]})</span></td>
                    <td>{fmtDm(x.deg)} {RASHI[x.sign]} <span className="small muted">{SIGN_EN[x.sign]}</span></td>
                    <td>{x.house}</td>
                    <td>{NAKSHATRAS[x.nak]} {x.pada} · <span className="small">{x.nakLord}</span></td>
                    <td className={`small ${x.dignity === 'debilitated' ? 'bad-text' : ['exalted', 'moolatrikona', 'own sign'].includes(x.dignity) ? 'good-text' : ''}`}>
                      {x.dignity}
                      {f.length ? `; ${f.map((s) => s.split(' (')[0]).join(', ')}` : ''}
                    </td>
                    <td className="small">{SIGN_EN[x.d9]}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <h3>पञ्चाङ्ग · Birth panchang</h3>
        <p className="small">
          Tithi <b>{pc.paksha} {pc.tithiName}</b> · Vara <b>{VARA[pc.vara]}</b> · Nakshatra <b>{NAKSHATRAS[pc.nakshatra]}</b> · Yoga <b>{YOGAS[pc.yoga]}</b> · Karana <b>{karanaName(pc.karana)}</b>
        </p>

        <h3>विंशोत्तरी दशा · Vimshottari dasha</h3>
        <p className="small muted">
          Balance at birth: {chart.dasha.balance.lord} {chart.dasha.balance.years.toFixed(2)} years. Years of 365.25 days. Click a period to see its sub-periods (antardashas).
        </p>
        <div className="vd-dasha">
          {chart.dasha.mahas.slice(0, 10).map((m, i) => {
            const cur = at >= m.start && at < m.end
            const open = openMaha === i || (openMaha === null && cur)
            return (
              <div key={i} className={`vd-maha${cur ? ' current' : ''}`}>
                <button className="vd-maha-head" onClick={() => setOpenMaha(open ? -1 : i)}>
                  <b>{m.lord}</b> <span className="small">{fmtDate(m.start, tz)} – {fmtDate(m.end, tz)}</span>
                </button>
                {open && (
                  <ul className="vd-antars small">
                    {m.antars.map((a, j) => (
                      <li key={j} className={at >= a.start && at < a.end ? 'current' : ''}>
                        {m.lord}–{a.lord}: {fmtDate(a.start, tz)} – {fmtDate(a.end, tz)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </div>

        <h3>योग · Yogas and doshas</h3>
        <ul className="small">
          {ex.yogas.map((y) => (
            <li key={y.id} className={y.strong ? 'good-text' : ''}>
              <b>{y.name}</b>: {y.formedBy}
            </li>
          ))}
          {ex.yogas.length === 0 && <li>No major yoga fully formed.</li>}
          {ex.doshas.map((d) => (
            <li key={d.id} className={d.status === 'present' ? 'bad-text' : ''}>
              <b>{d.name}</b>: {d.status === 'present' ? 'present' : d.status === 'cancelled' ? 'cancelled' : d.status === 'partial' ? 'partial (not counted)' : 'not present'}
            </li>
          ))}
          <li>
            <b>Saturn</b>: in {SIGN_EN[ex.saturn.sign]}, {ex.saturn.house === 12 || ex.saturn.house === 1 || ex.saturn.house === 2 ? <span className="bad-text">Sade Sati now</span> : `${ordinal(ex.saturn.house)} from your Moon (no Sade Sati)`}
          </li>
        </ul>
      </section>
      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={vedicText(chart, name, today, ex)} />
    </>
  )
}
