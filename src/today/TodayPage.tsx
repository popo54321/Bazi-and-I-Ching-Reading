// The Today page: today's verdict from every art, which hours are good or poor,
// and where right now falls, for the person marked "me".
import { useEffect, useState } from 'react'
import '../calendar/calendar.css'
import '../calendar/gooddays/gooddays.css'
import './today.css'
import { PURPOSES } from '../calendar/goodDays'
import { PurposeOptions } from '../calendar/PurposeOptions'
import { combine, findDays } from '../calendar/gooddays/finder'
import SlotTimeline from '../calendar/gooddays/SlotTimeline'
import { ART_NAMES, ART_ORDER, hm, type ArtDay, type ArtId, type Place } from '../calendar/gooddays/types'
import type { GdPerson } from '../calendar/gooddays/person'
import { useGdPerson } from '../calendar/gooddays/useGdPerson'
import { GROUPS, groupOfArt } from '../systems/groups'
import { usePageArt } from '../systems/pageTheme'
import { BANGKOK } from '../systems/vedic/panchang'
import { combinedSlots, nextGood, nowIn, slotAt } from './today'
import { todayEvents } from '../calendar/gooddays/calendarFile'
import { downloadIcs, toIcs } from '../calendar/ics'
import { HOUR_GUIDE } from './hourGuide'
import { dayLuck } from '../lucky/forPerson'
import { LuckList } from '../lucky/LuckView'
import { tr } from '../i18n/lang'

const KEY = 'bazi.today.v1'
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WORD = { good: 'Good', fair: 'Fair', poor: 'Poor' } as const
const IN_GROUP: Partial<Record<ArtId, string>> = { bazi: 'Almanac and Bazi' }
const end = (m: number) => (m >= 1440 ? '24:00' : hm(m))

interface Saved {
  purpose: string
  place: 'bangkok' | 'birth'
  waking: boolean
  /** Arts the person has switched off with the filter. */
  hidden: ArtId[]
}
function load(): Saved {
  const d: Saved = { purpose: 'any', place: 'bangkok', waking: true, hidden: [] }
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>
    return {
      purpose: PURPOSES.some((p) => p.id === v.purpose) ? v.purpose! : d.purpose,
      place: v.place === 'birth' ? 'birth' : 'bangkok',
      waking: typeof v.waking === 'boolean' ? v.waking : d.waking,
      hidden: Array.isArray(v.hidden) ? v.hidden.filter((a): a is ArtId => ART_ORDER.includes(a as ArtId)) : [],
    }
  } catch {
    return d
  }
}

/** The clock, refreshed every 30 seconds so "now" moves on by itself. */
function useClock(): Date {
  const [at, setAt] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setAt(new Date()), 30_000)
    return () => clearInterval(id)
  }, [])
  return at
}

const artName = (a: ArtId) => IN_GROUP[a] ?? ART_NAMES[a].name

/** Every art's verdict on one day (ISO date) at a place. */
function artsFor(iso: string, purposeId: string, place: Place, waking: boolean, person: GdPerson | null): ArtDay[] {
  const [year, month, day] = iso.split('-').map(Number)
  const purpose = PURPOSES.find((p) => p.id === purposeId) ?? PURPOSES[0]
  return findDays(ART_ORDER, { purpose, from: { year, month, day }, days: 1, person, place, daytimeOnly: waking })[0]?.arts ?? []
}

