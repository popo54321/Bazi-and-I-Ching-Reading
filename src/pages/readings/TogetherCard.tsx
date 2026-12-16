import type { GroupInfo } from '../../systems/groups.ts'
import { tr, useLang, pick } from '../../i18n/lang.ts'
import { GROUP_THEME, groupThemeStyle, themeStyle } from '../../systems/themes.ts'
import type { NoteKind, Together } from '../../systems/together.ts'
import { READINGS_PAGE_WORDS as W } from './words.ts'

const TAG: Record<NoteKind, { en: string; th: string }> = {
  agree: { en: W.en.agree, th: W.th.agree },
  differ: { en: W.en.differ, th: W.th.differ },
  note: { en: W.en.note, th: W.th.note },
}

/** `group` carries the culture's name in the reader's language (see groupText). */
export default function TogetherCard({ group, together, onJump }: { group: GroupInfo; together: Together; onJump: (id: string) => void }) {
  const [lang] = useLang()
  const single = together.arts.length === 1
  return (
    <section className="card together art-theme" id={`together-${group.id}`} style={groupThemeStyle(group.id)} data-art={GROUP_THEME[group.id]}>
      <h2>{single ? pick(W).atAGlance : pick(W).readTogether}</h2>
      <p className="muted small">
        {single
          ? pick(W).theHeadlineResultsWith
          : pick(W).theHeadlineResultsOf(group.name)}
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
          <h3 className="together-sub">{single ? pick(W).acrossTraditions : pick(W).whereTheyMeet}</h3>
          <ul className="together-notes">
            {together.notes.map((n) => (
              <li key={n.title}>
                <span className={`tn-tag ${n.kind}`}>{tr(TAG[n.kind])}</span> <b>{n.title}{lang === 'th' ? '' : '.'}</b> {n.text}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
