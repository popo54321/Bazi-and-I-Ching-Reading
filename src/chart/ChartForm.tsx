import type { ReactNode } from 'react'
import type { Gender, ZiHourRule } from './engine/chart.ts'
import { BUILT_IN_PLACES } from './engine/places.ts'
import PlaceSearch from './PlaceSearch.tsx'
import type { FormState } from './formState.ts'
import { artTimeOf, type ArtTime } from './engine/artTime.ts'
import { useT, useWords } from '../core/text/index.ts'
import { FORM_WORDS as W } from './formWords.ts'

/** One line on what a choice does to this birth: plain words, and the art's own terms for the small grey note. */
export interface TimeNote {
  text: string
  term?: string
}

export interface TimeNotes {
  solar?: TimeNote
  zi?: TimeNote
  saju?: TimeNote
  ziwei?: TimeNote
  thai?: TimeNote
}

interface Props {
  value: FormState
  onChange: (f: FormState) => void
  /** What the time choices do to this particular birth. */
  timeNotes?: TimeNotes
  /** Show the details read-only (a locked person). */
  locked?: boolean
}

/** The art's own term after the plain words, in small grey type (Po's rule, ROADMAP 8e). */
function Term({ children }: { children: ReactNode }) {
  return <span className="small muted form-term">{children}</span>
}

function NoteLine({ note }: { note?: TimeNote }) {
  if (!note) return null
  return (
    <div className="time-note small">
      {note.text}
      {note.term && <Term>{note.term}</Term>}
    </div>
  )
}

