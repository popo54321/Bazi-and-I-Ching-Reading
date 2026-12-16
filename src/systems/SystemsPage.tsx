import { FAMILIES, groupInfo, type GroupId } from './groups'
import { tr } from '../i18n/lang'
import { SYSTEMS, type SystemId } from './systems'
import { GROUP_THEME, groupThemeStyle, themeStyle } from './themes'
import '../people/people.css'
import './themes.css'

export default function SystemsPage({ onPick, onPickGroup }: { onPick: (id: SystemId) => void; onPickGroup: (id: GroupId) => void }) {
  return (
    <section className="systems-page">
      <div className="card">
        <h2>Choose a tradition</h2>
        <p className="muted">
          The arts are grouped by where they came from: the East Asian family (China, Korea, Japan), the Indian and Thai family, and the West. Arts of one
          tradition share their roots and often read the same thing in different ways, so each family opens on one page with a summary of where they agree.
        </p>
      </div>
      {FAMILIES.map((f) => (
        <div key={f.id} className="systems-family">
          <h2 className="family-title">
            {tr(f.name)} <span className="native small">{f.native}</span>
          </h2>
      {f.groups.map(groupInfo).map((g) => (
        <div key={g.id} className="systems-group">
          <header className="card group-head art-theme" style={groupThemeStyle(g.id)} data-art={GROUP_THEME[g.id]}>
            <h2>
              {g.name} {g.native !== g.name && <span className="native">{g.native}</span>}
            </h2>
            <p className="small">{g.origin}</p>
            <button className="btn" onClick={() => onPickGroup(g.id)}>
              {g.arts.length > 1 ? `Read the ${g.name} arts together` : `Read ${g.name}`}
            </button>
          </header>
          <div className="systems-grid">
            {g.arts.map((id) => SYSTEMS.find((s) => s.id === id)!).map((s) => (
              <article key={s.id} className={`card system-card art-theme${s.ready ? '' : ' soon'}`} style={themeStyle(s.id)} data-art={s.id}>
                <h3>{s.name}</h3>
                <div className="native">{s.native}</div>
                <h4>Origin</h4>
                <p className="small">{s.origin}</p>
                <h4>How it works</h4>
                <p className="small">{s.how}</p>
                <h4>Good at</h4>
                <ul className="small">{s.goodAt.map((x) => <li key={x}>{x}</li>)}</ul>
                <h4>Limits</h4>
                <ul className="small">{s.limits.map((x) => <li key={x}>{x}</li>)}</ul>
                <h4>Needs</h4>
                <p className="small">{s.needs}</p>
                <div style={{ marginTop: '0.6rem' }}>
                  {s.ready ? (
                    <button className="btn" onClick={() => onPick(s.id)}>
                      Read with {s.name}
                    </button>
                  ) : (
                    <span className="muted small">Coming soon</span>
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
