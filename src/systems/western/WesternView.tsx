import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import { POINT_GLYPH, SIGN_GLYPH, type HouseSystem } from '../../astro/ephemeris'
import { westernText } from './text'
import ReadingView from '../../reading/ReadingView'
import { westernChart } from './western'
import { westernReading } from './reading'
import Wheel from './Wheel'
import CopyText from '../CopyText'
import { pick as pickWords, tr, useLang } from '../../i18n/lang'
import { WESTERN_WORDS } from './words'
import './western.css'

export default function WesternView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const [hs, setHs] = useState<HouseSystem>(() => (localStorage.getItem('bazi.westernHouses') as HouseSystem) || 'placidus')
  const chart = useMemo(
    () => westernChart(base.utcMillis, { timeKnown: !!base.input.time, latitude: base.input.latitude, longitude: base.input.longitude, houseSystem: hs }),
    [base, hs],
  )
  const [lang] = useLang()
  const w = pickWords(WESTERN_WORDS, lang)
  const reading = useMemo(() => westernReading(chart, undefined, lang), [chart, lang])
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
            <h2>{tr({ en: 'Natal chart', th: 'ดวงกำเนิด' })}</h2>
            {!chart.timeKnown && <p className="small muted">{tr({ en: 'No birth time: houses and the rising sign are left out, and the Moon may be a few degrees off.', th: 'ไม่มีเวลาเกิด จึงไม่แสดงเรือนและลัคนา และดาวจันทร์อาจคลาดไปไม่กี่องศา' })}</p>}
            {chart.timeKnown && !chart.placeKnown && <p className="small muted">{tr({ en: 'Add a birth place with latitude for houses and the rising sign.', th: 'ใส่สถานที่เกิดที่มีละติจูด จึงจะเห็นเรือนและลัคนา' })}</p>}
            {chart.asc && (
              <p>
                {tr({ en: 'Rising', th: 'ลัคนา' })} <b>{w.deg(chart.asc)}</b> · {tr({ en: 'Midheaven', th: 'จุดกลางฟ้า' })} <b>{w.deg(chart.mc!)}</b>
              </p>
            )}
            {chart.cusps && (
              <label className="small">
                {tr({ en: 'Houses', th: 'ระบบเรือน' })}{' '}
                <select value={hs} onChange={(e) => pick(e.target.value as HouseSystem)}>
                  <option value="placidus">{tr({ en: 'Placidus (most common today)', th: 'พลาซิดัส (ใช้มากที่สุดในปัจจุบัน)' })}</option>
                  <option value="whole">{tr({ en: 'Whole sign (oldest)', th: 'เรือนเต็มราศี (เก่าแก่ที่สุด)' })}</option>
                  <option value="equal">{tr({ en: 'Equal', th: 'เรือนเท่ากัน' })}</option>
                </select>
              </label>
            )}
            <p className="small muted">
              {tr({
                en: 'Tropical zodiac, measured from the spring equinox. Lines: blue flowing aspects, red tense aspects.',
                th: 'ใช้จักรราศีแบบสายนะ นับจากวันวสันตวิษุวัต เส้นสีน้ำเงินคือมุมดาวที่ไหลลื่น เส้นสีแดงคือมุมดาวที่ตึง',
              })}
            </p>
          </div>
        </div>
        <table className="planet-table">
          <thead>
            <tr><th>{tr({ en: 'Planet', th: 'ดาว' })}</th><th>{tr({ en: 'Position', th: 'ตำแหน่ง' })}</th><th>{tr({ en: 'House', th: 'เรือน' })}</th><th>{tr({ en: 'Dignity', th: 'กำลังดาว' })}</th></tr>
          </thead>
          <tbody>
            {chart.planets.map((p) => (
              <tr key={p.key}>
                <td>{POINT_GLYPH[p.key]} {w.label[p.key]}{p.retrograde && p.key !== 'Node' ? ' ℞' : ''}</td>
                <td>{SIGN_GLYPH[p.sign]} {w.deg(p)}</td>
                <td>{p.house ?? '–'}</td>
                <td className="small">{p.dignity ? w.dignityName[p.dignity] : ''}</td>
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
