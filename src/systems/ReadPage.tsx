import { useMemo, useState } from 'react'
import { activePerson, personLabel, usePeople } from '../people/people'
import { chartFor } from '../people/personChart'
import { useZiHourRule } from '../shared/settings'
import SystemsPage from './SystemsPage'
import FamilyPage from './FamilyPage'
import { FAMILIES, familyOf, groupOfArt, useGroupChoice } from './groups'
import { GROUP_THEME, groupThemeStyle } from './themes'
import { usePageArt } from './pageTheme'
import { tr, getLang } from '../i18n/lang'
import { personLuck } from '../lucky/forPerson'
import { LuckList } from '../lucky/LuckView'
import LifePeriodsView from '../lifeperiods/LifePeriodsView'
import '../chart/chart.css'
import '../people/people.css'

export default function ReadPage({ onEdit }: { onEdit: () => void }) {
  const s = usePeople()
  const person = activePerson(s)
  const [zi] = useZiHourRule()
  const [choice, choose, clearFocus] = useGroupChoice()
  const result = useMemo(() => chartFor(person.form, zi), [person.form, zi])
  const name = person.form.name.trim() || undefined
  const family = choice.group ? familyOf(choice.group) : null
  // Lucky colours and Life periods are views across every art, so they take the place of the family page.
  const [view, setView] = useState<'arts' | 'luck' | 'periods'>('arts')
  const luck = view === 'luck'
  const across = view !== 'arts'
  usePageArt(!across && family ? GROUP_THEME[family.groups[0]] : null)
  const lucky = useMemo(() => (luck && result.chart ? personLuck(result.chart) : []), [luck, result.chart])

  return (
    <div className="read-page">
      <div className="card read-bar">
        <p className="small read-who">
          <b>{personLabel(person, s.people.indexOf(person), getLang())}</b> · {person.form.date}
          {person.form.timeUnknown ? '' : ` ${person.form.time}`}{' '}
          <button className="link" onClick={onEdit}>
            {tr({ en: 'edit details', th: 'แก้ไขข้อมูล' })}
          </button>
        </p>
        <div className="system-pills">
          {FAMILIES.map((f) => (
            <button key={f.id} className={`person-chip${!across && family?.id === f.id ? ' active' : ''}`} style={groupThemeStyle(f.groups[0])} onClick={() => {
              setView('arts')
              choose(f.groups[0])
            }}>
              {tr(f.name)} <span className="small">{f.native}</span>
            </button>
          ))}
          <button className={`person-chip${!across && choice.group === null ? ' active' : ''}`} onClick={() => {
            setView('arts')
            choose(null)
          }}>
            {tr({ en: 'All systems', th: 'ทุกศาสตร์' })}
          </button>
          <button className={`person-chip${luck ? ' active' : ''}`} onClick={() => setView('luck')}>
            {tr({ en: 'Lucky colours and numbers', th: 'สีมงคลและเลขมงคล' })}
          </button>
          <button className={`person-chip${view === 'periods' ? ' active' : ''}`} onClick={() => setView('periods')}>
            {tr({ en: 'Life periods', th: 'ช่วงชีวิต' })}
          </button>
        </div>
      </div>
      {result.error && <div className="card error">{result.error} <button className="link" onClick={onEdit}>{tr({ en: 'Fix the birth details', th: 'แก้ข้อมูลวันเกิด' })}</button></div>}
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
      {view === 'periods' && result.chart && <LifePeriodsView chart={result.chart} />}
      {!across && family === null && <SystemsPage onPick={(id) => choose(groupOfArt(id), id)} onPickGroup={(g) => choose(g)} />}
      {!across && family && choice.group && result.chart && (
        <FamilyPage key={family.id} family={family} group={choice.group} chart={result.chart} name={name} personId={person.id} focus={choice.focus} onFocused={clearFocus} />
      )}
    </div>
  )
}