export default function ChartForm({ value: f, onChange, timeNotes, locked = false }: Props) {
  const t = useT()
  const w = useWords(W)
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => onChange({ ...f, [k]: v })

  const manual = f.place === null
  const lon = f.place?.longitude ?? 0
  const lonText = f.place ? t(`${Math.abs(lon).toFixed(2)}° ${lon < 0 ? 'west' : 'east'}`, `${Math.abs(lon).toFixed(2)}° ${lon < 0 ? 'ตะวันตก' : 'ตะวันออก'}`) : ''

  return (
    <form className={`card chart-form${locked ? ' locked' : ''}`} onSubmit={(e) => e.preventDefault()}>
      <fieldset className="lock-fieldset" disabled={locked}>
      <div className="row">
        <label>
          {w.name} <span className="muted small">{w.optional}</span>
          <input value={f.name} onChange={(e) => set('name', e.target.value)} placeholder={w.eGPo} />
        </label>
        <label>
          {w.birthDate}
          <input type="date" value={f.date} min="1800-01-01" max="2200-12-31" onChange={(e) => set('date', e.target.value)} required />
        </label>
        <label>
          {w.birthTime} <span className="muted small">{w.asOnTheClock}</span>
          <input type="time" value={f.time} disabled={f.timeUnknown} onChange={(e) => set('time', e.target.value)} />
          <span className="check small">
            <input type="checkbox" checked={f.timeUnknown} onChange={(e) => set('timeUnknown', e.target.checked)} /> {w.timeUnknown}
          </span>
        </label>
        <fieldset className="gender">
          <legend>{w.gender}</legend>
          {(['male', 'female'] as Gender[]).map((g) => (
            <span key={g} className="check">
              <input type="radio" name="gender" checked={f.gender === g} onChange={() => set('gender', g)} />{' '}
              {g === 'male' ? w.male : w.female}
            </span>
          ))}
          <details className="explain small">
            <summary>{w.whyDoWeAsk}</summary>
            <p>
              {w.aFewArtsCount}
              <Term>{w.tenYearLuckZi}</Term>
            </p>
          </details>
        </fieldset>
      </div>

      <div className="row">
        <div className="place">
          <PlaceSearch
            label={w.birthPlace}
            placeholder={f.place ? `${f.place.name}, ${f.place.country}` : w.typeATownOr}
            onPick={(p) => onChange({ ...f, place: p })}
          />
          <div className="small muted">
            {w.typeTwoOrMore}
          </div>
          <div className="small muted">
            {f.place ? (
              <>
                {w.using} <b>{f.place.name}</b> · {w.timeZone} {f.place.timeZone} · {lonText} ·{' '}
                <button type="button" className="link" onClick={() => set('place', null)}>
                  {w.enterTheTimeZone}
                </button>
              </>
            ) : (
              <button type="button" className="link" onClick={() => set('place', BUILT_IN_PLACES[0])}>
                {w.backToCitySearch}
              </button>
            )}
          </div>
          {manual && (
            <div className="row">
              <label>
                {w.timeZone2}
                <Term>{w.writtenRegionCityE}</Term>
                <input value={f.manualZone} onChange={(e) => set('manualZone', e.target.value)} placeholder="Asia/Bangkok" />
              </label>
              <label>
                {w.howFarEastOr}
                <Term>{w.longitudeDegreesEastWith}</Term>
                <input value={f.manualLongitude} onChange={(e) => set('manualLongitude', e.target.value)} placeholder="100.5" />
              </label>
              <label>
                {w.howFarNorthOr}
                <Term>{w.latitudeDegreesNorthWith}</Term>
                <input value={f.manualLatitude ?? ''} onChange={(e) => set('manualLatitude', e.target.value)} placeholder="13.75" />
              </label>
            </div>
          )}
          <div className="small muted">
            {w.summerTimeDaylightSaving}
          </div>
        </div>
        <fieldset className="time-options">
          <legend>{w.howToCountThe}</legend>
          <p className="small form-intro">
            {w.theseOnlyChangeA}
          </p>
          <div className="option-block">
            <span className="check">
              <input type="checkbox" checked={f.useTrueSolarTime} onChange={(e) => set('useTrueSolarTime', e.target.checked)} />{' '}
              <b>{w.countByTheSun}</b>
            </span>
            <span className="small">
              {w.movesTheBirthTime}
              <Term>{w.trueSolarTime}</Term>
            </span>
            <details className="explain small">
              <summary>{w.whatIsThisAnd}</summary>
              <p>
                {w.clocksFollowATime}
              </p>
              <p>
                {w.chineseAstrologyWasBuilt}
              </p>
              <p>
                {w.itOnlyMattersWhen}
              </p>
            </details>
            <NoteLine note={timeNotes?.solar} />
          </div>
          <div className="option-block">
            <label className="small">
              <span>
                <b>{w.birthsBetween2300}</b> {w.countAs}
              </span>
              <select value={f.ziHourRule} onChange={(e) => set('ziHourRule', e.target.value as ZiHourRule)}>
                <option value="next-day">{w.theNextDayThe}</option>
                <option value="same-day">{w.theSameDayA}</option>
              </select>
            </label>
            <span className="small">
              {w.decidesWhichDayA}
              <Term>{w.ratHourRuleEarly}</Term>
            </span>
            <details className="explain small">
              <summary>{w.whyIsThereA}</summary>
              <p>
                {w.theChineseDayStarts}
              </p>
            </details>
            <NoteLine note={timeNotes?.zi} />
          </div>
          <ArtTimeChoices value={artTimeOf(f)} bazi={{ solar: f.useTrueSolarTime, zi: f.ziHourRule }} onChange={(k, v) => set('artTime', { ...f.artTime, [k]: v })} notes={timeNotes} />
        </fieldset>
      </div>
      </fieldset>
    </form>
  )
}

