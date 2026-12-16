import { useMemo, useRef, useState } from 'react'
import ChartForm from '../chart/ChartForm.tsx'
import type { FormState } from '../chart/formState.ts'
import { useZiHourRule } from '../shared/settings.ts'
import { BRANCH_INFO, STEM_INFO } from '../core/ganzhi/index.ts'
import { addPerson, downloadPeople, importPeople, personLabel, removePerson, setActive, setLocked, setMe, updatePerson } from './people.ts'
import { timeNotes } from './personChart.ts'
import { usePersonChart } from './usePerson.ts'
import PersonSelect from './PersonSelect.tsx'
import { useLang, pick } from '../i18n/lang.ts'
import { ANIMAL_TH, ELEMENT_TH } from './thaiNames.ts'
import '../chart/chart.css'
import './people.css'
import { PROFILE_WORDS as W } from './profileWords.ts'
import { TraditionPicker } from '../shared/agree/AgreeBlock.tsx'

const PILLAR_TH: Record<string, string> = { year: 'ปี', month: 'เดือน', day: 'วัน', hour: 'ยาม' }
const ELEMENT_EN: Record<string, string> = { Wood: 'wood', Fire: 'fire', Earth: 'earth', Metal: 'metal', Water: 'water' }

export default function ProfilePage({ onRead }: { onRead: () => void }) {
  const result = usePersonChart()
  const { people: s, person } = result
  const [lang] = useLang()
  const w = pick(W, lang)
  const [zi, setZi] = useZiHourRule()
  const form = useMemo(() => ({ ...person.form, ziHourRule: zi }), [person.form, zi])
  const locked = !!person.locked
  const onChange = (f: FormState) => {
    if (locked) return
    if (f.ziHourRule !== zi) setZi(f.ziHourRule)
    updatePerson(person.id, f)
  }
  const notes = useMemo(() => timeNotes(person.form, zi, lang), [person.form, zi, lang])
  const label = personLabel(person, undefined, lang)
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')

  const onFile = async (file: File | undefined, mode: 'merge' | 'replace') => {
    if (!file) return
    try {
      const n = importPeople(await file.text(), mode)
      setMsg(w.loadedFrom(n, n === 1 ? 'person' : 'people', file.name))
    } catch (e) {
      setMsg((e as Error).message)
    }
  }

  const c = result.chart
  return (
    <div className="profile-page">
      <section className="card people-bar">
        <div className="people-list">
          <PersonSelect value={person.id} onChange={setActive} lang={lang} chips />
          <button className="person-chip add" onClick={() => addPerson()}>
            {w.addPerson}
          </button>
        </div>
        <div className="people-actions small">
          <button className="btn secondary" onClick={downloadPeople}>{w.downloadAll}</button>
          <button className="btn secondary" onClick={() => fileRef.current?.click()}>{w.loadFromFile}</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { onFile(e.target.files?.[0], 'merge'); e.target.value = '' }} />
          <button className={`btn secondary lock-btn${locked ? ' on' : ''}`} aria-pressed={locked} onClick={() => setLocked(person.id, !locked)}>
            {locked ? w.unlock(label) : w.lock(label)}
          </button>
          {s.people.length > 1 && !locked && (
            <button className="btn secondary" onClick={() => confirm(w.removeFromThisBrowser(label)) && removePerson(person.id)}>
              {w.remove(label)}
            </button>
          )}
        </div>
        <p className="muted small">
          {w.storageNote}
        </p>
        {msg && <p className="small time-note">{msg}</p>}
      </section>

      {locked && (
        <p className="card small lock-note">
          {w.lockedNote(label)}
        </p>
      )}
      <ChartForm value={form} onChange={onChange} timeNotes={notes} locked={locked} />

      <section className="card">
        <TraditionPicker lang={lang} />
      </section>

      {result.error && <div className="card error">{result.error}</div>}
      {c && (
        <section className="card profile-summary">
          <p className="small">
            {w.yourChineseBirthChart}
          </p>
          <div className="pillars-mini">
            {c.pillars.map((p) => (
              <div key={p.key} className="mini-pillar">
                <span className="muted small">{lang === 'th' ? PILLAR_TH[p.key] : p.key}</span>
                <span className={`cjk el-${STEM_INFO[p.stem].element.toLowerCase()}`}>{p.stem}</span>
                <span className={`cjk el-${BRANCH_INFO[p.branch].element.toLowerCase()}`}>{p.branch}</span>
                <span className="small mini-plain">
                  {lang === 'th'
                    ? `${ELEMENT_TH[STEM_INFO[p.stem].element]} · ${ANIMAL_TH[p.branch]}`
                    : `${ELEMENT_EN[STEM_INFO[p.stem].element]} · ${BRANCH_INFO[p.branch].animal.toLowerCase()}`}
                </span>
              </div>
            ))}
          </div>
          <div className="profile-actions">
            {s.meId === person.id ? (
              <span className="small">{w.thisIsYouMarked}</span>
            ) : (
              <button className="btn secondary" onClick={() => setMe(person.id)}>{w.thisPersonIsMe}</button>
            )}
            <button className="btn" onClick={onRead}>{w.read(label)}</button>
          </div>
        </section>
      )}
    </div>
  )
}
