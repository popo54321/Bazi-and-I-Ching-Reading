import { useMemo, useState } from 'react'
import { activePerson, personLabel, setActive, usePeople } from '../people/people'
import { chartFor } from '../people/personChart'
import { useZiHourRule } from '../shared/settings'
import SystemsPage from './SystemsPage'
import GroupPage from './GroupPage'
import { GROUPS, groupInfo, groupOfArt, useGroupChoice } from './groups'
import { GROUP_THEME, groupThemeStyle } from './themes'
import { usePageArt } from './pageTheme'
import { tr } from '../i18n/lang'
import { personLuck } from '../lucky/forPerson'
import { LuckList } from '../lucky/LuckView'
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
  const [luck, setLuck] = useState(false)
  usePageArt(!luck && choice.group ? GROUP_THEME[choice.group] : null)
  const lucky = useMemo(() => (luck && result.chart ? personLuck(result.chart) : []), [luck, result.chart])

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
            <button key={g.id} className={`person-chip${!luck && choice.group === g.id ? ' active' : ''}`} style={groupThemeStyle(g.id)} onClick={() => {
              setLuck(false)
              choose(g.id)
            }}>
              {g.name}
              {g.native !== g.name && <span className="small"> {g.native}</span>}
            </button>
          ))}
          <button className={`person-chip${!luck && choice.group === null ? ' active' : ''}`} onClick={() => {
            setLuck(false)
            choose(null)
          }}>
            All systems
          </button>
          <button className={`person-chip${luck ? ' active' : ''}`} onClick={() => setLuck(true)}>
            {tr({ en: 'Lucky colours and numbers', th: 'สีมงคลและเลขมงคล' })}
          </button>
        </div>
      </div>
      {result.error && <div className="card error">{result.error} <button className="link" onClick={onEdit}>Fix the birth details</button></div>}
      {luck && result.chart && (
        <div className="lucky-page">
          <p className="small muted">
            {tr({
              en: 'Lucky colours and numbers for this person, art by art. Each art uses its own tradition, so they can differ; arts with no such tradition (Zi Wei, Flying Stars and the fortune-telling arts) are left out.',
              th: 'สีมงคลและเลขมงคลของคนนี้ แยกตามศาสตร์ แต่ละศาสตร์ใช้ตำราของตัวเองจึงอาจไม่ตรงกัน ศาสตร์ที่ไม่มีเรื่องนี้ในตำรา (จื่อเวย ฮวงจุ้ยดาวเหิน และศาสตร์เสี่ยงทาย) ไม่ได้ใส่ไว้',
            })}
          </p>
          <LuckList list={lucky} />
        </div>
      )}
      {!luck && group === null && <SystemsPage onPick={(id) => choose(groupOfArt(id), id)} onPickGroup={(g) => choose(g)} />}
      {!luck && group && result.chart && (
        <GroupPage key={group.id} group={group} chart={result.chart} name={name} personId={person.id} focus={choice.focus} onFocused={clearFocus} />
      )}
    </div>
  )
}