/** Korean Saju, Zi Wei and Thai each have their own way of counting the birth time. */
function ArtTimeChoices({
  value: at,
  bazi,
  onChange,
  notes,
}: {
  value: ArtTime
  bazi: { solar: boolean; zi: ZiHourRule }
  onChange: <K extends keyof ArtTime>(k: K, v: ArtTime[K]) => void
  notes?: TimeNotes
}) {
  const w = useWords(W)
  const solarWord = (on: boolean) => (on ? w.theSun : w.theClock)
  const ziWord = (z: ZiHourRule) => (z === 'next-day' ? w.theNextDay : w.theSameDay)
  // What each art's own books usually do, so the list says which choice is the art's usual one.
  const usual: Record<'saju' | 'ziwei', { solar: 'on' | 'off'; zi: ZiHourRule; solarWhy: string; ziWhy: string }> = {
    saju: {
      solar: 'on',
      zi: 'same-day',
      solarWhy: w.usualInKorea,
      ziWhy: w.usualInKoreaThe,
    },
    ziwei: {
      solar: 'off',
      zi: 'next-day',
      solarWhy: w.usualForZiWei,
      ziWhy: w.usualForZiWei2,
    },
  }
  const sameAs = (art: 'saju' | 'ziwei', label: string, term: string, short: string, explain: string) => {
    const u = usual[art]
    const solarNow = at[`${art}Solar`] === 'bazi' ? bazi.solar : at[`${art}Solar`] === 'on'
    const ziNow = at[`${art}Zi`] === 'bazi' ? bazi.zi : (at[`${art}Zi`] as ZiHourRule)
    const mark = (isUsual: boolean, why: string) => (isUsual ? ` (${why})` : '')
    return (
      <div className="option-block">
        <b>
          {label}
          <Term>{term}</Term>
        </b>
        <div className="art-time-row small">
          <label>
            {w.countTheBirthTime}
            <select value={at[`${art}Solar`]} onChange={(e) => onChange(`${art}Solar`, e.target.value as ArtTime['sajuSolar'])}>
              <option value="on">
                {w.theSunAtThe}
                {mark(u.solar === 'on', u.solarWhy)}
              </option>
              <option value="off">
                {w.theClock}
                {mark(u.solar === 'off', u.solarWhy)}
              </option>
              <option value="bazi">{w.theSameAsThe(solarWord(bazi.solar))}</option>
            </select>
          </label>
          <label>
            {w.aBirthFrom23}
            <select value={at[`${art}Zi`]} onChange={(e) => onChange(`${art}Zi`, e.target.value as ArtTime['sajuZi'])}>
              <option value="next-day">
                {w.theNextDay}
                {mark(u.zi === 'next-day', u.ziWhy)}
              </option>
              <option value="same-day">
                {w.theSameDay}
                {mark(u.zi === 'same-day', u.ziWhy)}
              </option>
              <option value="bazi">{w.theSameAsThe2(ziWord(bazi.zi))}</option>
            </select>
          </label>
        </div>
        <p className="art-time-now small">
          {w.nowCountsTheBirth(short, solarWord(solarNow), ziWord(ziNow))}
          {(solarNow !== (u.solar === 'on') || ziNow !== u.zi) &&
            w.theUsualWayIn(solarWord(u.solar === 'on'), ziWord(u.zi))}
        </p>
        <details className="explain small">
          <summary>{w.whyDoTheArts}</summary>
          <p>{explain}</p>
        </details>
        <NoteLine note={notes?.[art]} />
      </div>
    )
  }
  return (
    <fieldset className="art-time">
      <legend>{w.eachArtSOwn}</legend>
      <p className="small form-intro">
        {w.koreanSajuZiWei}
      </p>
      {sameAs(
        'saju',
        w.koreanSaju,
        '사주',
        w.koreanSaju,
        w.mostKoreanCalendarApps,
      )}
      {sameAs(
        'ziwei',
        w.ziWei,
        '紫微斗數',
        w.ziWei,
        w.ziWeiUsesOnly,
      )}
      <div className="option-block">
        <label className="small">
          <span>
            <b>{w.thaiAstrology}</b> {w.aNewDayStarts}
          </span>
          <select value={at.thaiDayStart} onChange={(e) => onChange('thaiDayStart', e.target.value as ArtTime['thaiDayStart'])}>
            <option value="six">{w.n0600TheTextbook}</option>
            <option value="sunrise">{w.sunriseAtTheBirth}</option>
            <option value="midnight">{w.midnightTheCalendarDate}</option>
          </select>
        </label>
        <span className="small">
          {w.decidesWhichWeekdayYou}
          <Term>{w.birthWeekday}</Term>
        </span>
        <details className="explain small">
          <summary>{w.whyDoesThisMatter}</summary>
          <p>
            {w.thaiAstrologyReadsYour}
          </p>
        </details>
        <NoteLine note={notes?.thai} />
      </div>
      <p className="small muted">
        {w.nothingToChooseFor}
      </p>
    </fieldset>
  )
}
