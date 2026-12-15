import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import Board from './Board'
import { PALACE_JA, STARS, monthPeriod, nineStarChart, solarYearMonth, yearPeriod } from './ninestar'
import { nineStarReading, nineStarText, starName } from './reading'
import { pick, tr, useLang } from '../../i18n/lang'
import { NINESTAR_WORDS } from './words'
import './ninestar.css'

export default function NineStarView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const chart = useMemo(() => nineStarChart(base), [base])
  const [lang] = useLang()
  const w = pick(NINESTAR_WORDS, lang)
  const [nowMs] = useState(() => Date.now())
  const reading = useMemo(() => nineStarReading(chart, new Date(nowMs), lang), [chart, nowMs, lang])
  const { yp, mp } = useMemo(() => {
    const now = solarYearMonth(nowMs)
    return { yp: yearPeriod(chart, now.year), mp: monthPeriod(chart, now.year, now.month) }
  }, [chart, nowMs])
  const h = STARS[chart.honmei]
  return (
    <>
      <section className="card ns-chart">
        <h2>九星気学 · {tr({ en: 'Nine Star Ki', th: 'ดาวเก้าดวง' })}</h2>
        <p>
          {tr({ en: 'Main star', th: 'ดาวประจำปี' })} <b style={{ color: h.hex }}>{starName(chart.honmei, w)}</b> · {tr({ en: 'month star', th: 'ดาวประจำเดือน' })} <b>{starName(chart.getsumei, w)}</b> ·{' '}
          {tr({ en: 'day star', th: 'ดาวประจำวัน' })} {starName(chart.nichimei, w)}
          {chart.keisha && (
            <>
              {' '}
              · {tr({ en: 'tilt palace', th: 'วังเอียง' })} {PALACE_JA[chart.keisha]} ({w.palace[chart.keisha]})
            </>
          )}
        </p>
        <p className="small muted">
          {tr({
            en: 'Nine Star Ki years start on 4 February, so a birthday in January or early February belongs to the year before. In the boards, south is at the top, as on Japanese charts. Your star is outlined; green squares are your lucky directions and red ones are to avoid.',
            th: 'ปีของดาวเก้าดวงเริ่มวันที่ 4 กุมภาพันธ์ คนที่เกิดเดือนมกราคมหรือต้นกุมภาพันธ์จึงนับเป็นปีก่อนหน้า ในผัง ทิศใต้อยู่ด้านบนเหมือนผังของญี่ปุ่น ดาวของคุณมีกรอบล้อม ช่องสีเขียวคือทิศมงคล ช่องสีแดงคือทิศที่ควรเลี่ยง',
          })}
        </p>
        <div className="ns-boards">
          <Board board={chart.birthBoard} title={`${tr({ en: 'Birth year', th: 'ปีเกิด' })} ${chart.solarYear}`} mine={chart.honmei} />
          <Board board={chart.monthBoard} title={tr({ en: 'Birth month', th: 'เดือนเกิด' })} mine={chart.honmei} />
          <Board board={yp.board} title={`${tr({ en: 'This year', th: 'ปีนี้' })} (${yp.solarYear})`} mine={chart.honmei} dirs={yp.dirs} />
          <Board board={mp.board} title={`${tr({ en: 'This month', th: 'เดือนนี้' })} (${mp.branch})`} mine={chart.honmei} dirs={mp.dirs} />
        </div>
      </section>
      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={nineStarText(chart, name)} />
    </>
  )
}
