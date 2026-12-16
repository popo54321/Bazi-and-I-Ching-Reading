import { useMemo, useState } from 'react'
import './calendar.css'
import './gooddays/gooddays.css'
import '../people/people.css'
import { PURPOSES } from './goodDays'
import { PurposeOptions } from './PurposeOptions'
import { forPurpose, purposeById, type Purpose } from './purposes'
import { enActivity } from './almanac'
import { BANGKOK } from '../systems/vedic/panchang'
import { findDays, rankDays, type DayResult } from './gooddays/finder'
import { ART_NAMES, ART_ORDER, type ArtDay, type ArtId } from './gooddays/types'
import { PURPOSE_PALACE } from './gooddays/ziwei'
import { usePageArt } from '../systems/pageTheme'
import { FAMILIES, familyInfo, familyOf, groupOfArt, type FamilyId } from '../systems/groups'
import { tr } from '../i18n/lang'
import { GROUP_THEME } from '../systems/themes'
import SlotTimeline from './gooddays/SlotTimeline'
import { useGdPerson } from './gooddays/useGdPerson'
import { dayEvents, type EventShape } from './gooddays/calendarFile'
import { downloadIcs, toIcs } from './ics'

const ART_KEY = 'bazi.goodDaysArt'
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MAX_ALL = 120
const MAX_ONE = 400

type Choice = ArtId | 'all' | `group:${FamilyId}`

/** The good-day arts of one culture, in the order the reading page uses. */
const groupArts = (f: FamilyId): ArtId[] => ART_ORDER.filter((a) => familyOf(groupOfArt(a)).id === f)
/** The three families of arts, each with the Good days arts it holds. */
const GD_GROUPS = FAMILIES.map((f) => ({ id: f.id, name: tr(f.name), native: f.native, gdArts: groupArts(f.id) })).filter((g) => g.gdArts.length)
const isChoice = (v: string): v is Choice =>
  v === 'all' || (ART_ORDER as string[]).includes(v) || GD_GROUPS.some((g) => `group:${g.id}` === v)
const artsOf = (c: Choice): ArtId[] => (c === 'all' ? ART_ORDER : c.startsWith('group:') ? groupArts(c.slice(6) as FamilyId) : [c as ArtId])
/** The name of an art inside its culture's row (the Chinese almanac row would otherwise just say "Chinese"). */
const IN_GROUP: Partial<Record<ArtId, string>> = { bazi: 'Almanac and Bazi' }

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const loadArt = (): Choice => {
  try {
    const v = localStorage.getItem(ART_KEY)
    return v && isChoice(v) ? v : 'all'
  } catch {
    return 'all'
  }
}

/** What each art weighs, in one or two plain sentences, shown under the art buttons. */
const ART_METHOD: Record<ArtId, string> = {
  bazi: 'Ranks each day by the Chinese almanac (suitable and unsuitable activities, Yellow and Black Path gods, the 12 Officers, the 28 Mansions) and, with a chart, by your useful elements and clashes with your own pillars. Days that clash your day branch, or that the almanac rules out, are marked Avoid.',
  thai: 'Uses this Thai year’s กาลโยค weekdays (วันธงชัย victory day, วันอธิบดี lordship day, วันอุบาทว์ misfortune day, วันโลกาวินาศ ruin day), the textbook lunar-day rules, your ทักษา weekday roles (your own วันกาลกิณี, misfortune weekday, is ruled out), วันพระ (Buddhist holy days) and other customs, and the Moon’s ฤกษ์ (lunar mansion group). The best time is the most fitting ยามอัฐกาล watch.',
  western: 'Electional astrology: the Moon’s sign and phase for the purpose, the Moon void of course (after its last aspect before it changes sign), Mercury, Venus and Mars retrograde, eclipses, and the day’s aspects to your natal Sun, Moon and Ascendant. The best time is a suitable planetary hour while the Moon is not void.',
  ninestar: 'The Japanese almanac: 六曜 (rokuyō; 大安 taian is best, 仏滅 butsumetsu is avoided, 友引 tomobiki suits weddings but never funerals), 天赦日 (heaven’s pardon), 一粒万倍日 (one grain, ten thousand fold), 不成就日 (days of no success), 三隣亡 (bad for building), the tiger and snake days, and the day’s Nine Star Ki against your main star and lucky directions.',
  saju: 'The Korean almanac: 손 없는 날 (days with no wandering spirit, the classic moving days), the 12직 day officers’ good-for and avoid lists, the day’s clash (충) with your day and year branches, leap-month (윤달) customs, your 삼재 (three-disaster) years and Korean holidays.',
  numerology: 'Your Personal Day number against the purpose (1 starts, 2 partnerships, 3 launches, 4 contracts and steady work, 5 travel and change, 6 home, marriage and moving, 7 study and healing, 8 money and business, 9 endings), then the Universal Day, with your Personal Year and Month as background. Numerology has no hour of the day.',
  flyingstars: 'Feng shui day choosing: the daily flying star, the day officer, the year and month breakers, and the directions held by 五黃 (Five Yellow), 二黑 (Two Black), 三煞 (Three Killings) and the breakers this year and month, which matter most when moving and building.',
  ziwei: 'Zi Wei Dou Shu: the palace the day falls in (流日) and the day stem’s 四化 (four transformations) against the palace that governs the purpose, then the double hour (流時) that lights that palace best. Needs a birth time.',
  vedic: 'Hindu muhurta: tithi (lunar day), a nakshatra suited to the activity, weekday, yoga and karana (avoiding Vishti, also called Bhadra), Tara Bala and Chandra Bala for your birth Moon, season bars on weddings and house-warming, and a time window clear of Rahu Kalam.',
}

