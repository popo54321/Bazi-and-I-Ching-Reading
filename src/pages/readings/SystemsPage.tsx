import { FAMILIES, groupInfo, groupText, type GroupId } from '../../systems/groups.ts'
import { tr, useLang, pick } from '../../i18n/lang.ts'
import { systemText } from '../../systems/systems.ts'
import { GROUP_THEME, groupThemeStyle, themeStyle } from '../../systems/themes.ts'
import type { ArtId } from '../../arts/types.ts'
import '../../people/people.css'
import '../../systems/themes.css'
import { READINGS_PAGE_WORDS as W } from './words.ts'

export default function SystemsPage({ onPick, onPickGroup }: { onPick: (id: ArtId) => void; onPickGroup: (id: GroupId) => void }) {
  const [lang] = useLang()
  return (
    <section className="systems-page">
      <div className="card">
        <h2>{pick(W).chooseATradition}</h2>
        <p className="muted">
          {pick(W).theArtsAreGrouped}
        </p>
      </div>
      {FAMILIES.map((f) => (
        <div key={f.id} className="systems-family">
          <h2 className="family-title">
            {tr(f.name)} <span className="native small">{f.native}</span>
          </h2>
      {f.groups.map((id) => groupText(groupInfo(id), lang)).map((g) => (
        <div key={g.id} className="systems-group">
          <header className="card group-head art-theme" style={groupThemeStyle(g.id)} data-art={GROUP_THEME[g.id]}>
            <h2>
              {g.name} {g.native !== g.name && <span className="native">{g.native}</span>}
            </h2>
            <p className="small">{g.origin}</p>
            <button className="btn" onClick={() => onPickGroup(g.id)}>
              {g.arts.length > 1 ? pick(W).readTheArtsTogether(g.name) : pick(W).read(g.name)}
            </button>
          </header>
          <div className="systems-grid">
            {g.arts.map((id) => systemText(id, lang)).map((s) => (
              <article key={s.id} className={`card system-card art-theme${s.ready ? '' : ' soon'}`} style={themeStyle(s.id)} data-art={s.id}>
                <h3>{s.name}</h3>
                <div className="native">{s.native}</div>
                <h4>{pick(W).origin}</h4>
                <p className="small">{s.origin}</p>
                <h4>{pick(W).howItWorks}</h4>
                <p className="small">{s.how}</p>
                <h4>{pick(W).goodAt}</h4>
                <ul className="small">{s.goodAt.map((x) => <li key={x}>{x}</li>)}</ul>
                <h4>{pick(W).limits}</h4>
                <ul className="small">{s.limits.map((x) => <li key={x}>{x}</li>)}</ul>
                <h4>{pick(W).needs}</h4>
                <p className="small">{s.needs}</p>
                <div style={{ marginTop: '0.6rem' }}>
                  {s.ready ? (
                    <button className="btn" onClick={() => onPick(s.id)}>
                      {pick(W).readWith(s.name)}
                    </button>
                  ) : (
                    <span className="muted small">{pick(W).comingSoon}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      ))}
        </div>
      ))}
    </section>
  )
}
