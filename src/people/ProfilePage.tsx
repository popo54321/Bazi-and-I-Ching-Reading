import { useMemo, useRef, useState } from 'react'
import ChartForm from '../chart/ChartForm'
import type { FormState } from '../chart/formState'
import { useZiHourRule } from '../shared/settings'
import { BRANCH_INFO, STEM_INFO } from '../core/ganzhi'
import { activePerson, addPerson, downloadPeople, importPeople, personLabel, removePerson, setActive, setLocked, setMe, updatePerson, usePeople } from './people'
import { chartFor, timeNotes } from './personChart'
import { useLang } from '../i18n/lang'
import { tFor } from '../core/text'
import { ANIMAL_TH, ELEMENT_TH } from '../fortune/terms.th'
import '../chart/chart.css'
import './people.css'

const PILLAR_TH: Record<string, string> = { year: 'ปี', month: 'เดือน', day: 'วัน', hour: 'ยาม' }
const ELEMENT_EN: Record<string, string> = { Wood: 'wood', Fire: 'fire', Earth: 'earth', Metal: 'metal', Water: 'water' }

export default function ProfilePage({ onRead }: { onRead: () => void }) {
  const s = usePeople()
  const [lang] = useLang()
  const t = tFor(lang)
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
  const notes = useMemo(() => timeNotes(person.form, zi, lang), [person.form, zi, lang])
  const label = personLabel(person, undefined, lang)
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')

  const onFile = async (file: File | undefined, mode: 'merge' | 'replace') => {
    if (!file) return
    try {
      const n = importPeople(await file.text(), mode)
      setMsg(t(`Loaded ${n} ${n === 1 ? 'person' : 'people'} from ${file.name}.`, `โหลด ${n} คนจาก ${file.name} แล้ว`))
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
              {personLabel(p, i, lang)}
              {p.id === s.meId && <span className="me-tag">{t('me', 'ฉัน')}</span>}
              {p.locked && <span className="lock-tag" title={t('Locked', 'ล็อกอยู่')}>🔒</span>}
            </button>
          ))}
          <button className="person-chip add" onClick={() => addPerson()}>
            {t('+ Add person', '+ เพิ่มคน')}
          </button>
        </div>
        <div className="people-actions small">
          <button className="btn secondary" onClick={downloadPeople}>{t('Download all', 'ดาวน์โหลดทั้งหมด')}</button>
          <button className="btn secondary" onClick={() => fileRef.current?.click()}>{t('Load from file', 'โหลดจากไฟล์')}</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { onFile(e.target.files?.[0], 'merge'); e.target.value = '' }} />
          <button className={`btn secondary lock-btn${locked ? ' on' : ''}`} aria-pressed={locked} onClick={() => setLocked(person.id, !locked)}>
            {locked ? t(`🔓 Unlock ${label}`, `🔓 ปลดล็อก ${label}`) : t(`🔒 Lock ${label}`, `🔒 ล็อก ${label}`)}
          </button>
          {s.people.length > 1 && !locked && (
            <button className="btn secondary" onClick={() => confirm(t(`Remove ${label} from this browser?`, `ลบ ${label} ออกจากเบราว์เซอร์นี้ไหม`)) && removePerson(person.id)}>
              {t(`Remove ${label}`, `ลบ ${label}`)}
            </button>
          )}
        </div>
        <p className="muted small">
          {t('Everything stays in this browser; nothing is sent anywhere. Download a file to keep a backup or to move your people to another device.', 'ข้อมูลทั้งหมดอยู่ในเบราว์เซอร์นี้ ไม่ได้ส่งไปที่ไหน ดาวน์โหลดเป็นไฟล์เก็บไว้สำรอง หรือใช้ย้ายรายชื่อไปเครื่องอื่นได้')}
        </p>
        {msg && <p className="small time-note">{msg}</p>}
      </section>

      {locked && (
        <p className="card small lock-note">
          {t(
            `${label} is locked, so these birth details cannot be changed or removed by accident. Tap Unlock above to edit them.`,
            `${label} ล็อกอยู่ ข้อมูลเกิดจึงไม่ถูกแก้หรือลบโดยไม่ตั้งใจ กดปลดล็อกด้านบนถ้าต้องการแก้`,
          )}
        </p>
      )}
      <ChartForm value={form} onChange={onChange} timeNotes={notes} locked={locked} />

      {result.error && <div className="card error">{result.error}</div>}
      {c && (
        <section className="card profile-summary">
          <p className="small">
            {t(
              'Your Chinese birth chart in short: one column each for the year, month, day and hour you were born, with its element and animal underneath. Open the reading to see what they mean for you.',
              'ดวงจีนของคุณแบบย่อ มีเสาละหนึ่งเสาสำหรับปี เดือน วัน และยามที่เกิด ใต้แต่ละเสาบอกธาตุกับนักษัตร กดอ่านดวงเพื่อดูว่าหมายถึงอะไรสำหรับคุณ',
            )}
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
              <span className="small">{t('This is you, marked “me” in the list at the top of the page.', 'คนนี้คือคุณ มีป้าย “ฉัน” ในรายชื่อด้านบนของหน้า')}</span>
            ) : (
              <button className="btn secondary" onClick={() => setMe(person.id)}>{t('This person is me', 'คนนี้คือฉัน')}</button>
            )}
            <button className="btn" onClick={onRead}>{t(`Read ${label} →`, `อ่านดวงของ ${label} →`)}</button>
          </div>
        </section>
      )}
    </div>
  )
}
