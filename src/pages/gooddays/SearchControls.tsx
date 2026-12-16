import type { Place } from '../../chart/engine/places'
import type { Place as TimesPlace } from '../../core/time'
import PlaceSearch from '../../chart/PlaceSearch'
import { BANGKOK } from '../../core/time'
import { tFor } from '../../core/text'
import type { Lang } from '../../i18n/lang'
import type { PersonView } from '../../people/usePerson'
import { Note } from '../../systems/PlainTerm'
import type { SortBy, When } from './choices'
import { PurposeOptions } from './PurposeOptions'
import type { TimesChoice } from './timesPlace'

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
  const T = tFor(lang)
  return (
    <div className="controls">
      <label>
        {T('What for', 'ทำอะไร')}
        <select value={purposeId} onChange={(e) => setPurposeId(e.target.value)}>
          <PurposeOptions />
        </select>
      </label>
      <label>
        {T('From', 'ตั้งแต่')} <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
      </label>
      <label>
        {T('Days to search', 'ค้นกี่วัน')} <input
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
        {T('Which days', 'วันไหนบ้าง')}
        <select value={when} onChange={(e) => setWhen(e.target.value as typeof when)}>
          <option value="all">{T('Any day', 'ทุกวัน')}</option>
          <option value="weekdays">{T('Weekdays only', 'เฉพาะวันธรรมดา')}</option>
          <option value="weekends">{T('Weekends only', 'เฉพาะเสาร์อาทิตย์')}</option>
        </select>
      </label>
      <label>
        {T('Sort by', 'เรียงตาม')}
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
          <option value="score">{T('Best score first, then date', 'คะแนนดีสุดก่อน แล้วตามวันที่')}</option>
          <option value="date">{T('Date', 'วันที่')}</option>
        </select>
      </label>
      <label>
        {T('Times for', 'ใช้เวลาของ')}
        <select value={placeChoice} onChange={(e) => setPlaceChoice(e.target.value as typeof placeChoice)}>
          <option value="bangkok">{T('Bangkok', 'กรุงเทพฯ')}</option>
          <option value="birth" disabled={!who?.birthPlace}>
            {T('Birth place', 'ที่เกิด')}
            {who?.birthPlace ? ` (${who.birthPlace.name})` : ''}
          </option>
          {town && <option value="town">{town.country ? `${town.name}, ${town.country}` : town.name}</option>}
          <option value="other">{T('Another town…', 'เมืองอื่น…')}</option>
        </select>
        {place !== BANGKOK && placeChoice !== 'other' && (
          <span className="small muted">
            {T(`Hours are local time in ${placeName}.`, `เวลาทั้งหมดเป็นเวลาท้องถิ่นที่ ${placeName}`)}
            <Note>{place.timeZone}</Note>
          </span>
        )}
      </label>
      {placeChoice === 'other' && (
        <div className="gd-town">
          <PlaceSearch
            label={T('Find a town', 'ค้นหาเมือง')}
            placeholder={T('Type a town name', 'พิมพ์ชื่อเมือง')}
            onPick={(p) => {
              setTown(p)
              setPlaceChoice('town')
            }}
          />
          <span className="small muted">
            {T(`Pick a town from the list. Until then, times are for ${placeName}.`, `เลือกเมืองจากรายการ ระหว่างนี้ใช้เวลาของ ${placeName} ไปก่อน`)}
          </span>
        </div>
      )}
      <label className="check">
        <input type="checkbox" checked={daytime} onChange={(e) => setDaytime(e.target.checked)} /> {T('Waking hours only (07:00–21:00): hide night-time slots', 'เฉพาะช่วงตื่น (07:00–21:00) ซ่อนช่วงกลางคืน')}
      </label>
      <label className="check">
        <input type="checkbox" checked={useChart} disabled={!who} onChange={(e) => setUseChart(e.target.checked)} /> {T('Use my chart', 'ใช้ดวงของฉัน')}
        {who ? T(` (${who.name}, born ${who.birth})`, ` (${who.name} เกิด ${who.birth})`) : ''}
      </label>
    </div>
  )
}
