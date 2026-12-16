// The person's reading for one day, shown on the Today tab and, for a tapped
// day, on the Calendar tab. Its parts: DayControls, DayVerdict, DayLuck,
// RightNowList and TodayArt.
import { useState, type ReactNode } from 'react'
import type { ArtId } from '../../arts/types'
import '../../calendar/calendar.css'
import '../gooddays/gooddays.css'
import './today.css'
import { PURPOSES } from '../../calendar/purposes'
import { combine } from '../../calendar/gooddays/finder'
import { hm, wakingSlots, type ArtDay } from '../../calendar/gooddays/types'
import { usePerson } from '../../people/usePerson'
import { FAMILIES, familyOf, groupOfArt } from '../../systems/groups'
import { BANGKOK } from '../../core/time'
import { combinedSlots, nextGood, nowIn, slotAt } from './today'
import { todayEvents } from '../gooddays/calendarFile'
import { tr, useLang, type Tr } from '../../i18n/lang'
import { thaiList } from '../../i18n/thai'
import { KEYS, writeJson } from '../../core/store'
import { WEEK, artName, artsFor, load, placeName, weekdayOf, type Saved } from './dayParts'
import { useClock } from './useClock'
import DayControls from './DayControls'
import DayVerdict from './DayVerdict'
import DayLuck from './DayLuck'
import RightNowList from './RightNowList'
import TodayArt from './TodayArt'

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

  // About 25 ms for all nine arts, so recomputing on each 30-second clock tick is fine.
  const atPlace = placeChoice === 'birth' && birthPlace ? birthPlace : BANGKOK
  const allArts = artsFor(iso, purposeId, atPlace, waking, person, lang)
  const shownArts = (list: ArtDay[]) => list.filter((a) => !saved.hidden.includes(a.art))
  const arts = shownArts(allArts)
  const toggle = (a: ArtId) => set({ hidden: saved.hidden.includes(a) ? saved.hidden.filter((x) => x !== a) : [...saved.hidden, a] })
  const verdict = arts.length ? combine(arts) : null
  const together = combinedSlots(arts, lang)
  const here = live ? slotAt(together, now.minute) : undefined
  const next = live ? nextGood(together, now.minute) : undefined
  const goodStretches = (waking ? wakingSlots(together) : together).filter((s) => s.rating === 'good')
  const byGroup = FAMILIES.map((g) => ({ g, arts: arts.filter((a) => familyOf(groupOfArt(a.art)).id === g.id) })).filter((x) => x.arts.length)
  const noSlots = arts.filter((a) => !a.slots?.length)
  // The calendar file stays in English, like Export, so it is built from an English run.
  const fileArts = lang === 'en' ? arts : shownArts(artsFor(iso, purposeId, atPlace, waking, person))
  // A day already gone has no good times left to add; a day ahead keeps all of them.
  const fileFrom = live ? now.minute : iso > now.iso ? -1 : 1440
  const events = todayEvents(date, lang === 'en' ? together : combinedSlots(fileArts), fileFrom, fileArts, { purpose, place, name: who && person ? who.name : undefined, waking })

  return (
    <div className="calendar good-days today-page">
      {head}
      <p className="today-when">
        <b>
          {tr(WEEK[weekday])} {iso}
        </b>{' '}
        · {pick({ en: `${hm(now.minute)} in ${place.name}`, th: `${hm(now.minute)} น. ที่${placeName(place)}` }, { en: `times are for ${place.name}`, th: `เวลาตาม${placeName(place)}` })}
        {who ? (
          <span className="muted"> · {tr({ en: `for ${who.name}`, th: `ของ${who.name}` })}</span>
        ) : (
          <span className="muted">
            {' '}
            ·{' '}
            {tr({
              en: 'a general reading: enter birth details on the Birth details tab to make it personal',
              th: 'ดวงทั่วไป ถ้าอยากได้ดวงเฉพาะตัว กรอกข้อมูลเกิดที่แท็บข้อมูลเกิด',
            })}
          </span>
        )}
      </p>

      <DayControls purpose={purpose} saved={saved} set={set} who={who} allArts={allArts} toggle={toggle} />
      {arts.length === 0 && <p className="card small">{tr({ en: 'No art is chosen. Tap an art above to show it.', th: 'ยังไม่ได้เลือกศาสตร์ แตะชื่อศาสตร์ด้านบนเพื่อแสดง' })}</p>}

      {verdict && (
        <DayVerdict
          verdict={verdict}
          arts={arts}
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

      <DayLuck pick={pick} person={person} whoName={who?.name} date={date} weekday={weekday} />

      {live && <RightNowList arts={arts} nowMinute={now.minute} />}
      {noSlots.length > 0 && (
        <p className="small muted">
          {tr({
            en: `${noSlots.map((a) => artName(a.art)).join(', ')} ${noSlots.length > 1 ? 'judge' : 'judges'} the whole day only, so ${noSlots.length > 1 ? 'they are' : 'it is'} left out of the hour-by-hour bar.`,
            th: `${thaiList(noSlots.map((a) => artName(a.art)))} ดูทั้งวันอย่างเดียว จึงไม่ได้อยู่ในแถบรายชั่วโมง`,
          })}
        </p>
      )}

      <h3>{tr({ en: 'Each art through the day', th: 'แต่ละศาสตร์ตลอดวัน' })}</h3>
      <p className="small muted">
        {tr({
          en: `The bars rate each art’s hours for “${purpose.en}”. Change “What for” at the top to rate them for something else. Each hour says what it is good for and why it got its rating.`,
          th: `แถบสีให้คะแนนชั่วโมงของแต่ละศาสตร์สำหรับเรื่อง “${purpose.th}” เปลี่ยน “ทำอะไร” ด้านบนเพื่อดูคะแนนสำหรับเรื่องอื่น แต่ละช่วงเวลาบอกไว้ว่าเหมาะกับอะไร และทำไมได้คะแนนเท่านั้น`,
        })}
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
        {tr({
          en: 'Each art rates the hours in its own way. Treat it as a tradition to think about, not a promise of how things will go.',
          th: 'แต่ละศาสตร์ให้คะแนนชั่วโมงด้วยวิธีของตัวเอง ใช้เป็นความเชื่อไว้ประกอบการคิด ไม่ใช่คำสัญญาว่าจะเป็นอย่างนั้น',
        })}
      </p>
      <details className="today-details small">
        <summary>{tr({ en: 'Details: how each art counts the hours', th: 'รายละเอียด: แต่ละศาสตร์นับชั่วโมงอย่างไร' })}</summary>
        <p className="today-term">
          {tr({
            en: 'The twelve double hours in Chinese and Korean, the Thai ยามอัฐกาล watches, Hindu muhurta periods and Rahu Kalam, Western planetary hours, Japanese 六曜 time windows and Zi Wei 流時.',
            th: 'จีนและเกาหลีใช้สิบสองยามแบบจีน ไทยใช้ยามอัฐกาล ฮินดูใช้มุหูรตะและราหูกาล ตะวันตกใช้ชั่วโมงดาว ญี่ปุ่นใช้ช่วงเวลาของ 六曜 และจื่อเวยใช้ 流時',
          })}
        </p>
      </details>
    </div>
  )
}
