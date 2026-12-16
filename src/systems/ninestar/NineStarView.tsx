import { useMemo, useState, type ReactNode } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import Board from './Board'
import { PALACE_JA, STARS, type DirectionInfo, monthPeriod, nineStarChart, solarYearMonth, yearPeriod } from './ninestar'
import { nineStarReading, nineStarText } from './reading'
import { pick, tr, useLang } from '../../i18n/lang'
import { NINESTAR_WORDS } from './words'
import { PLAIN_NS_VIEW, plainWhy } from './plainView'
import './ninestar.css'

export default function NineStarView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const chart = useMemo(() => nineStarChart(base), [base])
  const [lang] = useLang()
  const w = pick(NINESTAR_WORDS, lang)
  const pv = PLAIN_NS_VIEW[lang]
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
        <h2>
          {tr({ en: 'Nine Star Ki', th: 'ดาวเก้าดวง' })} <span className="cn small muted">九星気学</span>
        </h2>
        <p className="small">{pv.intro}</p>
        <ul className="ns-facts">
          <Fact label={pv.main}>
            <b style={{ color: h.hex }}>{chart.honmei}</b> {w.starEn[chart.honmei]}: {w.natureBrief(chart.honmei)}
            <Term>{pv.main[1]} {STARS[chart.honmei].ja}</Term>
          </Fact>
          <Fact label={pv.month}>
            <b>{chart.getsumei}</b> {w.starEn[chart.getsumei]}: {w.natureBrief(chart.getsumei)}
            <Term>{pv.month[1]} {STARS[chart.getsumei].ja}</Term>
          </Fact>
          <Fact label={pv.day}>
            <b>{chart.nichimei}</b> {w.starEn[chart.nichimei]}
            <Term>{pv.day[1]} {STARS[chart.nichimei].ja}</Term>
          </Fact>
          {chart.keisha && (
            <Fact label={pv.tilt}>
              {w.character.keishaPlain(w.keisha[chart.keisha]).split('.')[0]}
              <Term>
                {pv.tilt[1]} {PALACE_JA[chart.keisha]} ({w.palace[chart.keisha]})
              </Term>
            </Fact>
          )}
        </ul>
        <p className="small muted">{pv.boards}</p>
        <div className="ns-boards">
          <Board plain lang={lang} board={chart.birthBoard} title={pv.birthYear(chart.solarYear)} mine={chart.honmei} />
          <Board plain lang={lang} board={chart.monthBoard} title={pv.birthMonth} mine={chart.honmei} />
          <div>
            <Board plain lang={lang} board={yp.board} title={pv.thisYear(yp.solarYear)} mine={chart.honmei} dirs={yp.dirs} />
            <Dirs dirs={yp.dirs} />
          </div>
          <div>
            <Board plain lang={lang} board={mp.board} title={pv.thisMonth} mine={chart.honmei} dirs={mp.dirs} />
            <Dirs dirs={mp.dirs} />
          </div>
        </div>
      </section>
      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={nineStarText(chart, name)} />
    </>
  )
}

/** One line of the number list: the plain label first, then the value, then the term in small grey type. */
function Fact({ label, children }: { label: [string, string]; children: ReactNode }) {
  return (
    <li>
      <b>{label[0]}</b>: {children}
    </li>
  )
}

function Term({ children }: { children: ReactNode }) {
  return <span className="ns-term">{children}</span>
}

/** The good and bad directions under a board, in words, with why each bad one is bad. */
function Dirs({ dirs }: { dirs: DirectionInfo[] }) {
  const [lang] = useLang()
  const w = pick(NINESTAR_WORDS, lang)
  const pv = PLAIN_NS_VIEW[lang]
  const good = dirs.filter((d) => d.status === 'best' || d.status === 'good').map((d) => w.palace[d.palace])
  const bad = dirs.filter((d) => d.status === 'bad').map((d) => `${w.palace[d.palace]} (${plainWhy(d, pv).join(', ')})`)
  return (
    <p className="small ns-dirs">
      <span className="good-text">
        {pv.good}: {good.length ? w.list(good) : pv.noGood}
      </span>
      <br />
      <span className="bad-text">
        {pv.avoid}: {w.list(bad)}
      </span>
    </p>
  )
}
