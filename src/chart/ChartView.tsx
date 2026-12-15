import { useMemo, useState } from 'react'
import { BRANCH_INFO, ELEMENT_CN, STEM_INFO, TEN_GOD_EN, type TenGod } from '../shared/ganzhi'
import { assessPillar, flowYears } from '../shared/flow'
import { LIFE_STAGE_EN, lifeStage, type ChartResult, type Pillar } from './engine/chart'
import ChartAnalysisView from './ChartAnalysisView'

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
  const a = chart.analysis
  const simple = useMemo(() => chart.pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch })), [chart])
  const luckAssess = useMemo(
    () => chart.luck?.pillars.map((l) => assessPillar(l.stem, l.branch, simple, a.strength)) ?? [],
    [chart, simple, a.strength],
  )
  const [picked, setPicked] = useState<number | null>(null)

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

          <div className="rowhead">Day Master stage 星運</div>
          {cols.map((p) => (
            <div key={p.key} className="small">
              <span className="cn">{p.lifeStage}</span> {LIFE_STAGE_EN[p.lifeStage]}
            </div>
          ))}

          <div className="rowhead">Self-sitting 自坐</div>
          {cols.map((p) => {
            const st = a.selfSitting.find((x) => x.pillar === p.key)?.stage ?? ''
            return (
              <div key={p.key} className="small">
                <span className="cn">{st}</span> {LIFE_STAGE_EN[st]}
              </div>
            )
          })}

          <div className="rowhead">Stars 神煞</div>
          {cols.map((p) => {
            const here = a.stars.filter((s) => s.pillar === p.key)
            const voids = a.kongWang.hits.filter((h) => h.pillar === p.key)
            return (
              <div key={p.key} className="small">
                {here.map((s, i) => (
                  <span key={i} title={`${s.en}: ${s.meaning}`} className="cn">
                    {s.zh}{' '}
                  </span>
                ))}
                {voids.length > 0 && <span className="cn void">空亡</span>}
                {here.length === 0 && voids.length === 0 && <span className="muted">none</span>}
              </div>
            )
          })}
        </div>
      </section>

      <ChartAnalysisView chart={chart} />

      <section className="card">
        <h2>Five-element balance 五行</h2>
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
          Visible = stems and branches you can see. Percent uses the 10-point scheme: each stem 10 points, each branch 10 points
          shared by its hidden stems (6/3/1, 7/3 or 10), and the month branch counted twice because it sets the season.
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
                <div
                  key={l.index}
                  className={`luck-col v-${luckAssess[i]?.verdict}${now ? ' now' : ''}${picked === i ? ' selected' : ''}`}
                  onClick={() => setPicked(picked === i ? null : i)}
                  title="Show the ten years in this luck pillar"
                >
                  <div className="small muted">
                    {l.startYear}–{l.endYear}
                  </div>
                  <div className="small">age {l.startAge}</div>
                  <div className="small">{TEN_GOD_EN[l.stemTenGod]}</div>
                  <div className={`cn big el-${STEM_INFO[l.stem].element}`}>{l.stem}</div>
                  <div className={`cn big el-${BRANCH_INFO[l.branch].element}`}>{l.branch}</div>
                  <div className="small">{TEN_GOD_EN[l.branchTenGod]}</div>
                  <div className={`verdict-tag ${luckAssess[i]?.verdict}`}>{luckAssess[i]?.verdict}</div>
                  <div className="small muted cn">{lifeStage(chart.dayMaster.stem, l.branch)}</div>
                  {now && <div className="small now-tag">now</div>}
                </div>
              )
            })}
          </div>
          <p className="small muted">Tap a luck pillar to see its ten yearly pillars. Colours: green favourable, gold mixed, red challenging, judged against your useful elements and clashes with your chart.</p>
          {(() => {
            const idx = picked ?? chart.luck.pillars.findIndex((l) => l.startYear <= currentYear && currentYear <= l.endYear)
            const l = chart.luck.pillars[idx]
            if (!l) return null
            const years = flowYears(l.startYear, l.endYear, chart.input.date.year, simple, a.strength)
            return (
              <>
                <h3>
                  Yearly pillars 流年 in <span className="cn">{l.stem + l.branch}</span> ({l.startYear}–{l.endYear})
                </h3>
                <table className="table small">
                  <thead>
                    <tr>
                      <th>Year</th>
                      <th>Pillar</th>
                      <th>Ten Gods</th>
                      <th>Outlook</th>
                      <th>Why</th>
                    </tr>
                  </thead>
                  <tbody>
                    {years.map((y) => (
                      <tr key={y.year} className={y.year === currentYear ? 'this-year' : ''}>
                        <td>
                          {y.year} <span className="muted">age {y.age}</span>
                        </td>
                        <td className="cn">
                          <span className={`el-${y.stemElement}`}>{y.stem}</span>
                          <span className={`el-${y.branchElement}`}>{y.branch}</span>
                        </td>
                        <td>
                          {TEN_GOD_EN[y.stemTenGod]} / {TEN_GOD_EN[y.branchTenGod]}
                        </td>
                        <td>
                          <span className={`verdict-tag ${y.verdict}`}>{y.verdict}</span>
                        </td>
                        <td>
                          {[...y.notes, ...y.relations.filter((r) => r.type !== 'clash').map((r) => `${r.zh} ${r.detail}`)].join('; ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )
          })()}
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
