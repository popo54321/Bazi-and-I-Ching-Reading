import type { GroupInfo } from './groups'
import { GROUP_THEME, groupThemeStyle, themeStyle } from './themes'
import type { NoteKind, Together } from './together'

const TAG: Record<NoteKind, string> = { agree: 'Agree', differ: 'Differ', note: 'Note' }

export default function TogetherCard({ group, together, onJump }: { group: GroupInfo; together: Together; onJump: (id: string) => void }) {
  const single = together.arts.length === 1
  return (
    <section className="card together art-theme" id={`together-${group.id}`} style={groupThemeStyle(group.id)} data-art={GROUP_THEME[group.id]}>
      <h2>{single ? 'At a glance' : 'Read together'}</h2>
      <p className="muted small">
        {single
          ? 'The headline results, with links to the other traditions where they read the same thing.'
          : `The headline results of each ${group.name} art side by side, and where they agree or differ.`}
      </p>
      <div className="together-grid">
        {together.arts.map((a) => (
          <article key={a.id} className="together-art" style={themeStyle(a.id)}>
            <h3>
              <button className="link together-jump" onClick={() => onJump(a.id)}>
                {a.name}
              </button>{' '}
              <span className="native">{a.native}</span>
            </h3>
            <p className="together-headline">{a.headline}</p>
            {a.facts.length > 0 && (
              <dl>
                {a.facts.map((f) => (
                  <div key={f.label} className="together-fact">
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </article>
        ))}
      </div>
      {together.notes.length > 0 && (
        <>
          <h3 className="together-sub">{single ? 'Across traditions' : 'Where they meet'}</h3>
          <ul className="together-notes">
            {together.notes.map((n) => (
              <li key={n.title}>
                <span className={`tn-tag ${n.kind}`}>{TAG[n.kind]}</span> <b>{n.title}.</b> {n.text}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
