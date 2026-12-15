import { BRANCH_INFO, ELEMENT_CN, STEM_INFO, TEN_GOD_EN, type TenGod } from '../shared/ganzhi'
import { LIFE_STAGE_EN, type ChartResult, type Pillar } from './engine/chart'

const PILLAR_LABEL: Record<Pillar['key'], string> = { hour: 'Hour', day: 'Day', month: 'Month', year: 'Year' }
const pad = (n: number) => String(n).padStart(2, '0')

function God({ g }: { g: TenGod }) {
  return (
    <span className="god" title={TEN_GOD_EN[g]}>
      <span className="cn">{g}</span> <span className="small">{TEN_GOD_EN[g]}</span>
    </span>
  )
}

export default function ChartView({ chart, currentYear }: { chart: ChartResult; currentYear: number }) {
  // Traditional layout reads right to left: Hour, Day, Month, Year.
  const cols = [...chart.pillars].reverse()
  const dm = chart.dayMaster
  const u = chart.usedLocalTime

  return (
    <>
      <section className="card">
        <h2>Four pillars</h2>
        <p className="small muted">
          Day Master{' '}
          <b className={`cn el-${dm.element}`}>
            {dm.stem} {STEM_INFO[dm.stem].pinyin}
          </b>{' '}
          · {dm.polarity} {dm.element}. Day and hour pillars use {chart.input.useTrueSolarTime ? 'true solar time' : 'clock time'}{' '}
          {u.year}-{pad(u.month)}-{pad(u.day)}
          {chart.input.time && ` ${pad(u.hour)}:${pad(u.minute)}`}
          {chart.solarCorrectionMinutes !== 0 && ` (${chart.solarCorrectionMinutes > 0 ? '+' : ''}${chart.solarCorrectionMinutes} min from clock)`}.
        </p>
        <div className="pillars" style={{ gridTemplateColumns: `8rem repeat(${cols.length}, 1fr)` }}>
          <div className="rowhead" />
          {cols.map((p) => (
            <div key={p.key} className="colhead">
              {PILLAR_LABEL[p.key]}
            </div>
          ))}

          <div className="rowhead">Ten god</div>
          {cols.map((p) => (
            <div key={p.key}>{p.stemTenGod ? <God g={p.stemTenGod} /> : <span className="dm-tag">Day Master</span>}</div>
          ))}

          <div className="rowhead">Heavenly stem</div>
          {cols.map((p) => (
            <div key={p.key} className={`char el-${p.stemElement}`}>
              <span className="cn big">{p.stem}</span>
              <span className="small">
                {STEM_INFO[p.stem].pinyin} · {STEM_INFO[p.stem].polarity} {p.stemElement}
              </span>
            </div>
          ))}

          <div className="rowhead">Earthly branch</div>
          {cols.map((p) => (
            <div key={p.key} className={`char el-${p.branchElement}`}>
              <span className="cn big">{p.branch}</span>
              <span className="small">
                {BRANCH_INFO[p.branch].pinyin} · {BRANCH_INFO[p.branch].animal} · {p.branchElement}
              </span>
            </div>
          ))}

          <div className="rowhead">Hidden stems</div>
          {cols.map((p) => (
            <div key={p.key} className="hidden-stems">
              {p.hidden.map((h) => (
                <div key={h.stem} className={h.role}>
                  <span className={`cn el-${h.element}`}>{h.stem}</span> <God g={h.tenGod} />
                </div>
              ))}
            </div>
          ))}

          <div className="rowhead">Na Yin</div>
          {cols.map((p) => (
            <div key={p.key} className="cn small">
              {p.naYin}
            </div>
          ))}

          <div className="rowhead">Life stage</div>
          {cols.map((p) => (
            <div key={p.key} className="small">
              <span className="cn">{p.lifeStage}</span> {LIFE_STAGE_EN[p.lifeStage]}
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Five-element balance</h2>
        <div className="elements">
          {chart.elements.map((e) => (
            <div key={e.element} className="el-row">
              <span className={`el-name el-${e.element}`}>
                <span className="cn">{ELEMENT_CN[e.element]}</span> {e.element}
              </span>
              <div className="bar">
                <div className={`fill bg-${e.element}`} style={{ width: `${e.percent}%` }} />
              </div>
              <span className="small">
                {e.percent}% <span className="muted">({e.count} visible)</span>
              </span>
            </div>
          ))}
        </div>
        <p className="small muted">
          Visible = stems and branches you can see. Percent also counts hidden stems, weighted 1 / 0.5 / 0.3 for main / middle /
          residual qi. That weighting is a simple first guess, not a seasonal strength score.
        </p>
      </section>

      {chart.luck && (
        <section className="card">
          <h2>Luck pillars</h2>
          <p className="small muted">
            Running {chart.luck.forward ? 'forward' : 'backward'}. First pillar starts {chart.luck.startAfter.years} years{' '}
            {chart.luck.startAfter.months} months {chart.luck.startAfter.days} days after birth, around{' '}
            {chart.luck.startDate.year}-{pad(chart.luck.startDate.month)}-{pad(chart.luck.startDate.day)}.
          </p>
          <div className="luck">
            {chart.luck.pillars.map((l, i, all) => {
              // Exact changeover: each pillar starts on the same day of the year, ten years apart.
              const md = `${pad(chart.luck!.startDate.month)}-${pad(chart.luck!.startDate.day)}`
              const today = new Date().toISOString().slice(0, 10)
              const starts = (p: { startYear: number }) => `${p.startYear}-${md}`
              const next = all[i + 1]
              const now = currentYear > 0 && starts(l) <= today && (!next || today < starts(next))
              return (
                <div key={l.index} className={`luck-col${now ? ' now' : ''}`}>
                  <div className="small muted">
                    {l.startYear}–{l.endYear}
                  </div>
                  <div className="small">age {l.startAge}</div>
                  <div className="small">{TEN_GOD_EN[l.stemTenGod]}</div>
                  <div className={`cn big el-${STEM_INFO[l.stem].element}`}>{l.stem}</div>
                  <div className={`cn big el-${BRANCH_INFO[l.branch].element}`}>{l.branch}</div>
                  <div className="small">{TEN_GOD_EN[l.branchTenGod]}</div>
                  {now && <div className="small now-tag">now</div>}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {chart.notes.length > 0 && (
        <section className="card notes">
          <h3>Notes</h3>
          <ul className="small">
            {chart.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
