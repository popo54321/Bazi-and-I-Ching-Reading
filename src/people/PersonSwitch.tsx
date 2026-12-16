// The person every page reads for, chosen once in the header. It sets the
// active person, which Readings, Today, Year ahead, Calendar, Good days,
// Compatibility and Export all follow.
import { activePerson, personLabel, setActive, usePeople } from './people'
import { tr, getLang } from '../i18n/lang'

const EDIT = '__edit'

export default function PersonSwitch({ onEdit }: { onEdit: () => void }) {
  const s = usePeople()
  const person = activePerson(s)
  return (
    <label className="person-switch">
      <span>{tr({ en: 'Reading for', th: 'ดูดวงของ' })}</span>
      <select
        value={person.id}
        onChange={(e) => {
          if (e.target.value === EDIT) onEdit()
          else setActive(e.target.value)
        }}
      >
        {s.people.map((p, i) => (
          <option key={p.id} value={p.id}>
            {personLabel(p, i, getLang())}
            {p.id === s.meId ? tr({ en: ' (me)', th: ' (ฉัน)' }) : ''}
          </option>
        ))}
        <option value={EDIT}>{tr({ en: 'Add or edit people…', th: 'เพิ่มหรือแก้ไขรายชื่อ…' })}</option>
      </select>
    </label>
  )
}
