import { useMemo } from 'react'
import { activePerson, personLabel, setActive, usePeople } from '../people/people'
import { chartFor } from '../people/personChart'
import { useZiHourRule } from '../shared/settings'
import SystemsPage from './SystemsPage'
import GroupPage from './GroupPage'
import { GROUPS, groupInfo, groupOfArt, useGroupChoice } from './groups'
import { GROUP_THEME, groupThemeStyle } from './themes'
import { usePageArt } from './pageTheme'
import '../chart/chart.css'
import '../people/people.css'

export default function ReadPage({ onEdit }: { onEdit: () => void }) {
  const s = usePeople()
  const person = activePerson(s)
  const [zi] = useZiHourRule()
  const [choice, choose, clearFocus] = useGroupChoice()
  const result = useMemo(() => chartFor(person.form, zi), [person.form, zi])
  const name = person.form.name.trim() || undefined
  const group = choice.group ? groupInfo(choice.group) : null
  usePageArt(choice.group ? GROUP_THEME[choice.group] : null)

  return (
    <div className="read-page">
      <div className="card read-bar">
        <label className="small">
          Person{' '}
          <select value={person.id} onChange={(e) => setActive(e.target.value)}>
            {s.people.map((p, i) => (
              <option key={p.id} value={p.id}>
                {personLabel(p, i)} · {p.form.date}
                {p.form.timeUnknown ? '' : ` ${p.form.time}`}
              </option>
            ))}
          </select>{' '}
          <button className="link" onClick={onEdit}>edit details</button>
        </label>
        <div className="system-pills">
          {GROUPS.map((g) => (
            <button key={g.id} className={`person-chip${choice.group === g.id ? ' active' : ''}`} style={groupThemeStyle(g.id)} onClick={() => choose(g.id)}>
              {g.name}
              {g.native !== g.name && <span className="small"> {g.native}</span>}
            </button>
          ))}
          <button className={`person-chip${choice.group === null ? ' active' : ''}`} onClick={() => choose(null)}>
            All systems
          </button>
        </div>
      </div>
      {result.error && <div className="card error">{result.error} <button className="link" onClick={onEdit}>Fix the birth details</button></div>}
      {group === null && <SystemsPage onPick={(id) => choose(groupOfArt(id), id)} onPickGroup={(g) => choose(g)} />}
      {group && result.chart && (
        <GroupPage key={group.id} group={group} chart={result.chart} name={name} personId={person.id} focus={choice.focus} onFocused={clearFocus} />
      )}
    </div>
  )
}
