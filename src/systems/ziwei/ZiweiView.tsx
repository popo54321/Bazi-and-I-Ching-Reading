import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import { BRANCHES } from '../../shared/ganzhi'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import Board from './Board'
import { palaceParagraph, ziweiReading, ziweiText } from './reading'
import { lunarOf, periodFor, ziweiChart, type MainStar } from './ziwei'
import { pick, tr, useLang } from '../../i18n/lang'
import { ZIWEI_WORDS } from './words'
import './ziwei.css'

export default function ZiweiView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const chart = useMemo(() => ziweiChart(base), [base])
  const [lang] = useLang()
  const w = pick(ZIWEI_WORDS, lang)
  const [nowMs] = useState(() => Date.now())
  const today = useMemo(() => new Date(nowMs), [nowMs])
  const reading = useMemo(() => (chart ? ziweiReading(chart, today, lang) : null), [chart, today, lang])
  const per = useMemo(() => {
    if (!chart) return null
    const l = lunarOf(today.getFullYear(), today.getMonth() + 1, today.getDate())
    return periodFor(chart, l.year)
  }, [chart, today])
  const [sel, setSel] = useState<number>()

  if (!chart || !reading || !per) {
    return (
      <section className="card">
        <h2>紫微斗數 · {tr({ en: 'Zi Wei Dou Shu', th: 'จื่อเวยโต้วซู่' })}</h2>
        <p>
          {tr({
            en: 'Zi Wei Dou Shu needs the birth time: the two-hour period of birth decides the Life palace and where most stars fall. Add a birth time to see the chart.',
            th: 'จื่อเวยโต้วซู่ต้องใช้เวลาเกิด เพราะยามเกิด (ช่วงละสองชั่วโมง) เป็นตัวกำหนดตำหนักชีวิตและตำแหน่งของดาวส่วนใหญ่ ใส่เวลาเกิดแล้วจะเห็นผังดวง',
          })}
        </p>
      </section>
    )
  }
  const ming = chart.palaces[chart.ming]
  const selP = sel !== undefined ? chart.palaces[sel] : undefined
  const centre = (
    <>
      <div className="zw-c-title">紫微斗數{name ? ` · ${name}` : ''}</div>
      <div>
        {chart.birth?.solar} {lang === 'th' && chart.birth ? `${chart.birth.time}${chart.birth.sunTime ? ` (เวลาสุริยะ ${chart.birth.sunTime})` : ''}` : chart.birth?.clock}
      </div>
      <div>
        {lang === 'th'
          ? `จันทรคติ ${w.lunarText({ yearStem: chart.input.yearStem, yearBranch: chart.input.yearBranch, month: chart.input.lunarMonth, day: chart.input.lunarDay, isLeap: chart.input.isLeap })} ยาม ${chart.input.hourBranch}`
          : `Lunar ${chart.birth?.lunarText}, ${chart.input.hourBranch} hour`}
      </div>
      <div>
        {tr(chart.input.gender === 'male' ? { en: 'Male', th: 'ชาย' } : { en: 'Female', th: 'หญิง' })}
        {' · '}
        {BRANCHES.indexOf(chart.input.yearBranch) % 2 === 0
          ? tr(chart.forward ? { en: 'yang year, periods run clockwise', th: 'ปีหยาง ช่วงอายุเดินตามเข็มนาฬิกา' } : { en: 'yang year, periods run anticlockwise', th: 'ปีหยาง ช่วงอายุเดินทวนเข็มนาฬิกา' })
          : tr(chart.forward ? { en: 'yin year, periods run clockwise', th: 'ปีหยิน ช่วงอายุเดินตามเข็มนาฬิกา' } : { en: 'yin year, periods run anticlockwise', th: 'ปีหยิน ช่วงอายุเดินทวนเข็มนาฬิกา' })}
      </div>
      <div>
        <b>{chart.bureau.name}</b> ({w.bureau[chart.bureau.n]}) · 命宮 {ming.stem}
        {ming.branch} · 身宮 {chart.palaces[chart.body].branch}
      </div>
      <div>命主 {chart.mingZhu} · 身主 {chart.shenZhu}</div>
      <div className="zw-c-now">
        {lang === 'th' ? `ตอนนี้: ปี ${per.yearStem}${per.yearBranch} อายุแบบจีน ${per.age} ปี` : `Now: ${per.yearStem}${per.yearBranch} year, nominal age ${per.age}`}
      </div>
    </>
  )
  return (
    <>
      <section className="card zw-chart">
        <h2>紫微斗數 · {tr({ en: 'Zi Wei Dou Shu', th: 'จื่อเวยโต้วซู่' })}</h2>
        <p className="small muted">
          {tr({
            en: 'The twelve palaces sit round the board, each in one earthly branch. The gold outline is your 命宮 (Life palace) and 身 marks your 身宮 (Body palace). Blue shading is your current ten-year period (大限) and green your palace for this Chinese year (流年). Small raised letters show star strength (廟 best to 陷 weakest); coloured badges are the birth-year transformations: 祿 Prosperity, 權 Power, 科 Fame, 忌 Obstacle. Tap a palace for details.',
            th: 'สิบสองตำหนักเรียงรอบผัง ตำหนักละหนึ่งกิ่งดิน กรอบสีทองคือตำหนักชีวิต (命宮) และ 身 คือตำหนักกาย (身宮) ช่องสีฟ้าคือช่วงสิบปีที่คุณอยู่ตอนนี้ (大限) ช่องสีเขียวคือตำหนักของปีจีนนี้ (流年) ตัวเล็กที่ยกขึ้นบอกกำลังของดาว (廟 ดีที่สุด ไปจนถึง 陷 อ่อนที่สุด) ป้ายสีคือดาวแปรของปีเกิด: 祿 ลาภ 權 อำนาจ 科 ชื่อเสียง 忌 อุปสรรค แตะที่ตำหนักเพื่อดูรายละเอียด',
          })}
        </p>
        <Board chart={chart} marks={{ decade: per.decade?.pos, year: per.year, minor: per.minor }} selected={sel} onSelect={(p) => setSel(p === sel ? undefined : p)} centre={centre} />
        {selP && (
          <div className="zw-detail">
            <p>{palaceParagraph(chart, selP, w)}</p>
            <ul className="small">
              {selP.stars.map((s) => (
                <li key={s.name}>
                  <b>{s.name}</b>{' '}
                  {s.kind === 'main' ? `${w.mainStar[s.name as MainStar].en}${lang === 'th' ? ' ' : ', '}${w.mainStar[s.name as MainStar].gloss}` : s.kind === 'minor' ? w.minor[s.name] : `${w.aux[s.name].en}: ${w.aux[s.name].text}`}
                  {s.brightness && ` · ${s.brightness} ${w.bright[s.brightness]}`}
                  {s.hua && ` · 化${s.hua} ${w.hua[s.hua].en}`}
                </li>
              ))}
              {selP.changsheng && (
                <li>
                  {tr({ en: '長生 cycle', th: 'วงจร 長生' })}: {selP.changsheng} · {tr({ en: '博士 cycle', th: 'วงจร 博士' })}: {selP.boshi}
                </li>
              )}
            </ul>
          </div>
        )}
        <p className="small muted">{w.schoolNote}</p>
      </section>
      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={ziweiText(chart, name, today)} />
    </>
  )
}
