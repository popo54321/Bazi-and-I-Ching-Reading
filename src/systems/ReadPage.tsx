import { useMemo } from 'react'
import { activePerson, personLabel, setActive, usePeople } from '../people/people'
import { chartFor } from '../people/personChart'
import { useZiHourRule } from '../shared/settings'
import SystemsPage from './SystemsPage'
import BaziView from './bazi/BaziView'
import WesternView from './western/WesternView'
import ThaiView from './thai/ThaiView'
import NineStarView from './ninestar/NineStarView'
import SajuView from './saju/SajuView'
import NumerologyView from './numerology/NumerologyView'
import FlyingStarsView from './flyingstars/FlyingStarsView'
import ZiweiView from './ziwei/ZiweiView'
import VedicView from './vedic/VedicView'
import { SYSTEMS, useSystem } from './systems'
import '../chart/chart.css'
import '../people/people.css'

export default function ReadPage({ onEdit }: { onEdit: () => void }) {
  const s = usePeople()
  const person = activePerson(s)
  const [zi] = useZiHourRule()
  const [system, setSystem] = useSystem()
  const result = useMemo(() => chartFor(person.form, zi), [person.form, zi])
  const name = person.form.name.trim() || undefined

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
          {SYSTEMS.filter((x) => x.ready).map((x) => (
            <button key={x.id} className={`person-chip${system === x.id ? ' active' : ''}`} onClick={() => setSystem(x.id)}>
              {x.name} <span className="small">{x.native.split(' · ')[0]}</span>
            </button>
          ))}
          <button className={`person-chip${system === null ? ' active' : ''}`} onClick={() => setSystem(null)}>
            All systems
          </button>
        </div>
      </div>
      {result.error && <div className="card error">{result.error} <button className="link" onClick={onEdit}>Fix the birth details</button></div>}
      {system === null && <SystemsPage onPick={setSystem} />}
      {system === 'bazi' && result.chart && <BaziView chart={result.chart} name={name} />}
      {system === 'western' && result.chart && <WesternView chart={result.chart} name={name} />}
      {system === 'thai' && result.chart && <ThaiView chart={result.chart} name={name} />}
      {system === 'ninestar' && result.chart && <NineStarView chart={result.chart} name={name} />}
      {system === 'saju' && result.chart && <SajuView chart={result.chart} name={name} />}
      {system === 'numerology' && result.chart && <NumerologyView chart={result.chart} name={name} personId={person.id} />}
      {system === 'flyingstars' && result.chart && <FlyingStarsView chart={result.chart} name={name} />}
      {system === 'ziwei' && result.chart && <ZiweiView chart={result.chart} name={name} />}
      {system === 'vedic' && result.chart && <VedicView chart={result.chart} name={name} />}
    </div>
  )
}
