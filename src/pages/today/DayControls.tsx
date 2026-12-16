import type { ArtId } from '../../arts/types.ts'
import type { Purpose } from '../../calendar/purposes.ts'
import { ART_ORDER, type ArtDay } from '../../calendar/gooddays/types.ts'
import { pick } from '../../i18n/lang.ts'
import type { PersonView } from '../../people/usePerson.ts'
import { PurposeOptions } from '../gooddays/PurposeOptions.tsx'
import { artName, type Saved } from './dayParts.ts'
import { TODAY_PAGE_WORDS as W } from './words.ts'

/** What the day is read for, whose hours, waking hours only, and which arts to show. */
export default function DayControls({ purpose, saved, set, who, allArts, toggle }: { purpose: Purpose; saved: Saved; set: (patch: Partial<Saved>) => void; who: PersonView | null; allArts: ArtDay[]; toggle: (a: ArtId) => void }) {
  return (
    <>
      <div className="controls">
        <label>
          {pick(W).whatFor}
          <select value={purpose.id} onChange={(e) => set({ purpose: e.target.value })}>
            <PurposeOptions />
          </select>
        </label>
        <label>
          {pick(W).timesFor}
          <select value={saved.place} onChange={(e) => set({ place: e.target.value as Saved['place'] })}>
            <option value="bangkok">{pick(W).bangkok}</option>
            <option value="birth" disabled={!who?.birthPlace}>
              {pick(W).birthPlace}
              {who?.birthPlace ? ` (${who.birthPlace.name})` : ''}
            </option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={saved.waking} onChange={(e) => set({ waking: e.target.checked })} />{' '}
          {pick(W).wakingHoursOnly07}
        </label>
      </div>

      <div className="today-filter" role="group" aria-label={pick(W).artsToShow}>
        <span className="small muted">{pick(W).show}</span>
        {allArts.map((a) => (
          <button key={a.art} className={`person-chip${saved.hidden.includes(a.art) ? '' : ' active'}`} aria-pressed={!saved.hidden.includes(a.art)} onClick={() => toggle(a.art)}>
            {artName(a.art)}
          </button>
        ))}
        {saved.hidden.length > 0 ? (
          <button className="link-btn small" onClick={() => set({ hidden: [] })}>
            {pick(W).showAll}
          </button>
        ) : (
          <button className="link-btn small" onClick={() => set({ hidden: [...ART_ORDER] })}>
            {pick(W).clearAll}
          </button>
        )}
      </div>
    </>
  )
}
