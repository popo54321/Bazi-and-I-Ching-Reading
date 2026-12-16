// The parts the list sections share (herbs, charms, places to pray): the intro
// with the cow, the filters (pills, drop-downs and search), the cards, the empty state, the detail frame
// and the sources.
import type { ReactNode } from 'react'
import { Cow, type CowPose } from '../../mascot/Cow.tsx'
import { useWords } from '../../core/text/t.ts'
import type { Source } from '../../sections/content.types.ts'
import { SHELF_WORDS } from './words.ts'
import './shelf.css'

/** The top of a section page: the cow, the title, what the page holds and the notice. */
export function ShelfIntro({ pose, cowAlt, title, children, notice }: { pose: CowPose; cowAlt: string; title: string; children: ReactNode; notice: string }) {
  return (
    <section className="shelf-intro card">
      <Cow pose={pose} size={110} title={cowAlt} className="shelf-cow" />
      <div>
        <h2>{title}</h2>
        {children}
        <p className="shelf-notice small">{notice}</p>
      </div>
    </section>
  )
}

export interface PillOption<T extends string> {
  id: T
  label: string
}

/** One row of filter pills, with "All" first. */
export function Pills<T extends string>({ label, options, value, onChange }: { label: string; options: readonly PillOption<T>[]; value: T | null; onChange: (v: T | null) => void }) {
  const w = useWords(SHELF_WORDS)
  return (
    <div className="shelf-filter">
      <span className="small muted">{label}</span>
      <div className="system-pills" role="group" aria-label={label}>
        <button className={`person-chip${value === null ? ' active' : ''}`} aria-pressed={value === null} onClick={() => onChange(null)}>
          {w.all}
        </button>
        {options.map((o) => (
          <button key={o.id} className={`person-chip${value === o.id ? ' active' : ''}`} aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** A labelled drop-down with "All" first: for filters with too many choices for a row of pills on a phone. */
export function Picker<T extends string>({ label, options, value, onChange }: { label: string; options: readonly PillOption<T>[]; value: T | null; onChange: (v: T | null) => void }) {
  const w = useWords(SHELF_WORDS)
  return (
    <label className="shelf-filter shelf-picker">
      <span className="small muted">{label}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? null : (e.target.value as T))}>
        <option value="">{w.all}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

/** A labelled search box. */
export function SearchBox({ label, hint, value, onChange }: { label: string; hint: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="shelf-filter shelf-search">
      <span className="small muted">{label}</span>
      <input type="search" value={value} placeholder={hint} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

/** The cow and "being filled in", for a list with nothing in it yet. */
export function EmptyShelf({ pose }: { pose: CowPose }) {
  const w = useWords(SHELF_WORDS)
  return (
    <div className="shelf-empty card">
      <Cow pose={pose} size={96} title={w.cowAlt} />
      <div>
        <h3>{w.fillingTitle}</h3>
        <p>{w.fillingText}</p>
      </div>
    </div>
  )
}

/** A list of cards, or the empty state, or "nothing matches" with a way back to everything. */
export function ShelfList({ pose, total, shown, onReset, children }: { pose: CowPose; total: number; shown: number; onReset: () => void; children: ReactNode }) {
  const w = useWords(SHELF_WORDS)
  if (!total) return <EmptyShelf pose={pose} />
  return (
    <>
      <p className="small muted">{w.count(total)}</p>
      {shown ? (
        <div className="shelf-cards">{children}</div>
      ) : (
        <p className="shelf-none">
          {w.noMatch}{' '}
          <button className="btn secondary" onClick={onReset}>
            {w.showAll}
          </button>
        </p>
      )}
    </>
  )
}

/** One card in a list: a button that opens the entry. */
export function ShelfCard({ title, sub, text, tags, onOpen }: { title: string; sub?: string; text: string; tags: string[]; onOpen: () => void }) {
  return (
    <button className="shelf-card card" onClick={onOpen}>
      <strong>{title}</strong>
      {sub && <span className="small muted">{sub}</span>}
      <span className="shelf-card-text">{text}</span>
      {tags.length > 0 && (
        <span className="shelf-tags">
          {tags.map((t) => (
            <span key={t} className="shelf-tag small">
              {t}
            </span>
          ))}
        </span>
      )}
    </button>
  )
}

/** The frame of one entry's page: back, the title and the parts. */
export function ShelfDetail({ title, sub, onBack, children }: { title: string; sub?: string; onBack: () => void; children: ReactNode }) {
  const w = useWords(SHELF_WORDS)
  return (
    <article className="shelf-detail">
      <button className="btn secondary" onClick={onBack}>
        ← {w.back}
      </button>
      <header className="card">
        <h2>{title}</h2>
        {sub && <p className="small muted">{sub}</p>}
      </header>
      {children}
    </article>
  )
}

/** One part of an entry's page, with a heading. A part with nothing in it is left out. */
export function Part({ title, tone, children }: { title: string; tone?: 'care'; children: ReactNode }) {
  return (
    <section className={`shelf-part card${tone === 'care' ? ' shelf-care' : ''}`}>
      <h3>{title}</h3>
      {children}
    </section>
  )
}

/** A plain list of lines. */
export const Lines = ({ items }: { items: string[] }) =>
  items.length === 1 ? (
    <p>{items[0]}</p>
  ) : (
    <ul>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )

/** The sources of an entry. */
export function Sources({ sources }: { sources: readonly Source[] }) {
  const w = useWords(SHELF_WORDS)
  return (
    <Part title={w.sources}>
      <ul className="small">
        {sources.map((s) => (
          <li key={s.title + (s.by ?? '')}>
            {s.url ? (
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.title}
              </a>
            ) : (
              s.title
            )}
            {s.by && `, ${s.by}`}
            {s.year && ` (${s.year})`}
          </li>
        ))}
      </ul>
    </Part>
  )
}
