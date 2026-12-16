import type { Place } from '../../chart/engine/places.ts'
import type { Place as TimesPlace } from '../../core/time/index.ts'
import PlaceSearch from '../../chart/PlaceSearch.tsx'
import { BANGKOK } from '../../core/time/index.ts'
import type { Lang } from '../../i18n/lang.ts'
import type { PersonView } from '../../people/usePerson.ts'
import { Note } from '../../systems/PlainTerm.tsx'
import type { SortBy, When } from './choices.ts'
import { PurposeOptions } from './PurposeOptions.tsx'
import type { TimesChoice } from './timesPlace.ts'
import { GOODDAYS_PAGE_WORDS as W } from './words.ts'
import { pick } from '../../i18n/lang.ts'

interface Props {
  purposeId: string
  setPurposeId: (v: string) => void
  from: string
  setFrom: (v: string) => void
  daysText: string
  setDaysText: (v: string) => void
  span: number
  when: When
  setWhen: (v: When) => void
  sortBy: SortBy
  setSortBy: (v: SortBy) => void
  placeChoice: TimesChoice
  setPlaceChoice: (v: TimesChoice) => void
  town: Place | null
  setTown: (p: Place | null) => void
  place: TimesPlace
  placeName: string
  daytime: boolean
  setDaytime: (v: boolean) => void
  useChart: boolean
  setUseChart: (v: boolean) => void
  who: PersonView | null
  lang: Lang
}

/** What to search for: the purpose, the dates, which days, the order, whose hours, and the person's chart. */
export default function SearchControls(p: Props) {
  const { purposeId, setPurposeId, from, setFrom, daysText, setDaysText, span, when, setWhen, sortBy, setSortBy, placeChoice, setPlaceChoice, town, setTown, place, placeName, daytime, setDaytime, useChart, setUseChart, who, lang } = p
  const w = pick(W, lang)
  return (
    <div className="controls">
      <label>
        {w.whatFor}
        <select value={purposeId} onChange={(e) => setPurposeId(e.target.value)}>
          <PurposeOptions />
        </select>
      </label>
      <label>
        {w.from} <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
      </label>
      <label>
        {w.daysToSearch} <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          size={5}
          value={daysText}
          onChange={(e) => setDaysText(e.target.value.replace(/\D/g, '').slice(0, 4))}
          onBlur={() => setDaysText(String(span))}
        />
      </label>
      <label>
        {w.whichDays}
        <select value={when} onChange={(e) => setWhen(e.target.value as typeof when)}>
          <option value="all">{w.anyDay}</option>
          <option value="weekdays">{w.weekdaysOnly}</option>
          <option value="weekends">{w.weekendsOnly}</option>
        </select>
      </label>
      <label>
        {w.sortBy}
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
          <option value="score">{w.bestScoreFirstThen}</option>
          <option value="date">{w.date}</option>
        </select>
      </label>
      <label>
        {w.timesFor}
        <select value={placeChoice} onChange={(e) => setPlaceChoice(e.target.value as typeof placeChoice)}>
          <option value="bangkok">{w.bangkok}</option>
          <option value="birth" disabled={!who?.birthPlace}>
            {w.birthPlace}
            {who?.birthPlace ? ` (${who.birthPlace.name})` : ''}
          </option>
          {town && <option value="town">{town.country ? `${town.name}, ${town.country}` : town.name}</option>}
          <option value="other">{w.anotherTown}</option>
        </select>
        {place !== BANGKOK && placeChoice !== 'other' && (
          <span className="small muted">
            {w.hoursAreLocalTime(placeName)}
            <Note>{place.timeZone}</Note>
          </span>
        )}
      </label>
      {placeChoice === 'other' && (
        <div className="gd-town">
          <PlaceSearch
            label={w.findATown}
            placeholder={w.typeATownName}
            onPick={(p) => {
              setTown(p)
              setPlaceChoice('town')
            }}
          />
          <span className="small muted">
            {w.pickATownFrom(placeName)}
          </span>
        </div>
      )}
      <label className="check">
        <input type="checkbox" checked={daytime} onChange={(e) => setDaytime(e.target.checked)} /> {w.wakingHoursOnly07}
      </label>
      <label className="check">
        <input type="checkbox" checked={useChart} disabled={!who} onChange={(e) => setUseChart(e.target.checked)} /> {w.useMyChart}
        {who ? w.born(who.name, who.birth) : ''}
      </label>
    </div>
  )
}
