// The Home page's own cards: the person's good directions (Eight Mansions, from
// the Flying Stars art's own working, so the two always agree), a way into the
// Flying Stars house chart, and moving day in Good days.
import { useMemo } from 'react'
import { useWords } from '../../core/text/t.ts'
import { useLang } from '../../i18n/lang.ts'
import { usePersonChart } from '../../people/usePerson.ts'
import { personDirections, type DirectionRow } from '../../sections/house/directions.ts'
import { openGoodDay, openHouseChart } from './links.ts'
import { HOUSE_WORDS } from './words.ts'

export function Directions({ go }: { go: (tab: string) => void }) {
  const [lang] = useLang()
  const w = useWords(HOUSE_WORDS)
  const { chart, name } = usePersonChart()
  const dirs = useMemo(() => (chart ? personDirections(chart, lang) : null), [chart, lang])
  const row = (r: DirectionRow) => (
    <li key={r.star}>
      <b>{r.dir}</b>: {r.meaning}. <span className="muted">{w.dirUse[r.star]}</span> <span className="cn small muted">{r.zh}</span>
    </li>
  )
  return (
    <section className="card house-dirs" aria-labelledby="house-dirs-title">
      <h3 id="house-dirs-title">🧭 {w.dirTitle}</h3>
      <p className="small">{w.dirIntro}</p>
      {dirs ? (
        <>
          <p className="small muted">{w.dirFor(name, dirs.solarYear, dirs.male)}</p>
          <div className="house-dirs-lists">
            <div>
              <h4>{w.dirGood}</h4>
              <ul>{dirs.good.map(row)}</ul>
            </div>
            <div>
              <h4>{w.dirBad}</h4>
              <ul>{dirs.bad.map(row)}</ul>
            </div>
          </div>
        </>
      ) : (
        <p>
          {w.dirNoChart}{' '}
          <button className="btn secondary" onClick={() => go('people')}>
            {w.dirAddDetails}
          </button>
        </p>
      )}
      <p className="small muted">{w.dirHowToFace}</p>
      <p className="house-actions">
        <button className="btn" onClick={() => openHouseChart(go)}>
          {w.houseChart}
        </button>
        <span className="small muted">{w.houseChartNote}</span>
      </p>
    </section>
  )
}

export function MovingDay({ go }: { go: (tab: string) => void }) {
  const w = useWords(HOUSE_WORDS)
  return (
    <section className="card house-moving" aria-labelledby="house-moving-title">
      <h3 id="house-moving-title">📦 {w.movingTitle}</h3>
      <p className="small">{w.movingText}</p>
      <p>
        <button className="btn" onClick={() => openGoodDay(go, 'housewarming')}>
          {w.movingButton}
        </button>
      </p>
    </section>
  )
}
