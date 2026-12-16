// The person's reading for one day, shown on the Today tab and, for a tapped
// day, on the Calendar tab. Its parts: DayControls, DayVerdict, DayLuck,
// RightNowList and TodayArt.
import { useState, type ReactNode } from 'react'
import type { ArtId } from '../../arts/types.ts'
import '../../calendar/calendar.css'
import '../gooddays/gooddays.css'
import './today.css'
import { PURPOSES } from '../../calendar/purposes.ts'
import { gradeOfRow } from '../../calendar/gooddays/finder.ts'
import { dayAgree, nearestAgreedDay } from '../../calendar/gooddays/agree.ts'
import { hm, wakingSlots, type ArtDay, type DayCtx } from '../../calendar/gooddays/types.ts'
import { AGREE_WORDS } from '../../core/agree/index.ts'
import { useTradition } from '../../shared/tradition.ts'
import { memoBy } from '../../shared/agree/memo.ts'
import { AgreeRows, TraditionPicker } from '../../shared/agree/AgreeBlock.tsx'
import { dayRows, daySentence } from '../../shared/agree/rows.ts'
import { usePerson } from '../../people/usePerson.ts'
import { FAMILIES, familyOf, groupOfArt } from '../../systems/groups.ts'
import { BANGKOK } from '../../core/time/index.ts'
import { combinedSlots, nextGood, nowIn, slotAt } from './today.ts'
import { todayEvents } from '../gooddays/calendarFile.ts'
import { tr, useLang, type Tr } from '../../i18n/lang.ts'
import { thaiList } from '../../i18n/thai.ts'
import { KEYS, writeJson } from '../../core/store/index.ts'
import { WEEK, artName, artsFor, load, placeName, weekdayOf, ymdOfIso, type Saved } from './dayParts.ts'
import { useClock } from './useClock.ts'
import DayControls from './DayControls.tsx'
import DayVerdict from './DayVerdict.tsx'
import DayLuck from './DayLuck.tsx'
import RightNowList from './RightNowList.tsx'
import TodayArt from './TodayArt.tsx'
import { TODAY_PAGE_WORDS as W } from './words.ts'
import { pick as pickWords } from '../../i18n/lang.ts'

/**
 * The person's reading for one day: every art's verdict, the hours, lucky
 * colours and numbers. With no `iso` it reads today and follows the clock (the
 * Today tab). With an `iso` (the Calendar tab's tapped day) it reads that day;
 * if that day is today at the chosen place it still shows "right now", and on
 * any other day the parts about the present moment are left out.
 */
