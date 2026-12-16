import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import { BRANCHES } from '../../core/ganzhi'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../../systems/CopyText'
import Board from './Board'
import { palaceParagraph, ziweiReading, ziweiText } from './reading'
import { lunarOf, ziweiChart } from './chart'
import type { MainStar } from './stars'
import { periodFor } from './flow'
import { pick, tr, useLang } from '../../i18n/lang'
import { ZIWEI_WORDS } from './words'
import { starFull, starPlain, stagePlain, ZIWEI_VIEW } from './plainView'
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
  const v = ZIWEI_VIEW[lang]
  const yang = BRANCHES.indexOf(chart.input.yearBranch) % 2 === 0
  const body = chart.palaces[chart.body]
  const centre = (
    <>
      <div className="zw-c-title">
        {v.centreTitle}
        {name ? ` · ${name}` : ''} <span className="zw-cn">紫微斗數</span>
      </div>
      <div>
        {chart.birth?.solar} {lang === 'th' && chart.birth ? `${chart.birth.time}${chart.birth.sunTime ? ` (เวลาสุริยะ ${chart.birth.sunTime})` : ''}` : chart.birth?.clock}
      </div>
      <div className="muted">
        {lang === 'th'
          ? `จันทรคติ ${w.lunarText({ yearStem: chart.input.yearStem, yearBranch: chart.input.yearBranch, month: chart.input.lunarMonth, day: chart.input.lunarDay, isLeap: chart.input.isLeap })} ยาม ${chart.input.hourBranch}`
          : `Lunar ${chart.birth?.lunarText}, ${chart.input.hourBranch} hour`}
      </div>
      <div>
        {tr(chart.input.gender === 'male' ? { en: 'Male', th: 'ชาย' } : { en: 'Female', th: 'หญิง' })}
        {' · '}
        {v.direction(chart.forward)} <span className="small muted">({v.yinYang(yang)})</span>
      </div>
      <div>
        {v.bureau}: <b>{w.bureau[chart.bureau.n]}</b> <span className="zw-cn">{chart.bureau.name}</span>
      </div>
      <div>
        {v.body}: <b>{v.box[body.name]}</b>{' '}
        <span className="zw-cn">
          命宮 {ming.stem}
          {ming.branch} · 身宮 {body.branch}
        </span>
      </div>
      <div>
        {v.guides}: {starFull(chart.mingZhu, w)}{lang === 'th' ? ' และ' : ' and '}{starFull(chart.shenZhu, w)}{' '}
        <span className="zw-cn">
          命主 {chart.mingZhu} · 身主 {chart.shenZhu}
        </span>
      </div>
      <div className="zw-c-now">
        {v.now(per.age)} <span className="zw-cn">{per.yearStem}{per.yearBranch}</span>
      </div>
    </>
  )
  return (
    <>
      <section className="card zw-chart">
        <h2>
          {v.title} <span className="small muted">紫微斗數</span>
        </h2>
        <p className="small muted">
          {v.intro} <span className="zw-cn">{v.introTerms}</span>
        </p>
        <Board chart={chart} marks={{ decade: per.decade?.pos, year: per.year, minor: per.minor }} selected={sel} onSelect={(p) => setSel(p === sel ? undefined : p)} centre={centre} />
        {selP && (
          <div className="zw-detail">
            <h3>
              {w.plainArea[selP.name].short} <span className="zw-cn">{selP.name}</span>
            </h3>
            <p>{palaceParagraph(chart, selP, w)}</p>
            <ul className="small">
              {selP.stars.map((s) => (
                <li key={s.name}>
                  <b>{starPlain(s.name, w, v, lang)}</b> <span className="zw-cn">{s.name}</span>
                  {': '}
                  {s.kind === 'main' ? w.mainStar[s.name as MainStar].gloss : s.kind === 'minor' ? w.minor[s.name] : w.aux[s.name].text}
                  {s.brightness && (
                    <>
                      {' · '}
                      {v.bright[s.brightness]} <span className="zw-cn">{s.brightness}</span>
                    </>
                  )}
                  {s.hua && (
                    <>
                      {' · '}
                      {v.hua[s.hua]} <span className="zw-cn">化{s.hua}</span>
                    </>
                  )}
                </li>
              ))}
              {selP.changsheng && (
                <li>
                  {v.cycle}: {stagePlain(selP.changsheng, lang)}{' '}
                  <span className="zw-cn">
                    長生 {selP.changsheng} · 博士 {selP.boshi}
                  </span>
                </li>
              )}
            </ul>
          </div>
        )}
        <details className="tech">
          <summary>{v.details}</summary>
          <p className="small muted">{w.schoolNote}</p>
        </details>
      </section>
      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={ziweiText(chart, name, today)} />
    </>
  )
}
