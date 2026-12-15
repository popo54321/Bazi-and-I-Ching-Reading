import { useMemo, useState } from 'react'
import './calendar.css'
import './gooddays/gooddays.css'
import '../people/people.css'
import { PURPOSES } from './goodDays'
import { enActivity } from './almanac'
import { activePerson, personLabel, usePeople } from '../people/people'
import { chartFor } from '../people/personChart'
import { useZiHourRule } from '../shared/settings'
import { BANGKOK } from '../systems/vedic/panchang'
import { gdPerson } from './gooddays/person'
import { findDays, rankDays, type DayResult } from './gooddays/finder'
import { ART_NAMES, ART_ORDER, type ArtDay, type ArtId, type Place } from './gooddays/types'
import { PURPOSE_PALACE } from './gooddays/ziwei'
import { usePageArt } from '../systems/pageTheme'
import { GROUPS, groupOfArt, type GroupId } from '../systems/groups'
import { GROUP_THEME } from '../systems/themes'
import SlotTimeline from './gooddays/SlotTimeline'

const ART_KEY = 'bazi.goodDaysArt'
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MAX_ALL = 120
const MAX_ONE = 400

type Choice = ArtId | 'all' | `group:${GroupId}`

/** The good-day arts of one culture, in the order the reading page uses. */
const groupArts = (g: GroupId): ArtId[] => ART_ORDER.filter((a) => groupOfArt(a) === g)
const GD_GROUPS = GROUPS.map((g) => ({ ...g, gdArts: groupArts(g.id) })).filter((g) => g.gdArts.length)
const isChoice = (v: string): v is Choice =>
  v === 'all' || (ART_ORDER as string[]).includes(v) || GD_GROUPS.some((g) => `group:${g.id}` === v)
const artsOf = (c: Choice): ArtId[] => (c === 'all' ? ART_ORDER : c.startsWith('group:') ? groupArts(c.slice(6) as GroupId) : [c as ArtId])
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

function usePerson() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const p = s.people.find((x) => x.id === s.meId) ?? activePerson(s)
    if (!p) return null
    const { chart } = chartFor(p.form, zi)
    if (!chart) return null
    const name = personLabel(p, s.people.indexOf(p))
    const { latitude, longitude, timeZone, placeName } = chart.input
    const birthPlace: Place | null = latitude != null && longitude != null ? { name: placeName || 'birth place', latitude, longitude, timeZone } : null
    const birth = `${p.form.date}${chart.input.time ? ` ${p.form.time}` : ''}`
    return { person: gdPerson(chart, name), name, isMe: p.id === s.meId, birthPlace, birth }
  }, [s, zi])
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

function DayCard({ d, all, waking }: { d: DayResult; all: boolean; waking: boolean }) {
  const byGroup = GD_GROUPS.map((g) => ({ g, arts: d.arts.filter((a) => groupOfArt(a.art) === g.id) })).filter((x) => x.arts.length)
  const [open, setOpen] = useState(false)
  return (
    <div className={`good-day grade-${d.grade.toLowerCase()}`}>
      <div className="gd-head" onClick={() => all && setOpen(!open)}>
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
  const who = usePerson()
  const [art, setArtState] = useState<Choice>(loadArt)
  const chosenGroup = art.startsWith('group:') ? (art.slice(6) as GroupId) : null
  usePageArt(art === 'all' ? null : chosenGroup ? GROUP_THEME[chosenGroup] : (art as ArtId))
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
  const purpose = PURPOSES.find((p) => p.id === purposeId)!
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
            {PURPOSES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.en} · {p.th}
              </option>
            ))}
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
      {art === 'ziwei' && <p className="small muted">For this purpose Zi Wei reads your {(PURPOSE_PALACE[purposeId] ?? PURPOSE_PALACE.any).map((n) => (n.endsWith('宮') ? n : `${n}宮`)).join(' and ')} palace.</p>}
      <p>
        {ranked.length} good or fair days found in {results.length} searched.{' '}
        <button className="link-btn" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Show the best 10' : sortBy === 'score' ? 'Show every day, best first' : 'Show every day in date order'}
        </button>
      </p>
      <div className="good-list">
        {shown.map((d) => (
          <DayCard key={`${art}-${d.iso}`} d={d} all={all} waking={daytime} />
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