function ArtBlock({ a, showName, waking }: { a: ArtDay; showName: boolean; waking: boolean }) {
  const [open, setOpen] = useState(false)
  const al = a.almanac
  return (
    <div className="gd-art">
      {showName && (
        <div className="gd-art-head">
          <b>{IN_GROUP[a.art] ?? ART_NAMES[a.art].name}</b> <span className="small muted">{ART_NAMES[a.art].native}</span>{' '}
          <span className={`grade ${a.grade.toLowerCase()}`}>{a.grade}</span>
        </div>
      )}
      {a.best && <div className="small">Best time: {a.best}</div>}
      <SlotTimeline slots={a.slots} note={a.slotsNote} waking={waking} />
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
      {al && (
        <>
          <button className="link-btn small" onClick={() => setOpen(!open)}>
            {open ? 'Hide almanac' : 'Full almanac for this day'}
          </button>
          {open && (
            <div className="small almanac">
              <p>
                <b>Suitable 宜:</b> {al.yi.map((y) => `${y} ${enActivity(y)}`).join(', ')}
              </p>
              <p>
                <b>Avoid 忌:</b> {al.ji.map((y) => `${y} ${enActivity(y)}`).join(', ')}
              </p>
              <p>
                Officer {al.officer} {al.officerEn} · {al.yellowPath ? 'Yellow' : 'Black'} Path god {al.god} · Mansion {al.mansion} (
                {al.mansionLucky ? 'lucky' : 'unlucky'}) · Clashes {al.clashDesc} · Sha {al.shaDirection}
              </p>
              <p>
                Joy god {al.directions.joy} · Wealth god {al.directions.wealth} · Nobleman {al.directions.nobleman}
              </p>
              <p>
                Good spirits: {al.goodSpirits.join(' ')} · Bad spirits: {al.badSpirits.join(' ')}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}

const MARK: Record<string, string> = { Excellent: '★', Good: '✓', Fair: '·', Avoid: '✗' }

function DayCard({ d, all, waking, picked, onPick }: { d: DayResult; all: boolean; waking: boolean; picked: boolean; onPick: () => void }) {
  const byGroup = GD_GROUPS.map((g) => ({ g, arts: d.arts.filter((a) => familyOf(groupOfArt(a.art)).id === g.id) })).filter((x) => x.arts.length)
  const [open, setOpen] = useState(false)
  return (
    <div className={`good-day grade-${d.grade.toLowerCase()}`}>
      <div className="gd-head" onClick={() => all && setOpen(!open)}>
        <label className="gd-pick" title="Tick to add this day to the calendar file" onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={picked} onChange={onPick} aria-label={`Add ${d.iso} to the calendar file`} />
        </label>
        <span className="gd-date">
          {d.iso} <span className="muted">{WEEK[d.weekday]}</span>
        </span>
        <span className={`grade ${d.grade.toLowerCase()}`}>{d.grade}</span>
        {all ? (
          <span className="small muted">
            {d.agree} of {d.arts.length} arts say good{d.against ? `, ${d.against} say avoid` : ''}
          </span>
        ) : (
          <span className="small muted">score {d.score > -50 ? d.score : '–'}</span>
        )}
      </div>
      {all ? (
        <>
          <div className="gd-chips">
            {byGroup.map(({ g, arts }) => (
              <span key={g.id} className="gd-chip-group">
                {arts.length > 1 && <span className="gd-chip-culture small muted">{g.name}</span>}
                {arts.map((a) => (
                  <span key={a.art} className={`gd-chip ${a.grade.toLowerCase()}`} title={`${ART_NAMES[a.art].name}: ${a.grade}`}>
                    {arts.length > 1 ? (IN_GROUP[a.art] ?? ART_NAMES[a.art].name) : g.name} <b>{MARK[a.grade]}</b>
                  </span>
                ))}
              </span>
            ))}
          </div>
          <button className="link-btn small" onClick={() => setOpen(!open)}>
            {open ? 'Hide each art’s reasons and times' : 'Show each art’s reasons and good times'}
          </button>
          {open &&
            byGroup.map(({ g, arts }) => (
              <div key={g.id} className="gd-culture">
                {byGroup.length > 1 && (
                  <h4 className="gd-culture-name">
                    {g.name} {g.native !== g.name && <span className="small muted">{g.native}</span>}
                  </h4>
                )}
                {arts.map((a) => (
                  <ArtBlock key={a.art} a={a} showName waking={waking} />
                ))}
              </div>
            ))}
        </>
      ) : (
        <ArtBlock a={d.arts[0]} showName={false} waking={waking} />
      )}
    </div>
  )
}

export default function GoodDaysView() {
  const who = useGdPerson()
  const [art, setArtState] = useState<Choice>(loadArt)
  const chosenGroup = art.startsWith('group:') ? (art.slice(6) as FamilyId) : null
  usePageArt(art === 'all' ? null : chosenGroup ? GROUP_THEME[familyInfo(chosenGroup).groups[0]] : (art as ArtId))
  const setArt = (a: Choice) => {
    setArtState(a)
    try {
      localStorage.setItem(ART_KEY, a)
    } catch {
      // storage full or blocked: the choice still holds for this visit
    }
  }
  const [purposeId, setPurposeId] = useState('contract')
  const [from, setFrom] = useState(today)
  // Kept as typed text, so the box can be emptied and retyped (a number state turned an empty box into 0).
  const [daysText, setDaysText] = useState('30')
  const days = Number(daysText) || 0
  const [sortBy, setSortBy] = useState<'score' | 'date'>('score')
  const [useChart, setUseChart] = useState(true)
  const [when, setWhen] = useState<'all' | 'weekdays' | 'weekends'>('all')
  const [daytime, setDaytime] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const [placeChoice, setPlaceChoice] = useState<'bangkok' | 'birth'>('bangkok')
  const purpose = purposeById(purposeId) ?? PURPOSES[0]
  const place = placeChoice === 'birth' && who?.birthPlace ? who.birthPlace : BANGKOK
  const arts = artsOf(art)
  const all = arts.length > 1
  const max = all ? MAX_ALL : MAX_ONE
  const span = Math.min(Math.max(days || 1, 1), max)
  const person = useChart && who ? who.person : null

  const results = useMemo(() => {
    const [y, m, d] = from.split('-').map(Number)
    if (!y || !m || !d) return []
    return findDays(artsOf(art), {
      purpose,
      from: { year: y, month: m, day: d },
      days: span,
      person,
      place,
      weekdaysOnly: when === 'weekdays',
      weekendsOnly: when === 'weekends',
      daytimeOnly: daytime,
    })
  }, [art, purpose, from, span, person, when, daytime, place])

  const ranked = rankDays(results)
  const byDate = (list: DayResult[]) => [...list].sort((a, b) => a.iso.localeCompare(b.iso))
  const everyDay = sortBy === 'score' ? [...results].sort((a, b) => b.score - a.score || a.iso.localeCompare(b.iso)) : results
  const shown = showAll ? everyDay : sortBy === 'score' ? ranked.slice(0, 10) : byDate(ranked.slice(0, 10))
  const noZiwei = !!person && !person.ziwei
  const [picked, setPicked] = useState<Set<string>>(() => new Set())
  const [shape, setShape] = useState<EventShape>('best')
  const pick = (iso: string) =>
    setPicked((old) => {
      const next = new Set(old)
      if (next.has(iso)) next.delete(iso)
      else next.add(iso)
      return next
    })
  const tickedDays = results.filter((d) => picked.has(d.iso))
  const save = (list: DayResult[]) => {
    if (!list.length) return
    const events = dayEvents(byDate(list), { purpose, place, name: person ? who?.name : undefined, waking: daytime, shape, key: art.replace(':', '-') })
    downloadIcs(`good-days-${purpose.id}-${list.length === 1 ? list[0].iso : `${byDate(list)[0].iso}-on`}.ics`, toIcs(events, `Good days: ${purpose.en}`))
  }

  return (
    <div className="calendar good-days">
      <h2>Good day finder 擇日</h2>
      <div className="gd-arts">
        <button className={`person-chip${art === 'all' ? ' active' : ''}`} onClick={() => setArt('all')}>
          All cultures together
        </button>
      </div>
      <div className="gd-cultures">
        {GD_GROUPS.filter((g) => g.gdArts.length > 1).map((g) => (
          <div key={g.id} className={`gd-culture-row${chosenGroup === g.id || g.gdArts.includes(art as ArtId) ? ' active' : ''}`}>
            <button className={`person-chip${art === `group:${g.id}` ? ' active' : ''}`} onClick={() => setArt(`group:${g.id}`)}>
              {g.name}
              {g.native !== g.name && <span className="small"> {g.native}</span>} · all {g.gdArts.length}
            </button>
            {g.gdArts.map((a) => (
              <button key={a} className={`person-chip sub${art === a ? ' active' : ''}`} onClick={() => setArt(a)}>
                {IN_GROUP[a] ?? ART_NAMES[a].name} <span className="small">{ART_NAMES[a].native}</span>
              </button>
            ))}
          </div>
        ))}
        <div className="gd-culture-row">
          {GD_GROUPS.filter((g) => g.gdArts.length === 1).map((g) => (
            <button key={g.id} className={`person-chip${art === g.gdArts[0] ? ' active' : ''}`} onClick={() => setArt(g.gdArts[0])}>
              {g.name} <span className="small">{g.native}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="small muted">
        {art === 'all'
          ? 'Each art judges every day by its own classical day-choosing rules, grouped here by the culture it comes from. Days are ranked by how many arts call the day good, less how many say avoid. Open a day to see each art’s reasons and how its hours of the day rate. The arts often disagree; a day most of them accept is the safest choice.'
          : all
            ? `The ${GD_GROUPS.find((g) => g.id === chosenGroup)?.name} arts read together: ${arts.map((a) => ART_METHOD[a]).join(' ')}`
            : ART_METHOD[art as ArtId]}
      </p>
      <div className="controls">
        <label>
          What for
          <select value={purposeId} onChange={(e) => setPurposeId(e.target.value)}>
            <PurposeOptions />
          </select>
        </label>
        <label>
          From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label>
          Days to search <input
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
          Which days
          <select value={when} onChange={(e) => setWhen(e.target.value as typeof when)}>
            <option value="all">Any day</option>
            <option value="weekdays">Weekdays only</option>
            <option value="weekends">Weekends only</option>
          </select>
        </label>
        <label>
          Sort by
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
            <option value="score">Best score first, then date</option>
            <option value="date">Date</option>
          </select>
        </label>
        <label>
          Times for
          <select value={placeChoice} onChange={(e) => setPlaceChoice(e.target.value as typeof placeChoice)}>
            <option value="bangkok">Bangkok</option>
            <option value="birth" disabled={!who?.birthPlace}>
              Birth place{who?.birthPlace ? ` (${who.birthPlace.name})` : ''}
            </option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={daytime} onChange={(e) => setDaytime(e.target.checked)} /> Waking hours only (07:00–21:00): hide night-time slots
        </label>
        <label className="check">
          <input type="checkbox" checked={useChart} disabled={!who} onChange={(e) => setUseChart(e.target.checked)} /> Use my chart
          {who ? ` (${who.name}, born ${who.birth})` : ''}
        </label>
      </div>
      {days > max && <p className="small">{all ? `All arts together searches up to ${MAX_ALL} days at a time.` : `Searches up to ${MAX_ONE} days at a time.`}</p>}
      {!who && <p className="small">Enter birth details on the Birth details tab, and press "This person is me", to make the picks personal.</p>}
      {who && useChart && !who.isMe && <p className="small muted">No one is marked as "me", so this reads for the person on the reading page.</p>}
      {!person && <p className="small muted">Without a chart, the personal rules (your clashes, your weekday, your numbers, your birth Moon) are left out.</p>}
      {noZiwei && arts.includes('ziwei') && <p className="small muted">Zi Wei needs a birth time, so it is left out for this person.</p>}
      <PurposeNote purpose={purpose} />
      {art === 'ziwei' && <p className="small muted">For this purpose Zi Wei reads your {forPurpose(PURPOSE_PALACE, purpose).map((n) => (n.endsWith('宮') ? n : `${n}宮`)).join(' and ')} palace.</p>}
      <p>
        {ranked.length} good or fair days found in {results.length} searched.{' '}
        <button className="link-btn" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Show the best 10' : sortBy === 'score' ? 'Show every day, best first' : 'Show every day in date order'}
        </button>
      </p>
      <div className="card gd-ics small">
        <b>Add to your phone calendar.</b> Tick the days you want below, or take the best 10.
        <div className="gd-ics-row">
          <label>
            Each event covers{' '}
            <select value={shape} onChange={(e) => setShape(e.target.value as EventShape)}>
              <option value="best">the day’s best time</option>
              <option value="day">the whole day</option>
            </select>
          </label>
          <button className="btn" disabled={!tickedDays.length} onClick={() => save(tickedDays)}>
            Download {tickedDays.length || ''} ticked day{tickedDays.length === 1 ? '' : 's'}
          </button>
          <button className="btn secondary" disabled={!ranked.length} onClick={() => save(ranked.slice(0, 10))}>
            Download the best {Math.min(10, ranked.length) || 10}
          </button>
        </div>
        <p className="muted">
          The file (.ics) opens in most calendar apps. On iPhone, tap the downloaded file and press Add All. On Android, Samsung Calendar and most
          other calendar apps open it directly; Google Calendar takes it on its website, under Settings, Import and export. Each event notes what
          every art said. The best time is the longest stretch {all ? 'the arts rate good together' : 'the art rates good'}; a day with none becomes an
          all-day event.
        </p>
      </div>
      <div className="good-list">
        {shown.map((d) => (
          <DayCard key={`${art}-${d.iso}`} d={d} all={all} waking={daytime} picked={picked.has(d.iso)} onPick={() => pick(d.iso)} />
        ))}
      </div>
      <p className="small muted">
        Where schools differ, the most widely used rule is taken: Thai rules follow the standard textbook (ตำราพื้นฐาน); the Moon is void of
        course after its last aspect to any planet from the Sun to Pluto; Hindu season bars (Kharmas, Chaturmas) follow North Indian
        practice. Choosing a day is a tradition to reflect on, not a promise of how things will go.
      </p>
    </div>
  )
}

/** What the chosen purpose is judged by: the almanac's own words for it, and the broader purpose other arts fall back on. */
function PurposeNote({ purpose }: { purpose: Purpose }) {
  const base = purpose.base ? purposeById(purpose.base) : undefined
  if (!purpose.terms.length && !base) return null
  return (
    <p className="small muted">
      {purpose.terms.length > 0 && <>The Chinese almanac judges this by {purpose.terms.map((t) => `${t} ${enActivity(t).toLowerCase()}`).join(', ')}. </>}
      {base && <>Arts with no rule of their own for it use their rules for {base.en.toLowerCase()}.</>}
    </p>
  )
}