export function DayReading({ iso: day, head }: { iso?: string; head?: ReactNode }) {
  const who = usePerson()
  const [lang] = useLang()
  const [saved, setSaved] = useState(load)
  const set = (patch: Partial<Saved>) => {
    const next = { ...saved, ...patch }
    setSaved(next)
    writeJson(KEYS.today, next) // storage blocked: the choice still holds for this visit
  }
  const place = saved.place === 'birth' && who?.birthPlace ? who.birthPlace : BANGKOK
  const purpose = PURPOSES.find((p) => p.id === saved.purpose) ?? PURPOSES[0]
  const aim: Tr = { en: purpose.en, th: purpose.th }
  const clock = useClock()
  const now = nowIn(place.timeZone, clock)
  const iso = day ?? now.iso
  /** The day read is today at the chosen place, so "right now" means something. */
  const live = iso === now.iso
  const [year, month, dd] = iso.split('-').map(Number)
  const date = live ? now.date : { year, month, day: dd }
  const weekday = live ? now.weekday : weekdayOf(date)
  /** The minute of the day for the "now" marks: none on any day but today. */
  const minute = live ? now.minute : undefined
  const pick = (today: Tr, other: Tr) => tr(live ? today : other)
  const { purpose: purposeId, place: placeChoice, waking } = saved
  const birthPlace = who?.birthPlace ?? null
  const person = who?.views ?? null

  // The arts and the topics are worked out once per day and choice, not on each 30-second clock tick.
  const atPlace = placeChoice === 'birth' && birthPlace ? birthPlace : BANGKOK
  const [own] = useTradition()
  const hiddenKey = saved.hidden.join(',')
  const key = `${iso}|${purposeId}|${atPlace.name}|${atPlace.latitude}|${waking}|${lang}`
  const allArts = memoBy(person, `arts|${key}`, () => artsFor(iso, purposeId, atPlace, waking, person, lang))
  const shownArts = (list: ArtDay[]) => list.filter((a) => !saved.hidden.includes(a.art))
  const arts = memoBy(allArts, hiddenKey, () => shownArts(allArts))
  const toggle = (a: ArtId) => set({ hidden: saved.hidden.includes(a) ? saved.hidden.filter((x) => x !== a) : [...saved.hidden, a] })
  const ctx: DayCtx = { date: { year, month, day: dd }, iso, weekday: weekdayOf({ year, month, day: dd }), purpose, person, place: atPlace, daytimeOnly: waking, lang }
  const ag = arts.length ? memoBy(arts, `agree|${own}`, () => dayAgree(ctx, arts, { own, topics: true })) : null
  const verdict = ag ? gradeOfRow(ag.head) : null
  const ids = arts.map((a) => a.art)
  // The nearest day every tradition agrees on, worked out only when a split is shown, once per row.
  const nearest = (row: string) =>
    memoBy(arts, `nearest|${own}|${row}`, () => {
      const found = nearestAgreedDay(row as 'purpose', ctx, ids, { own })
      return found ? pickWords(AGREE_WORDS, lang).nearestDay(`${tr(WEEK[weekdayOf(ymdOfIso(found))], lang)} ${found}`) : null
    })
  const hourOpts = { person, purpose, own }
  const together = combinedSlots(arts, lang, hourOpts)
  const here = live ? slotAt(together, now.minute) : undefined
  const next = live ? nextGood(together, now.minute) : undefined
  const goodStretches = (waking ? wakingSlots(together) : together).filter((s) => s.rating === 'good')
  const byGroup = FAMILIES.map((g) => ({ g, arts: arts.filter((a) => familyOf(groupOfArt(a.art)).id === g.id) })).filter((x) => x.arts.length)
  const noSlots = arts.filter((a) => !a.slots?.length)
  // The calendar file stays in English, like Export, so it is built from an English run.
  const fileArts = lang === 'en' ? arts : shownArts(artsFor(iso, purposeId, atPlace, waking, person))
  // A day already gone has no good times left to add; a day ahead keeps all of them.
  const fileFrom = live ? now.minute : iso > now.iso ? -1 : 1440
  const events = todayEvents(date, lang === 'en' ? together : combinedSlots(fileArts, 'en', hourOpts), fileFrom, fileArts, { purpose, place, name: who && person ? who.name : undefined, waking })

  return (
    <div className="calendar good-days today-page">
      {head}
      <p className="today-when">
        <b>
          {tr(WEEK[weekday])} {iso}
        </b>{' '}
        · {pick({ en: W.en.in(hm(now.minute), place.name, placeName(place)), th: W.th.in(hm(now.minute), place.name, placeName(place)) }, { en: W.en.timesAreFor(place.name, placeName(place)), th: W.th.timesAreFor(place.name, placeName(place)) })}
        {who ? (
          <span className="muted"> · {pickWords(W).for(who.name)}</span>
        ) : (
          <span className="muted">
            {' '}
            ·{' '}
            {pickWords(W).aGeneralReadingEnter}
          </span>
        )}
      </p>

      <DayControls purpose={purpose} saved={saved} set={set} who={who} allArts={allArts} toggle={toggle} />
      {arts.length === 0 && <p className="card small">{pickWords(W).noArtIsChosen}</p>}

      {verdict && ag && (
        <DayVerdict
          verdict={verdict}
          head={ag.head}
          sentence={daySentence(ag, lang)}
          nearest={nearest}
          lang={lang}
          aim={aim}
          live={live}
          pick={pick}
          here={here}
          next={next}
          nowMinute={now.minute}
          goodStretches={goodStretches}
          events={events}
          iso={iso}
          purpose={purpose}
          together={together}
          waking={saved.waking}
          minute={minute}
        />
      )}

      {ag && <AgreeRows rows={dayRows(ag, lang)} lang={lang} nearest={nearest} note={<TraditionPicker lang={lang} compact />} />}

      <DayLuck pick={pick} person={person} whoName={who?.name} date={date} weekday={weekday} />

      {live && <RightNowList arts={arts} nowMinute={now.minute} />}
      {noSlots.length > 0 && (
        <p className="small muted">
          {pickWords(W).theWholeDayOnly(noSlots.map((a) => artName(a.art)).join(', '), noSlots.length > 1 ? 'judge' : 'judges', noSlots.length > 1 ? 'they are' : 'it is', thaiList(noSlots.map((a) => artName(a.art))))}
        </p>
      )}

      <h3>{pickWords(W).eachArtThroughDay}</h3>
      <p className="small muted">
        {pickWords(W).barsHelp(purpose.en, purpose.th)}
      </p>
      {byGroup.map(({ g, arts: list }) => (
        <div key={g.id} className="gd-culture">
          <h4 className="gd-culture-name">
            {tr(g.name)} <span className="today-term">{g.native}</span>
          </h4>
          {list.map((a) => (
            <TodayArt key={a.art} a={a} aim={aim} waking={saved.waking} now={minute} today={live} />
          ))}
        </div>
      ))}
      <p className="small muted">
        {pickWords(W).hoursCaveat}
      </p>
      <details className="today-details small">
        <summary>{pickWords(W).detailsHowEachArt}</summary>
        <p className="today-term">
          {pickWords(W).theTwelveDoubleHours}
        </p>
      </details>
    </div>
  )
}
