import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import { BRANCHES } from '../../shared/ganzhi'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import Board from './Board'
import { SCHOOL_NOTE, palaceParagraph, ziweiReading, ziweiText } from './reading'
import { AUX_TEXT, BRIGHT_TEXT, HUA_TEXT, MAIN_STAR_TEXT, MINOR_TEXT } from './texts'
import { lunarOf, periodFor, ziweiChart, type MainStar } from './ziwei'
import './ziwei.css'

export default function ZiweiView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const chart = useMemo(() => ziweiChart(base), [base])
  const [nowMs] = useState(() => Date.now())
  const today = useMemo(() => new Date(nowMs), [nowMs])
  const reading = useMemo(() => (chart ? ziweiReading(chart, today) : null), [chart, today])
  const per = useMemo(() => {
    if (!chart) return null
    const l = lunarOf(today.getFullYear(), today.getMonth() + 1, today.getDate())
    return periodFor(chart, l.year)
  }, [chart, today])
  const [sel, setSel] = useState<number>()

  if (!chart || !reading || !per) {
    return (
      <section className="card">
        <h2>紫微斗數 · Zi Wei Dou Shu</h2>
        <p>Zi Wei Dou Shu needs the birth time: the two-hour period of birth decides the Life palace and where most stars fall. Add a birth time to see the chart.</p>
      </section>
    )
  }
  const ming = chart.palaces[chart.ming]
  const selP = sel !== undefined ? chart.palaces[sel] : undefined
  const centre = (
    <>
      <div className="zw-c-title">紫微斗數{name ? ` · ${name}` : ''}</div>
      <div>{chart.birth?.solar} {chart.birth?.clock}</div>
      <div>Lunar {chart.birth?.lunarText}, {chart.input.hourBranch} hour</div>
      <div>
        {chart.input.gender === 'male' ? 'Male' : chart.input.gender === 'female' ? 'Female' : 'Gender not given'}
        {chart.forward !== null && ` · ${BRANCHES.indexOf(chart.input.yearBranch) % 2 === 0 ? 'yang' : 'yin'} year, periods run ${chart.forward ? 'clockwise' : 'anticlockwise'}`}
      </div>
      <div>
        <b>{chart.bureau.name}</b> ({chart.bureau.en}) · 命宮 {ming.stem}
        {ming.branch} · 身宮 {chart.palaces[chart.body].branch}
      </div>
      <div>命主 {chart.mingZhu} · 身主 {chart.shenZhu}</div>
      <div className="zw-c-now">
        Now: {per.yearStem}
        {per.yearBranch} year, nominal age {per.age}
      </div>
    </>
  )
  return (
    <>
      <section className="card zw-chart">
        <h2>紫微斗數 · Zi Wei Dou Shu</h2>
        <p className="small muted">
          The twelve palaces sit round the board, each in one earthly branch. The gold outline is your 命宮 (Life palace) and 身 marks your 身宮 (Body palace). Blue shading is your current ten-year period (大限) and green your palace for this Chinese year (流年). Small raised letters show star strength (廟 best to 陷 weakest); coloured badges are the birth-year transformations: 祿 Prosperity, 權 Power, 科 Fame, 忌 Obstacle. Tap a palace for details.
        </p>
        <Board chart={chart} marks={{ decade: per.decade?.pos, year: per.year, minor: per.minor }} selected={sel} onSelect={(p) => setSel(p === sel ? undefined : p)} centre={centre} />
        {selP && (
          <div className="zw-detail">
            <p>{palaceParagraph(chart, selP)}</p>
            <ul className="small">
              {selP.stars.map((s) => (
                <li key={s.name}>
                  <b>{s.name}</b>{' '}
                  {s.kind === 'main' ? `${MAIN_STAR_TEXT[s.name as MainStar].en}, ${MAIN_STAR_TEXT[s.name as MainStar].gloss}` : s.kind === 'minor' ? MINOR_TEXT[s.name] : `${AUX_TEXT[s.name].en}: ${AUX_TEXT[s.name].text}`}
                  {s.brightness && ` · ${s.brightness} ${BRIGHT_TEXT[s.brightness]}`}
                  {s.hua && ` · 化${s.hua} ${HUA_TEXT[s.hua].en}`}
                </li>
              ))}
              {selP.changsheng && <li>長生 cycle: {selP.changsheng} · 博士 cycle: {selP.boshi}</li>}
            </ul>
          </div>
        )}
        <p className="small muted">{SCHOOL_NOTE}</p>
      </section>
      <ReadingView reading={reading} title="Profile reading" />
      <CopyText text={ziweiText(chart, name, today)} label="Copy chart data" />
    </>
  )
}
