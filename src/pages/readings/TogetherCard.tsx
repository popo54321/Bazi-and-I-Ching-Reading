import type { GroupInfo } from '../../systems/groups'
import { tr, useLang } from '../../i18n/lang'
import { GROUP_THEME, groupThemeStyle, themeStyle } from '../../systems/themes'
import type { NoteKind, Together } from '../../systems/together'

const TAG: Record<NoteKind, { en: string; th: string }> = {
  agree: { en: 'Agree', th: 'ตรงกัน' },
  differ: { en: 'Differ', th: 'ต่างกัน' },
  note: { en: 'Note', th: 'ข้อสังเกต' },
}

/** `group` carries the culture's name in the reader's language (see groupText). */
export default function TogetherCard({ group, together, onJump }: { group: GroupInfo; together: Together; onJump: (id: string) => void }) {
  const [lang] = useLang()
  const single = together.arts.length === 1
  return (
    <section className="card together art-theme" id={`together-${group.id}`} style={groupThemeStyle(group.id)} data-art={GROUP_THEME[group.id]}>
      <h2>{single ? tr({ en: 'At a glance', th: 'ดูสรุป' }) : tr({ en: 'Read together', th: 'อ่านรวมกัน' })}</h2>
      <p className="muted small">
        {single
          ? tr({
              en: 'The headline results, with links to the other traditions where they read the same thing.',
              th: 'ผลหลักของศาสตร์นี้ พร้อมจุดที่ศาสตร์สายอื่นอ่านเรื่องเดียวกัน',
            })
          : tr({
              en: `The headline results of each ${group.name} art side by side, and where they agree or differ.`,
              th: `ผลหลักของศาสตร์${group.name}แต่ละวิชาวางเทียบกัน และตรงไหนที่ตรงกันหรือต่างกัน`,
            })}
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
          <h3 className="together-sub">{single ? tr({ en: 'Across traditions', th: 'เทียบกับสายอื่น' }) : tr({ en: 'Where they meet', th: 'จุดที่มาบรรจบกัน' })}</h3>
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
