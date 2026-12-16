import { useMemo, useState } from 'react'
import { KEYS, read, write } from '../../core/store/index.ts'
import type { ChartResult } from '../../chart/engine/chart.ts'
import { POINT_GLYPH, SIGN_GLYPH, type HouseSystem } from '../../astro/ephemeris.ts'
import { westernText } from './text.ts'
import ReadingView from '../../reading/ReadingView.tsx'
import { westernChart } from './western.ts'
import { westernReading } from './reading.ts'
import Wheel from './Wheel.tsx'
import CopyText from '../../systems/CopyText.tsx'
import { pick as pickWords, useLang } from '../../i18n/lang.ts'
import { WESTERN_WORDS } from './words.ts'
import { WESTERN_VIEW } from './plainView.ts'
import { plainLed } from '../../systems/plainLed.ts'
import { Head, Note } from '../../systems/PlainTerm.tsx'
import { pad2 } from '../../core/time/index.ts'
import './western.css'
import { WESTERN_VIEW_WORDS as W } from './viewWords.ts'

export default function WesternView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const [hs, setHs] = useState<HouseSystem>(() => (read(KEYS.westernHouses) as HouseSystem) || 'placidus')
  const chart = useMemo(
    () => westernChart(base.utcMillis, { timeKnown: !!base.input.time, latitude: base.input.latitude, longitude: base.input.longitude, houseSystem: hs }),
    [base, hs],
  )
  const [lang] = useLang()
  const w = pickWords(WESTERN_WORDS, lang)
  const reading = useMemo(() => westernReading(chart, undefined, lang), [chart, lang])
  const shown = plainLed(reading)
  const pick = (x: HouseSystem) => {
    setHs(x)
    write(KEYS.westernHouses, x)
  }
  const v = WESTERN_VIEW[lang]
  const angles =
    chart.asc && chart.mc
      ? { asc: w.sign[chart.asc.sign], ascNote: `${v.rising[1]} ${chart.asc.degree}°${pad2(chart.asc.minute)}′`, mc: w.sign[chart.mc.sign], mcNote: `${v.career[1]} ${chart.mc.degree}°${pad2(chart.mc.minute)}′` }
      : null
  return (
    <>
      <section className="card western-chart">
        <div className="western-top">
          <Wheel chart={chart} />
          <div className="western-side">
            <h2>
              {v.title[0]} <Note>{v.title[1]}</Note>
            </h2>
            {!chart.timeKnown && <p className="small muted">{v.noTime}</p>}
            {chart.timeKnown && !chart.placeKnown && <p className="small muted">{v.noPlace}</p>}
            {angles && (
              <>
                <p>
                  {v.rising[0]}: <b>{angles.asc}</b> <Note>{angles.ascNote}</Note>
                </p>
                <p>
                  {v.career[0]}: <b>{angles.mc}</b> <Note>{angles.mcNote}</Note>
                </p>
              </>
            )}
            {chart.cusps && (
              <label className="small">
                {v.houses[0]} <Note>({v.houses[1]})</Note>{' '}
                <select value={hs} onChange={(e) => pick(e.target.value as HouseSystem)}>
                  <option value="placidus">{v.options.placidus}</option>
                  <option value="whole">{v.options.whole}</option>
                  <option value="equal">{v.options.equal}</option>
                </select>
              </label>
            )}
            <p className="small muted">{v.lines}</p>
            <details className="tech small">
              <summary>{v.details}</summary>
              {v.method}
            </details>
          </div>
        </div>
        <table className="planet-table stack">
          <thead>
            <tr>
              <th><Head l={v.col.planet} /></th>
              <th><Head l={v.col.sign} /></th>
              <th><Head l={v.col.house} /></th>
              <th><Head l={v.col.strength} /></th>
            </tr>
          </thead>
          <tbody>
            {chart.planets.map((p) => (
              <tr key={p.key}>
                <td>
                  {POINT_GLYPH[p.key]} <b>{w.label[p.key]}</b>
                  <div className="small">{w.plainPoint[p.key]}</div>
                  {p.retrograde && p.key !== 'Node' ? (
                    <div className="small muted">
                      {v.retro[0]} <Note>{v.retro[1]}</Note>
                    </div>
                  ) : null}
                </td>
                <td data-label={v.col.sign[0]}>
                  {SIGN_GLYPH[p.sign]} {w.sign[p.sign]} <Note>{p.degree}°{pad2(p.minute)}′</Note>
                </td>
                <td data-label={v.col.house[0]}>{p.house ? <>{v.area[p.house - 1]} <Note>{v.houseTerm(p.house)}</Note></> : '–'}</td>
                <td className="small" data-label={v.col.strength[0]}>
                  {p.dignity ? (
                    <>
                      {v.dignity[p.dignity]} <Note>{w.dignityName[p.dignity]}</Note>
                    </>
                  ) : (
                    <span className="muted">{v.ordinary}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <ReadingView reading={shown} title={pickWords(W).yourReading} />
      <CopyText text={westernText(chart, name)} />
    </>
  )
}
