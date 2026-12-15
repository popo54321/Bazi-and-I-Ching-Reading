import { useMemo } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import { DAY_PLANET_TH, S, THAI_DIGIT, rasiSvg, thaiChart, SIGN_EN, lunarEn } from './thai'
import { thaiReading, thaiText } from './reading'
import { DIGNITY_TEXT, TAKSA_TEXT, WEEKDAY_TEXT } from './texts'
import '../western/western.css'
import { tr } from '../../i18n/lang'
import './thai.css'

export default function ThaiView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const chart = useMemo(() => thaiChart(base), [base])
  const reading = useMemo(() => thaiReading(chart), [chart])
  const svg = useMemo(() => rasiSvg(chart), [chart])
  const wd = WEEKDAY_TEXT[chart.weekday.planet]
  return (
    <>
      <section className="card thai-chart">
        <div className="western-top">
          {svg ? (
            <div className="rasi" role="img" aria-label="Thai rasi chart" dangerouslySetInnerHTML={{ __html: svg }} />
          ) : null}
          <div className="western-side">
            <h2>ดวงชะตา · Thai birth chart</h2>
            <p>
              Born on a <b style={{ color: wd.hex }}>{wd.day}</b> ({chart.weekday.dayTh}) · {chart.lunar.label} <span className="small muted">({lunarEn(chart.lunar)})</span> · ปี{chart.animal} ({chart.animalEn}) · BE {chart.be}
            </p>
            {chart.lagna && (
              <p>
                Rising (ลัคนา) <b>{SIGN_EN[chart.lagna.sign]} ({S.SIGN_TH[chart.lagna.sign]}) {chart.lagna.degree}°</b>
                {chart.tanusesh ? <> · ตนุเศษ <b>{THAI_DIGIT[chart.tanusesh]} {DAY_PLANET_TH[chart.tanusesh]}</b></> : null}
              </p>
            )}
            {!chart.timeKnown && <p className="small muted">No birth time: the rising sign and the houses are left out.</p>}
            {chart.timeKnown && !chart.lagna && <p className="small muted">Add a birth place with latitude to work out the rising sign.</p>}
            {chart.lagnaFrom === 'bangkok' && <p className="small muted">Rising sign worked out from Bangkok sunrise.</p>}
            <p className="small muted">
              Calculated by the traditional Thai method (สุริยยาตร์), star-fixed zodiac. In the chart, ล marks the rising sign, numbers are planets (๑ Sun to ๙ Ketu, ๐ Uranus), พ means moving backwards, × marks ตนุเศษ, and the outer ring shows each sign's lord and house.
            </p>
          </div>
        </div>
        <table className="planet-table">
          <thead>
            <tr><th>Planet</th><th>Position</th><th>House</th><th>Strength</th><th>Mansion</th></tr>
          </thead>
          <tbody>
            {chart.planets.map((p) => (
              <tr key={p.key}>
                <td>{THAI_DIGIT[p.num]} {p.th} <span className="small muted">{p.en}</span>{p.retrograde ? ' (พ)' : ''}</td>
                <td>{p.degree}°{String(p.minute).padStart(2, '0')}′ {S.SIGN_TH[p.sign]} <span className="small muted">{SIGN_EN[p.sign]}</span></td>
                <td>{p.house ? `${p.house} ${S.HOUSE_TH[p.house - 1]}` : '–'}</td>
                <td className="small">{p.dignities.map((d) => `${S.DIGNITY_TH[d]} (${DIGNITY_TEXT[d].en})`).join(', ')}</td>
                <td className="small">{p.nakshatra.th}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>ทักษา · Your eight-planet wheel</h3>
        <div className="taksa-grid">
          {(Object.keys(chart.taksa) as (keyof typeof TAKSA_TEXT)[]).map((k) => {
            const p = chart.taksa[k]
            return (
              <div key={k} className={`taksa-cell${k === 'กาลกิณี' ? ' bad' : ''}`} style={{ borderColor: WEEKDAY_TEXT[p].hex }}>
                <div className="taksa-place">{k}</div>
                <div className="small muted">{TAKSA_TEXT[k].en}</div>
                <div><b>{THAI_DIGIT[p]} {DAY_PLANET_TH[p]}</b></div>
                <div className="small"><span className="swatch" style={{ background: WEEKDAY_TEXT[p].hex }} /> {WEEKDAY_TEXT[p].colour}</div>
              </div>
            )
          })}
        </div>
      </section>
      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={thaiText(chart, name)} />
    </>
  )
}
