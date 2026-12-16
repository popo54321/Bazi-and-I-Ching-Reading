// The person every page reads for, chosen once in the header. It sets the
// active person, which Readings, Today, Year ahead, Calendar, Good days,
// Compatibility and Export all follow.
import { setActive } from './people.ts'
import PersonSelect from './PersonSelect.tsx'
import { useActivePerson } from './usePerson.ts'
import { getLang, pick } from '../i18n/lang.ts'
import { PEOPLE_WORDS as W } from './words.ts'

const EDIT = '__edit'

export default function PersonSwitch({ onEdit }: { onEdit: () => void }) {
  const { person } = useActivePerson()
  return (
    <label className="person-switch">
      <span>{pick(W).readingFor}</span>
      <PersonSelect
        value={person.id}
        onChange={(id) => {
          if (id === EDIT) onEdit()
          else setActive(id)
        }}
        lang={getLang()}
        markMe
        extra={{ value: EDIT, label: pick(W).addOrEditPeople }}
      />
    </label>
  )
}
