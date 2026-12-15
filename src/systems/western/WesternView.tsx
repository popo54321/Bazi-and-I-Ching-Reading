import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import { POINT_GLYPH, SIGN_GLYPH, fmtDeg, type HouseSystem } from '../../astro/ephemeris'
import { label, westernText } from './text'
import ReadingView from '../../reading/ReadingView'
import { westernChart } from './western'
import { westernReading } from './reading'
import Wheel from './Wheel'
import CopyText from '../CopyText'
import { tr } from '../../i18n/lang'
import './western.css'

export default function WesternView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const [hs, setHs] = useState<HouseSystem>(() => (localStorage.getItem('bazi.westernHouses') as HouseSystem) || 'placidus')
  const chart = useMemo(
    () => westernChart(base.utcMillis, { timeKnown: !!base.input.time, latitude: base.input.latitude, longitude: base.input.longitude, houseSystem: hs }),
    [base, hs],
  )
  const reading = useMemo(() => westernReading(chart), [chart])
  const pick = (v: HouseSystem) => {
    setHs(v)
    localStorage.setItem('bazi.westernHouses', v)
  }
  return (
    <>
      <section className="card western-chart">
        <div className="western-top">
          <Wheel chart={chart} />
          <div className="western-side">
            <h2>Natal chart</h2>
            {!chart.timeKnown && <p className="small muted">No birth time: houses and the rising sign are left out, and the Moon may be a few degrees off.</p>}
            {chart.timeKnown && !chart.placeKnown && <p className="small muted">Add a birth place with latitude for houses and the rising sign.</p>}
            {chart.asc && (
              <p>
                Rising <b>{fmtDeg(chart.asc)}</b> · Midheaven <b>{fmtDeg(chart.mc!)}</b>
              </p>
            )}
            {chart.cusps && (
              <label className="small">
                Houses{' '}
                <select value={hs} onChange={(e) => pick(e.target.value as HouseSystem)}>
                  <option value="placidus">Placidus (most common today)</option>
                  <option value="whole">Whole sign (oldest)</option>
                  <option value="equal">Equal</option>
                </select>
              </label>
            )}
            <p className="small muted">Tropical zodiac, measured from the spring equinox. Lines: blue flowing aspects, red tense aspects.</p>
          </div>
        </div>
        <table className="planet-table">
          <thead>
            <tr><th>Planet</th><th>Position</th><th>House</th><th>Dignity</th></tr>
          </thead>
          <tbody>
            {chart.planets.map((p) => (
              <tr key={p.key}>
                <td>{POINT_GLYPH[p.key]} {label(p.key)}{p.retrograde && p.key !== 'Node' ? ' ℞' : ''}</td>
                <td>{SIGN_GLYPH[p.sign]} {fmtDeg(p)}</td>
                <td>{p.house ?? '–'}</td>
                <td className="small">{p.dignity ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={westernText(chart, name)} />
    </>
  )
}
