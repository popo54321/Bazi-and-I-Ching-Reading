// One picker for saved people: the header's "Reading for", the second person on Compatibility and
// Export (drop-downs) and the row of people on Birth details (buttons).
import { tr, type Lang } from '../i18n/lang'
import { personLabel, usePeople } from './people'

interface Props {
  value: string
  onChange: (id: string) => void
  /** The language for the names ("Person 2" or "คนที่ 2"). */
  lang: Lang
  /** Leaves this person out, such as the first person of a pair. */
  exclude?: string
  /** Shows the birth date after each name. */
  showDate?: boolean
  /** Adds " (me)" after the person marked as "me" (drop-down only; the buttons always mark them). */
  markMe?: boolean
  /** A first option for nobody, with this label (drop-down only). */
  none?: string
  /** One last option after the people, such as "Add or edit people…" (drop-down only). */
  extra?: { value: string; label: string }
  /** A row of buttons instead of a drop-down, with "me" and locked people tagged. */
  chips?: boolean
}

export default function PersonSelect({ value, onChange, lang, exclude, showDate, markMe, none, extra, chips }: Props) {
  const s = usePeople()
  if (chips)
    return (
      <>
        {s.people.map((p, i) =>
          p.id === exclude ? null : (
            <button key={p.id} className={`person-chip${p.id === value ? ' active' : ''}`} onClick={() => onChange(p.id)}>
              {personLabel(p, i, lang)}
              {p.id === s.meId && <span className="me-tag">{tr({ en: 'me', th: 'ฉัน' }, lang)}</span>}
              {p.locked && <span className="lock-tag" title={tr({ en: 'Locked', th: 'ล็อกอยู่' }, lang)}>🔒</span>}
            </button>
          ),
        )}
      </>
    )
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {none !== undefined && <option value="">{none}</option>}
      {s.people.map((p, i) =>
        p.id === exclude ? null : showDate ? (
          <option key={p.id} value={p.id}>
            {personLabel(p, i, lang)} · {p.form.date}
          </option>
        ) : (
          <option key={p.id} value={p.id}>
            {personLabel(p, i, lang)}
            {markMe && p.id === s.meId ? tr({ en: ' (me)', th: ' (ฉัน)' }, lang) : ''}
          </option>
        ),
      )}
      {extra && <option value={extra.value}>{extra.label}</option>}
    </select>
  )
}
