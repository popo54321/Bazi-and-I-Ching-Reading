import { useMemo, useState } from 'react'
import { personLabel } from '../../people/people.ts'
import { usePersonChart } from '../../people/usePerson.ts'
import SystemsPage from './SystemsPage.tsx'
import FamilyPage from './FamilyPage.tsx'
import { FAMILIES, familyOf, groupOfArt, useGroupChoice } from '../../systems/groups.ts'
import { GROUP_THEME, groupThemeStyle } from '../../systems/themes.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { tr, getLang, pick, useLang } from '../../i18n/lang.ts'
import { ElementGuideCard } from '../../planner/ElementGuide.tsx'
import { personLuck } from '../../lucky/forPerson.ts'
import { LuckList } from '../../lucky/LuckView.tsx'
import LifePeriodsView from '../../lifeperiods/LifePeriodsView.tsx'
import '../../chart/chart.css'
import '../../people/people.css'
import { READINGS_PAGE_WORDS as W } from './words.ts'

export default function ReadPage({ onEdit }: { onEdit: () => void }) {
  const result = usePersonChart()
  const { person, index } = result
  const [choice, choose, clearFocus] = useGroupChoice()
  const [lang] = useLang()
  const name = person.form.name.trim() || undefined
  const family = choice.group ? familyOf(choice.group) : null
  // Lucky colours and Life periods are views across every art, so they take the place of the family page.
  const [view, setView] = useState<'arts' | 'luck' | 'elements' | 'periods'>('arts')
  const luck = view === 'luck'
  const across = view !== 'arts'
  usePageArt(!across && family ? GROUP_THEME[family.groups[0]] : null)
  const lucky = useMemo(() => (luck && result.chart ? personLuck(result.chart) : []), [luck, result.chart])

  return (
    <div className="read-page">
      <div className="card read-bar">
        <p className="small read-who">
          <b>{personLabel(person, index, getLang())}</b> · {person.form.date}
          {person.form.timeUnknown ? '' : ` ${person.form.time}`}{' '}
          <button className="link" onClick={onEdit}>
            {pick(W).editDetails}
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
            {pick(W).allSystems}
          </button>
          <button className={`person-chip${luck ? ' active' : ''}`} onClick={() => setView('luck')}>
            {pick(W).luckyTitle}
          </button>
          <button className={`person-chip${view === 'elements' ? ' active' : ''}`} onClick={() => setView('elements')}>
            {pick(W).elementsTitle}
          </button>
          <button className={`person-chip${view === 'periods' ? ' active' : ''}`} onClick={() => setView('periods')}>
            {pick(W).lifePeriods}
          </button>
        </div>
      </div>
      {result.error && <div className="card error">{result.error} <button className="link" onClick={onEdit}>{pick(W).fixTheBirthDetails}</button></div>}
      {luck && result.chart && (
        <div className="lucky-page">
          <p className="small muted">
            {pick(W).luckyNote}
          </p>
          <LuckList list={lucky} />
        </div>
      )}
      {view === 'elements' && result.view && <ElementGuideCard person={result.view.views} lang={lang} />}
      {view === 'periods' && result.chart && <LifePeriodsView chart={result.chart} />}
      {!across && family === null && <SystemsPage onPick={(id) => choose(groupOfArt(id), id)} onPickGroup={(g) => choose(g)} />}
      {!across && family && choice.group && result.chart && (
        <FamilyPage key={family.id} family={family} group={choice.group} chart={result.chart} name={name} personId={person.id} focus={choice.focus} onFocused={clearFocus} />
      )}
    </div>
  )
}
