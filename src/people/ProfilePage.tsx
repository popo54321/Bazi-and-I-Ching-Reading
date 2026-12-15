import { useMemo, useRef, useState } from 'react'
import ChartForm from '../chart/ChartForm'
import type { FormState } from '../chart/formState'
import { useZiHourRule } from '../shared/settings'
import { BRANCH_INFO, STEM_INFO } from '../shared/ganzhi'
import { activePerson, addPerson, downloadPeople, importPeople, personLabel, removePerson, setActive, setLocked, setMe, updatePerson, usePeople } from './people'
import { chartFor, timeNotes } from './personChart'
import '../chart/chart.css'
import './people.css'

export default function ProfilePage({ onRead }: { onRead: () => void }) {
  const s = usePeople()
  const person = activePerson(s)
  const [zi, setZi] = useZiHourRule()
  const form = useMemo(() => ({ ...person.form, ziHourRule: zi }), [person.form, zi])
  const locked = !!person.locked
  const onChange = (f: FormState) => {
    if (locked) return
    if (f.ziHourRule !== zi) setZi(f.ziHourRule)
    updatePerson(person.id, f)
  }
  const result = useMemo(() => chartFor(person.form, zi), [person.form, zi])
  const notes = useMemo(() => timeNotes(person.form, zi), [person.form, zi])
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')

  const onFile = async (file: File | undefined, mode: 'merge' | 'replace') => {
    if (!file) return
    try {
      const n = importPeople(await file.text(), mode)
      setMsg(`Loaded ${n} ${n === 1 ? 'person' : 'people'} from ${file.name}.`)
    } catch (e) {
      setMsg((e as Error).message)
    }
  }

  const c = result.chart
  return (
    <div className="profile-page">
      <section className="card people-bar">
        <div className="people-list">
          {s.people.map((p, i) => (
            <button key={p.id} className={`person-chip${p.id === person.id ? ' active' : ''}`} onClick={() => setActive(p.id)}>
              {personLabel(p, i)}
              {p.id === s.meId && <span className="me-tag">me</span>}
              {p.locked && <span className="lock-tag" title="Locked">🔒</span>}
            </button>
          ))}
          <button className="person-chip add" onClick={() => addPerson()}>
            + Add person
          </button>
        </div>
        <div className="people-actions small">
          <button className="btn secondary" onClick={downloadPeople}>Download all</button>
          <button className="btn secondary" onClick={() => fileRef.current?.click()}>Load from file</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { onFile(e.target.files?.[0], 'merge'); e.target.value = '' }} />
          <button className={`btn secondary lock-btn${locked ? ' on' : ''}`} aria-pressed={locked} onClick={() => setLocked(person.id, !locked)}>
            {locked ? `🔓 Unlock ${personLabel(person)}` : `🔒 Lock ${personLabel(person)}`}
          </button>
          {s.people.length > 1 && !locked && (
            <button className="btn secondary" onClick={() => confirm(`Remove ${personLabel(person)} from this browser?`) && removePerson(person.id)}>
              Remove {personLabel(person)}
            </button>
          )}
        </div>
        <p className="muted small">
          Everything stays in this browser; nothing is sent anywhere. Download a file to keep a backup or to move your people to another device.
        </p>
        {msg && <p className="small time-note">{msg}</p>}
      </section>

      {locked && (
        <p className="card small lock-note">
          {personLabel(person)} is locked, so these birth details cannot be changed or removed by accident. Tap Unlock above to edit them.
        </p>
      )}
      <ChartForm value={form} onChange={onChange} timeNotes={notes} locked={locked} />

      {result.error && <div className="card error">{result.error}</div>}
      {c && (
        <section className="card profile-summary">
          <div className="pillars-mini">
            {c.pillars.map((p) => (
              <div key={p.key} className="mini-pillar">
                <span className="muted small">{p.key}</span>
                <span className={`cjk el-${STEM_INFO[p.stem].element.toLowerCase()}`}>{p.stem}</span>
                <span className={`cjk el-${BRANCH_INFO[p.branch].element.toLowerCase()}`}>{p.branch}</span>
              </div>
            ))}
          </div>
          <div className="profile-actions">
            {s.meId === person.id ? (
              <span className="small">This is you. The Today, Year ahead, Calendar and Good days tabs read for this person.</span>
            ) : (
              <button className="btn secondary" onClick={() => setMe(person.id)}>This person is me</button>
            )}
            <button className="btn" onClick={onRead}>Read {personLabel(person)} →</button>
          </div>
        </section>
      )}
    </div>
  )
}