export default function TodayPage() {
  usePageArt(null)
  const who = useGdPerson()
  const [saved, setSaved] = useState(load)
  const set = (patch: Partial<Saved>) => {
    const next = { ...saved, ...patch }
    setSaved(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // storage blocked: the choice still holds for this visit
    }
  }
  const place = saved.place === 'birth' && who?.birthPlace ? who.birthPlace : BANGKOK
  const purpose = PURPOSES.find((p) => p.id === saved.purpose) ?? PURPOSES[0]
  const clock = useClock()
  const now = nowIn(place.timeZone, clock)
  const iso = now.iso
  const { purpose: purposeId, place: placeChoice, waking } = saved
  const birthPlace = who?.birthPlace ?? null
  const person = who?.person ?? null

  // About 25 ms for all nine arts, so recomputing on each 30-second clock tick is fine.
  const allArts = artsFor(iso, purposeId, placeChoice === 'birth' && birthPlace ? birthPlace : BANGKOK, waking, person)
  const arts = allArts.filter((a) => !saved.hidden.includes(a.art))
  const toggle = (a: ArtId) => set({ hidden: saved.hidden.includes(a) ? saved.hidden.filter((x) => x !== a) : [...saved.hidden, a] })
  const verdict = arts.length ? combine(arts) : null
  const together = combinedSlots(arts)
  const here = slotAt(together, now.minute)
  const next = nextGood(together, now.minute)
  const byGroup = GROUPS.map((g) => ({ g, arts: arts.filter((a) => groupOfArt(a.art) === g.id) })).filter((x) => x.arts.length)
  const noSlots = arts.filter((a) => !a.slots?.length)
  const events = todayEvents(now.date, together, now.minute, arts, { purpose, place, name: who && person ? who.name : undefined, waking })

  return (
    <div className="calendar good-days today-page">
      <h2>Today 今日</h2>
      <p className="today-when">
        <b>
          {WEEK[now.weekday]} {now.iso}
        </b>{' '}
        · {hm(now.minute)} in {place.name}
        {who ? (
          <span className="muted"> · for {who.name}</span>
        ) : (
          <span className="muted"> · a general reading: enter birth details and press "This person is me" to make it personal</span>
        )}
      </p>

      <div className="controls">
        <label>
          What for
          <select value={purpose.id} onChange={(e) => set({ purpose: e.target.value })}>
            <PurposeOptions />
          </select>
        </label>
        <label>
          Times for
          <select value={saved.place} onChange={(e) => set({ place: e.target.value as Saved['place'] })}>
            <option value="bangkok">Bangkok</option>
            <option value="birth" disabled={!who?.birthPlace}>
              Birth place{who?.birthPlace ? ` (${who.birthPlace.name})` : ''}
            </option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={saved.waking} onChange={(e) => set({ waking: e.target.checked })} /> Waking hours only (07:00–21:00)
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
      {arts.length === 0 && <p className="card small">{tr({ en: 'No art is chosen. Tap an art above to show it.', th: 'ยังไม่ได้เลือกศาสตร์ แตะชื่อศาสตร์ด้านบนเพื่อแสดง' })}</p>}

      {verdict && (
        <div className={`today-now card grade-${verdict.grade.toLowerCase()}`}>
          <div className="today-day">
            Today overall: <span className={`grade ${verdict.grade.toLowerCase()}`}>{verdict.grade}</span>{' '}
            <span className="small muted">
              {verdict.agree} of {arts.length} arts say good{verdict.against ? `, ${verdict.against} say avoid` : ''}
            </span>
          </div>
          {here && (
            <div className="today-right-now">
              <span className="today-label">Right now</span> <span className={`gd-slot-rate ${here.rating}`}>{WORD[here.rating]}</span>{' '}
              <span className="small">
                {hm(here.from)}–{end(here.to)}: {here.label}
              </span>
            </div>
          )}
          <div className="small">
            {next
              ? next.from <= now.minute
                ? `This is a good stretch, until ${end(next.to)}.`
                : `Next good stretch: ${hm(next.from)}–${end(next.to)}.`
              : 'No stretch later today is good across the arts. The Good days tab can look further ahead.'}
          </div>
          {events.length > 0 && (
            <div className="small today-ics">
              <button className="btn secondary" onClick={() => downloadIcs(`good-times-${iso}.ics`, toIcs(events, `Good times: ${purpose.en}`))}>
                Add today’s {events.length === 1 ? 'good stretch' : `${events.length} good stretches`} to my calendar
              </button>{' '}
              <span className="muted">Downloads a calendar file (.ics) that a phone calendar can open.</span>
            </div>
          )}
          <h4>All arts together through the day</h4>
          <SlotTimeline slots={together} waking={saved.waking} now={now.minute} note="Each stretch counts the arts that rate it good, less those that rate it poor." />
        </div>
      )}

      <details className="today-luck" open>
        <summary>
          <h3>{tr({ en: 'Lucky colours and numbers today', th: 'สีมงคลและเลขมงคลวันนี้' })}</h3>
        </summary>
        <LuckList list={dayLuck(now.date, now.weekday, person)} />
        <p className="small muted">
          {tr({
            en: 'Your lifelong lucky colours, art by art, are in the Readings tab under “Lucky colours and numbers”.',
            th: 'สีมงคลประจำตัวตลอดชีวิตของคุณ แยกตามศาสตร์ อยู่ในแท็บอ่านดวง หัวข้อ “สีมงคลและเลขมงคล”',
          })}
        </p>
      </details>

      <h3>Right now in each art</h3>
      <ul className="today-arts">
        {arts.map((a) => {
          const s = slotAt(a.slots, now.minute)
          return (
            <li key={a.art}>
              <span className="today-art-name">{artName(a.art)}</span>
              {s ? (
                <>
                  <span className={`gd-slot-rate ${s.rating}`}>{WORD[s.rating]}</span>
                  <span className="small">
                    {s.label}
                    {s.note ? <span className="muted">: {s.note}</span> : null}
                  </span>
                </>
              ) : (
                <>
                  <span className={`grade ${a.grade.toLowerCase()}`}>{a.grade}</span>
                  <span className="small muted">for the whole day; this art has no hours</span>
                </>
              )}
            </li>
          )
        })}
      </ul>
      {noSlots.length > 0 && (
        <p className="small muted">
          {noSlots.map((a) => artName(a.art)).join(', ')} {noSlots.length > 1 ? 'judge' : 'judges'} the whole day only, so{' '}
          {noSlots.length > 1 ? 'they are' : 'it is'} left out of the hour-by-hour bar.
        </p>
      )}

      <h3>Each art through the day</h3>
      <p className="small muted">
        {tr({
          en: `The bars rate each art’s hours for “${purpose.en}”. Change “What for” at the top to rate them for something else. Under each art, “What its hours are good for” gives the general meaning of each kind of hour.`,
          th: `แถบสีให้คะแนนชั่วโมงของแต่ละศาสตร์สำหรับเรื่อง “${purpose.th}” เปลี่ยน “ทำอะไร” ด้านบนเพื่อดูคะแนนสำหรับเรื่องอื่น ใต้แต่ละศาสตร์มี “ชั่วโมงไหนเหมาะกับอะไร” อธิบายความหมายทั่วไปของแต่ละช่วงเวลา`,
        })}
      </p>
      {byGroup.map(({ g, arts: list }) => (
        <div key={g.id} className="gd-culture">
          <h4 className="gd-culture-name">
            {g.name} {g.native !== g.name && <span className="small muted">{g.native}</span>}
          </h4>
          {list.map((a) => (
            <TodayArt key={a.art} a={a} waking={saved.waking} now={now.minute} />
          ))}
        </div>
      ))}
      <p className="small muted">
        Each art rates the hours by its own method: the twelve double hours in Chinese and Korean, the Thai ยามอัฐกาล watches, Hindu muhurta
        periods and Rahu Kalam, Western planetary hours, Japanese 六曜 time windows and Zi Wei 流時. A tradition to reflect on, not a promise of
        how things will go.
      </p>
    </div>
  )
}

