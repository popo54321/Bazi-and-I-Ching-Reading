import { useMemo, useState, type ReactNode } from 'react'
import type { ChartResult } from '../../chart/engine/chart.ts'
import ReadingView from '../../reading/ReadingView.tsx'
import CopyText from '../../systems/CopyText.tsx'
import Board from './Board.tsx'
import { CYCLE_JA, PALACE_JA, STARS, type DirectionInfo, type NineStarChart, monthPeriod, nextCycleYear, nineStarChart, nineYearCycle, solarYearMonth, yearPeriod } from './ninestar.ts'
import { nineStarReading, nineStarText } from './reading.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { NINESTAR_WORDS } from './words.ts'
import { PLAIN_NS_VIEW, plainWhy } from './plainView.ts'
import './ninestar.css'
import { NINESTAR_VIEW_WORDS as W } from './viewWords.ts'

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
          {pick(W).nineStarKi} <span className="cn small muted">九星気学</span>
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
        <NineYearStrip chart={chart} solarYear={yp.solarYear} />
      </section>
      <ReadingView reading={reading} title={pick(W).profileReading} />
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

/** The nine-year round as a strip: which square your star sits in each year, good years and resting years marked. */
export function NineYearStrip({ chart, solarYear }: { chart: NineStarChart; solarYear: number }) {
  const [lang] = useLang()
  const w = pick(NINESTAR_WORDS, lang)
  const v = PLAIN_NS_VIEW[lang].cycle
  const years = nineYearCycle(chart, solarYear)
  const at = years.findIndex((y) => y.now)
  const here = years[at]
  return (
    <div className="ns-cycle">
      <h3>
        {v.title[0]} <Term>{v.title[1]}</Term>
      </h3>
      <p className="small">{v.intro}</p>
      <ol className="ns-strip">
        {years.map((y, i) => (
          <li key={y.solarYear} className={`ns-year ${y.kind}${y.now ? ' now' : ''}`} title={`${w.periodPlain[y.palace].short} · ${PALACE_JA[y.palace]} ${CYCLE_JA[y.palace]}`}>
            <span className="ns-year-n">{y.solarYear}</span>
            <b>{v.kind[y.kind]}</b>
            <span className="ns-sr">{v.step(i + 1)}</span>
          </li>
        ))}
      </ol>
      <p>
        <b>{v.now(here.solarYear, w.periodPlain[here.palace].short)}</b> {w.periodPlain[here.palace].text}
        <Term>
          {v.step(at + 1)} · {PALACE_JA[here.palace]} {CYCLE_JA[here.palace]} · {v.yearStart}
        </Term>
      </p>
      <p className="small">
        {v.next('good', nextCycleYear(chart, solarYear, 'good'))} {v.next('rest', nextCycleYear(chart, solarYear, 'rest'))}
      </p>
      <p className="small ns-legend">
        {(['good', 'rest', 'care'] as const).map((k) => (
          <span key={k} className={`ns-key ${k}`}>
            <b>{v.kind[k]}</b>: {v.legend[k]}
          </span>
        ))}
      </p>
    </div>
  )
}
