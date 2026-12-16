// The person every page reads for, chosen once in the header. It sets the
// active person, which Readings, Today, Year ahead, Calendar, Good days,
// Compatibility and Export all follow.
import { setActive } from './people'
import PersonSelect from './PersonSelect'
import { useActivePerson } from './usePerson'
import { tr, getLang } from '../i18n/lang'

const EDIT = '__edit'

export default function PersonSwitch({ onEdit }: { onEdit: () => void }) {
  const { person } = useActivePerson()
  return (
    <label className="person-switch">
      <span>{tr({ en: 'Reading for', th: 'ดูดวงของ' })}</span>
      <PersonSelect
        value={person.id}
        onChange={(id) => {
          if (id === EDIT) onEdit()
          else setActive(id)
        }}
        lang={getLang()}
        markMe
        extra={{ value: EDIT, label: tr({ en: 'Add or edit people…', th: 'เพิ่มหรือแก้ไขรายชื่อ…' }) }}
      />
    </label>
  )
}
