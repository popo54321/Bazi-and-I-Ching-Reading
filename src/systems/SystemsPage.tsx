import { SYSTEMS, type SystemId } from './systems'
import '../people/people.css'

export default function SystemsPage({ onPick, current }: { onPick: (id: SystemId) => void; current?: SystemId | null }) {
  return (
    <section className="systems-page">
      <div className="card">
        <h2>Choose a reading system</h2>
        <p className="muted">
          Each tradition reads the same birth details in its own way. They agree more often than you might expect, and each has its own strengths. You
          can switch at any time.
        </p>
      </div>
      <div className="systems-grid">
        {SYSTEMS.map((s) => (
          <article key={s.id} className={`card system-card${s.ready ? '' : ' soon'}`}>
            <h3>{s.name}</h3>
            <div className="native">{s.native}</div>
            <h4>Origin</h4>
            <p className="small">{s.origin}</p>
            <h4>How it works</h4>
            <p className="small">{s.how}</p>
            <h4>Good at</h4>
            <ul className="small">{s.goodAt.map((g) => <li key={g}>{g}</li>)}</ul>
            <h4>Limits</h4>
            <ul className="small">{s.limits.map((g) => <li key={g}>{g}</li>)}</ul>
            <h4>Needs</h4>
            <p className="small">{s.needs}</p>
            <div style={{ marginTop: '0.6rem' }}>
              {s.ready ? (
                <button className={current === s.id ? 'btn secondary' : 'btn'} onClick={() => onPick(s.id)}>
                  {current === s.id ? 'Open again' : `Read with ${s.name}`}
                </button>
              ) : (
                <span className="muted small">Coming soon</span>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
