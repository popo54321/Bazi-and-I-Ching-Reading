import { ELEMENT_CN, TEN_GOD_EN, type Element } from '../shared/ganzhi'
import { STRUCTURE_ZH, STRENGTH_NOTE, type ChartAnalysis } from '../shared/analysis'
import type { ChartResult } from './engine/chart'

const PILLAR = { year: 'Year', month: 'Month', day: 'Day', hour: 'Hour' } as const

function ElChip({ e }: { e: Element }) {
  return (
    <span className={`chip el-${e}`}>
      <span className="cn">{ELEMENT_CN[e]}</span> {e}
    </span>
  )
}

function Bars({ rows }: { rows: { label: React.ReactNode; percent: number; cls?: string; extra?: string }[] }) {
  const max = Math.max(...rows.map((r) => r.percent), 1)
  return (
    <div className="elements">
      {rows.map((r, i) => (
        <div key={i} className="el-row">
          <span className="el-name">{r.label}</span>
          <div className="bar">
            <div className={`fill ${r.cls ?? 'bg-accent'}`} style={{ width: `${(r.percent / max) * 100}%` }} />
          </div>
          <span className="small">
            {r.percent}% {r.extra && <span className="muted">{r.extra}</span>}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function ChartAnalysisView({ chart }: { chart: ChartResult }) {
  const a: ChartAnalysis = chart.analysis
  const s = a.strength
  return (
    <>
      <section className="card">
        <h2>Strength and useful elements 身強弱 · 喜用神</h2>
        <p className="verdict">
          Day Master is <b>{s.label}</b> ({s.supportPercent}% support). Pattern <b className="cn">{a.pattern.zh}</b> {a.pattern.en}.
        </p>
        <div className="chips-row">
          <span className="muted small">Favourable 喜用</span>
          {s.favourable.map((e) => (
            <ElChip key={e} e={e} />
          ))}
        </div>
        <div className="chips-row">
          <span className="muted small">Unfavourable 忌</span>
          {s.unfavourable.map((e) => (
            <ElChip key={e} e={e} />
          ))}
        </div>
        <ul className="small">
          {s.reasoning.map((r) => (
            <li key={r}>{r}</li>
          ))}
          <li>{a.pattern.detail}</li>
        </ul>
        <p className="small muted">{STRENGTH_NOTE}</p>
      </section>

      <section className="card two-col">
        <div>
          <h3>Ten Gods profile 十神</h3>
          <Bars rows={a.tenGods.map((g) => ({ label: <><span className="cn">{g.key}</span> {TEN_GOD_EN[g.key]}</>, percent: g.percent, extra: `${g.points} pts` }))} />
        </div>
        <div>
          <h3>Five structures 五行結構</h3>
          <Bars rows={a.structures.map((x) => ({ label: <><span className="cn">{STRUCTURE_ZH[x.key]}</span> {x.key}</>, percent: x.percent, extra: `${x.points} pts` }))} />
        </div>
      </section>

      <section className="card">
        <h2>Symbolic stars 神煞</h2>
        {a.stars.length === 0 ? (
          <p className="small muted">No common symbolic stars fall in this chart.</p>
        ) : (
          <table className="table small">
            <thead>
              <tr>
                <th>Star</th>
                <th>In pillar</th>
                <th>Found from</th>
                <th>Traditional meaning</th>
              </tr>
            </thead>
            <tbody>
              {a.stars.map((st, i) => (
                <tr key={i}>
                  <td>
                    <span className="cn">{st.zh}</span> {st.en}
                  </td>
                  <td>
                    {PILLAR[st.pillar]} <span className="cn">{st.branch}</span>
                  </td>
                  <td>{PILLAR[st.from]}</td>
                  <td>{st.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="small muted">
          Void branches 空亡: by day pillar <span className="cn">{a.kongWang.byDay.join('')}</span>, by year pillar{' '}
          <span className="cn">{a.kongWang.byYear.join('')}</span>.
          {a.kongWang.hits.length > 0 &&
            ` Void in your chart: ${a.kongWang.hits.map((h) => `${PILLAR[h.pillar]} ${h.branch} (by ${h.by})`).join(', ')}. A void pillar's promise tends to feel empty until a clash or combination fills it.`}
        </p>
      </section>

      <section className="card">
        <h2>Interactions in your chart 刑沖合害</h2>
        {a.interactions.length === 0 ? (
          <p className="small muted">No combinations or clashes between your own pillars.</p>
        ) : (
          <ul className="small">
            {a.interactions.map((r, i) => (
              <li key={i} className={`tone-${r.tone}`}>
                <span className="cn">{r.zh}</span> {r.en}: {r.detail} ({r.pillars.map((p) => PILLAR[p]).join(' and ')})
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Palaces and life trigram 宮位 · 命卦</h2>
        <table className="table small">
          <tbody>
            {chart.palaces.map((p) => (
              <tr key={p.zh}>
                <td>
                  <span className="cn">{p.zh}</span> {p.en}
                </td>
                <td className="cn">
                  {p.pillar} {p.naYin}
                </td>
                <td>{p.meaning}</td>
              </tr>
            ))}
            {a.mingGua && (
              <tr>
                <td>
                  <span className="cn">命卦</span> Ming Gua
                </td>
                <td>
                  {a.mingGua.number} <span className="cn">{a.mingGua.trigram}</span>
                </td>
                <td>
                  {a.mingGua.group} group. Home direction {a.mingGua.direction}; best direction for wealth and health (生氣){' '}
                  {a.mingGua.bestDirection}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </>
  )
}
