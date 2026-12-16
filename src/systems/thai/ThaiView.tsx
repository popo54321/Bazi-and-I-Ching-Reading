import { useMemo } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import { DAY_PLANET_TH, S, THAI_DIGIT, rasiSvg, thaiChart, SIGN_EN, lunarEn } from './thai'
import { thaiReading, thaiText } from './reading'
import { WEEKDAY_TEXT } from './texts'
import { THAI_WORDS } from './words'
import '../western/western.css'
import { pick, tr, useLang } from '../../i18n/lang'
import './thai.css'

export default function ThaiView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const [lang] = useLang()
  const th = lang === 'th'
  const w = pick(THAI_WORDS, lang)
  const chart = useMemo(() => thaiChart(base), [base])
  const reading = useMemo(() => thaiReading(chart, lang), [chart, lang])
  const svg = useMemo(() => rasiSvg(chart), [chart])
  const wd = w.weekday[chart.weekday.planet]
  const hex = WEEKDAY_TEXT[chart.weekday.planet].hex
  return (
    <>
      <section className="card thai-chart">
        <div className="western-top">
          {svg ? (
            <div className="rasi" role="img" aria-label={tr({ en: 'Thai rasi chart', th: 'ดวงราศีจักร' })} dangerouslySetInnerHTML={{ __html: svg }} />
          ) : null}
          <div className="western-side">
            <h2>{tr({ en: 'ดวงชะตา · Thai birth chart', th: 'ดวงชะตา' })}</h2>
            {th ? (
              <p>
                เกิด<b style={{ color: hex }}>วัน{chart.weekday.dayTh}</b> · {chart.lunar.label} · ปี{chart.animal} · พ.ศ. {chart.be}
              </p>
            ) : (
              <p>
                Born on a <b style={{ color: hex }}>{wd.day}</b> ({chart.weekday.dayTh}) · {chart.lunar.label} <span className="small muted">({lunarEn(chart.lunar)})</span> · ปี{chart.animal} ({chart.animalEn}) · BE {chart.be}
              </p>
            )}
            {chart.lagna && (
              <p>
                {tr({ en: 'Rising (ลัคนา)', th: 'ลัคนา' })} <b>{th ? w.sign(chart.lagna.sign) : `${SIGN_EN[chart.lagna.sign]} (${S.SIGN_TH[chart.lagna.sign]})`} {chart.lagna.degree}°</b>
                {chart.tanusesh ? <> · ตนุเศษ <b>{THAI_DIGIT[chart.tanusesh]} {DAY_PLANET_TH[chart.tanusesh]}</b></> : null}
              </p>
            )}
            {!chart.timeKnown && <p className="small muted">{tr({ en: 'No birth time: the rising sign and the houses are left out.', th: 'ไม่ทราบเวลาเกิด จึงไม่มีลัคนาและภพ' })}</p>}
            {chart.timeKnown && !chart.lagna && <p className="small muted">{tr({ en: 'Add a birth place with latitude to work out the rising sign.', th: 'ใส่สถานที่เกิดที่มีละติจูด จะได้ผูกลัคนาได้' })}</p>}
            {chart.lagnaFrom === 'bangkok' && <p className="small muted">{tr({ en: 'Rising sign worked out from Bangkok sunrise.', th: 'ผูกลัคนาจากเวลาดวงอาทิตย์ขึ้นที่กรุงเทพฯ' })}</p>}
            <p className="small muted">
              {tr({
                en: "Calculated by the traditional Thai method (สุริยยาตร์), star-fixed zodiac. In the chart, ล marks the rising sign, numbers are planets (๑ Sun to ๙ Ketu, ๐ Uranus), พ means moving backwards, × marks ตนุเศษ, and the outer ring shows each sign's lord and house.",
                th: 'คำนวณตามคัมภีร์สุริยยาตร์ จักรราศีแบบนิรายนะ ในดวง ล คือลัคนา เลขคือดาว (๑ อาทิตย์ ถึง ๙ เกตุ และ ๐ มฤตยู) พ คือดาวพักร์ × คือตนุเศษ วงนอกบอกเจ้าเรือนและภพของแต่ละราศี',
              })}
            </p>
          </div>
        </div>
        <table className="planet-table">
          <thead>
            <tr>
              <th>{tr({ en: 'Planet', th: 'ดาว' })}</th>
              <th>{tr({ en: 'Position', th: 'ตำแหน่ง' })}</th>
              <th>{tr({ en: 'House', th: 'ภพ' })}</th>
              <th>{tr({ en: 'Strength', th: 'กำลัง' })}</th>
              <th>{tr({ en: 'Mansion', th: 'ฤกษ์' })}</th>
            </tr>
          </thead>
          <tbody>
            {chart.planets.map((p) => (
              <tr key={p.key}>
                <td>{THAI_DIGIT[p.num]} {p.th} {!th && <span className="small muted">{p.en}</span>}{p.retrograde ? ' (พ)' : ''}</td>
                <td>{p.degree}°{String(p.minute).padStart(2, '0')}′ {S.SIGN_TH[p.sign]} {!th && <span className="small muted">{SIGN_EN[p.sign]}</span>}</td>
                <td>{p.house ? `${p.house} ${S.HOUSE_TH[p.house - 1]}` : '–'}</td>
                <td className="small">{p.dignities.map((d) => (th ? S.DIGNITY_TH[d] : `${S.DIGNITY_TH[d]} (${w.dignity[d].en})`)).join(', ')}</td>
                <td className="small">{p.nakshatra.th}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>{tr({ en: 'ทักษา · Your eight-planet wheel', th: 'ทักษา' })}</h3>
        <div className="taksa-grid">
          {(Object.keys(chart.taksa) as (keyof typeof chart.taksa)[]).map((k) => {
            const p = chart.taksa[k]
            return (
              <div key={k} className={`taksa-cell${k === 'กาลกิณี' ? ' bad' : ''}`} style={{ borderColor: WEEKDAY_TEXT[p].hex }}>
                <div className="taksa-place">{k}</div>
                <div className="small muted">{w.taksa[k].en}</div>
                <div><b>{THAI_DIGIT[p]} {DAY_PLANET_TH[p]}</b></div>
                <div className="small"><span className="swatch" style={{ background: WEEKDAY_TEXT[p].hex }} /> {th ? `สี${w.weekday[p].colour}` : w.weekday[p].colour}</div>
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