function TodayArt({ a, waking, now }: { a: ArtDay; waking: boolean; now: number }) {
  const [open, setOpen] = useState(false)
  const guide = HOUR_GUIDE[a.art]
  return (
    <div className="gd-art">
      <div className="gd-art-head">
        <b>{artName(a.art)}</b> <span className="small muted">{ART_NAMES[a.art].native}</span>{' '}
        <span className={`grade ${a.grade.toLowerCase()}`}>{a.grade}</span>
      </div>
      {a.best && <div className="small">Best time: {a.best}</div>}
      <SlotTimeline slots={a.slots} note={a.slotsNote} waking={waking} now={now} />
      <details className="small today-guide">
        <summary>{tr({ en: 'What its hours are good for', th: 'ชั่วโมงไหนเหมาะกับอะไร' })}</summary>
        <p>{tr(guide.intro)}</p>
        {guide.items.length > 0 && (
          <ul>
            {guide.items.map((it) => (
              <li key={it.en}>{tr(it)}</li>
            ))}
          </ul>
        )}
      </details>
      <button className="link-btn small" onClick={() => setOpen(!open)}>
        {open ? 'Hide the reasons' : 'Why this rating?'}
      </button>
      {open && (
        <ul className="small">
          {a.reasons.map((r) => (
            <li key={r} className="harmony">
              {r}
            </li>
          ))}
          {a.warnings.map((r) => (
            <li key={r} className="tension">
              {r}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
