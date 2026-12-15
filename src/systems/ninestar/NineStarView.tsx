import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import Board from './Board'
import { PALACE_EN, PALACE_JA, STARS, monthPeriod, nineStarChart, solarYearMonth, yearPeriod } from './ninestar'
import { nineStarReading, nineStarText, starName } from './reading'
import './ninestar.css'

export default function NineStarView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const chart = useMemo(() => nineStarChart(base), [base])
  const reading = useMemo(() => nineStarReading(chart), [chart])
  const [nowMs] = useState(() => Date.now())
  const { yp, mp } = useMemo(() => {
    const now = solarYearMonth(nowMs)
    return { yp: yearPeriod(chart, now.year), mp: monthPeriod(chart, now.year, now.month) }
  }, [chart, nowMs])
  const h = STARS[chart.honmei]
  return (
    <>
      <section className="card ns-chart">
        <h2>九星気学 · Nine Star Ki</h2>
        <p>
          Main star <b style={{ color: h.hex }}>{starName(chart.honmei)}</b> · month star <b>{starName(chart.getsumei)}</b> · day star {starName(chart.nichimei)}
          {chart.keisha && <> · tilt palace {PALACE_JA[chart.keisha]} ({PALACE_EN[chart.keisha]})</>}
        </p>
        <p className="small muted">
          Nine Star Ki years start on 4 February, so a birthday in January or early February belongs to the year before. In the boards, south is at the top, as on Japanese charts. Your star is outlined; green squares are your lucky directions and red ones are to avoid.
        </p>
        <div className="ns-boards">
          <Board board={chart.birthBoard} title={`Birth year ${chart.solarYear}`} mine={chart.honmei} />
          <Board board={chart.monthBoard} title="Birth month" mine={chart.honmei} />
          <Board board={yp.board} title={`This year (${yp.solarYear})`} mine={chart.honmei} dirs={yp.dirs} />
          <Board board={mp.board} title={`This month (${mp.branch})`} mine={chart.honmei} dirs={mp.dirs} />
        </div>
      </section>
      <ReadingView reading={reading} title="Profile reading" />
      <CopyText text={nineStarText(chart, name)} label="Copy chart data" />
    </>
  )
}
