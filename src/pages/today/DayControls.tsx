import type { ArtId } from '../../arts/types'
import type { Purpose } from '../../calendar/purposes'
import { ART_ORDER, type ArtDay } from '../../calendar/gooddays/types'
import { tr } from '../../i18n/lang'
import type { PersonView } from '../../people/usePerson'
import { PurposeOptions } from '../gooddays/PurposeOptions'
import { artName, type Saved } from './dayParts'

/** What the day is read for, whose hours, waking hours only, and which arts to show. */
export default function DayControls({ purpose, saved, set, who, allArts, toggle }: { purpose: Purpose; saved: Saved; set: (patch: Partial<Saved>) => void; who: PersonView | null; allArts: ArtDay[]; toggle: (a: ArtId) => void }) {
  return (
    <>
      <div className="controls">
        <label>
          {tr({ en: 'What for', th: 'ทำอะไร' })}
          <select value={purpose.id} onChange={(e) => set({ purpose: e.target.value })}>
            <PurposeOptions />
          </select>
        </label>
        <label>
          {tr({ en: 'Times for', th: 'เวลาของ' })}
          <select value={saved.place} onChange={(e) => set({ place: e.target.value as Saved['place'] })}>
            <option value="bangkok">{tr({ en: 'Bangkok', th: 'กรุงเทพฯ' })}</option>
            <option value="birth" disabled={!who?.birthPlace}>
              {tr({ en: 'Birth place', th: 'ที่เกิด' })}
              {who?.birthPlace ? ` (${who.birthPlace.name})` : ''}
            </option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={saved.waking} onChange={(e) => set({ waking: e.target.checked })} />{' '}
          {tr({ en: 'Waking hours only (07:00–21:00)', th: 'เฉพาะช่วงตื่น (07:00–21:00)' })}
        </label>
      </div>

      <div className="today-filter" role="group" aria-label={tr({ en: 'Arts to show', th: 'ศาสตร์ที่จะแสดง' })}>
        <span className="small muted">{tr({ en: 'Show:', th: 'แสดง:' })}</span>
        {allArts.map((a) => (
          <button key={a.art} className={`person-chip${saved.hidden.includes(a.art) ? '' : ' active'}`} aria-pressed={!saved.hidden.includes(a.art)} onClick={() => toggle(a.art)}>
            {artName(a.art)}
          </button>
        ))}
        {saved.hidden.length > 0 ? (
          <button className="link-btn small" onClick={() => set({ hidden: [] })}>
            {tr({ en: 'Show all', th: 'แสดงทั้งหมด' })}
          </button>
        ) : (
          <button className="link-btn small" onClick={() => set({ hidden: [...ART_ORDER] })}>
            {tr({ en: 'Clear all', th: 'ไม่เลือกเลย' })}
          </button>
        )}
      </div>
    </>
  )
}
