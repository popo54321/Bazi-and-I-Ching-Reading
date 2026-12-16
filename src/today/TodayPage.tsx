// The Today page: today's verdict from every art, which hours are good or poor,
// and where right now falls, for the person chosen in the header. The reading
// itself is DayReading, which the Calendar tab also shows for a tapped day.
import { useEffect, useState, type ReactNode } from 'react'
import type { ArtId } from '../arts/types'
import '../calendar/calendar.css'
import '../calendar/gooddays/gooddays.css'
import './today.css'
import { PURPOSES } from '../calendar/purposes'
import { PurposeOptions } from '../calendar/PurposeOptions'
import { combine, findDays } from '../calendar/gooddays/finder'
import TodayTimeline from './TodayTimeline'
import { HOUR_ADVICE, artDayLine, dayAdvice, slotWords, splitBest } from './plainToday'
import { ART_NAMES, ART_ORDER, artNameIn, hm, wakingSlots, type ArtDay, type Place, type SlotRating } from '../calendar/gooddays/types'
import type { GdPerson } from '../calendar/gooddays/person'
import { usePerson } from '../people/usePerson'
import { FAMILIES, familyOf, groupOfArt } from '../systems/groups'
import { usePageArt } from '../systems/pageTheme'
import { BANGKOK } from '../core/time'
import { combinedSlots, nextGood, nowIn, slotAt } from './today'
import { todayEvents } from '../calendar/gooddays/calendarFile'
import { downloadIcs, toIcs } from '../calendar/ics'
import { dayLuck } from '../lucky/forPerson'
import { LuckList } from '../lucky/LuckView'
import { tr, useLang, type Lang, type Tr } from '../i18n/lang'
import { thaiList } from '../i18n/thai'
import { KEYS, readJson, writeJson } from '../core/store'
import { GRADE_WORD, TODAY_IN_GROUP } from '../core/tone'

const WEEK: Tr[] = [
  { en: 'Sunday', th: 'วันอาทิตย์' },
  { en: 'Monday', th: 'วันจันทร์' },
  { en: 'Tuesday', th: 'วันอังคาร' },
  { en: 'Wednesday', th: 'วันพุธ' },
  { en: 'Thursday', th: 'วันพฤหัสบดี' },
  { en: 'Friday', th: 'วันศุกร์' },
  { en: 'Saturday', th: 'วันเสาร์' },
]
const WORD: Record<SlotRating, Tr> = { good: { en: 'Good', th: 'ดี' }, fair: { en: 'Fair', th: 'พอใช้' }, poor: { en: 'Poor', th: 'ไม่ดี' } }
const IN_GROUP: Partial<Record<ArtId, Tr>> = TODAY_IN_GROUP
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
    const v = readJson<Partial<Saved>>(KEYS.today, {})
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

const artName = (a: ArtId) => (IN_GROUP[a] ? tr(IN_GROUP[a]) : artNameIn(a))
const placeName = (p: Place) => (p === BANGKOK ? tr({ en: p.name, th: 'กรุงเทพฯ' }) : p.name)

/** Every art's verdict on one day (ISO date) at a place. */
function artsFor(iso: string, purposeId: string, place: Place, waking: boolean, person: GdPerson | null, lang: Lang = 'en'): ArtDay[] {
  const [year, month, day] = iso.split('-').map(Number)
  const purpose = PURPOSES.find((p) => p.id === purposeId) ?? PURPOSES[0]
  return findDays(ART_ORDER, { purpose, from: { year, month, day }, days: 1, person, place, daytimeOnly: waking, lang })[0]?.arts ?? []
}

export default function TodayPage() {
  usePageArt(null)
  return (
    <DayReading
      head={
        <h2>
          {tr({ en: 'Today', th: 'วันนี้' })} <span className="today-term">今日</span>
        </h2>
      }
    />
  )
}

/** The weekday (0 = Sunday) of an ISO date. */
const weekdayOf = (d: { year: number; month: number; day: number }) => new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay()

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
      {arts.length === 0 && <p className="card small">{tr({ en: 'No art is chosen. Tap an art above to show it.', th: 'ยังไม่ได้เลือกศาสตร์ แตะชื่อศาสตร์ด้านบนเพื่อแสดง' })}</p>}

      {verdict && (
        <div className={`today-now card grade-${verdict.grade.toLowerCase()}`}>
          <div className="today-day">
            {pick({ en: 'Today overall:', th: 'ภาพรวมวันนี้:' }, { en: 'The day overall:', th: 'ภาพรวมของวัน:' })} <span className={`grade ${verdict.grade.toLowerCase()}`}>{tr(GRADE_WORD[verdict.grade])}</span>{' '}
            <span className="small muted">
              {tr({
                en: `${verdict.agree} of ${arts.length} arts say good${verdict.against ? `, ${verdict.against} say avoid` : ''}`,
                th: `${verdict.agree} จาก ${arts.length} ศาสตร์บอกว่าดี${verdict.against ? ` ${verdict.against} ศาสตร์บอกให้เลี่ยง` : ''}`,
              })}
            </span>
          </div>
          <p className="today-advice">{tr(dayAdvice(verdict.grade, aim, live))}</p>
          {here && (
            <div className="today-right-now">
              <span className="today-label">{tr({ en: 'Right now', th: 'ตอนนี้' })}</span> <span className={`gd-slot-rate ${here.rating}`}>{tr(WORD[here.rating])}</span>{' '}
              <span className="small">
                {hm(here.from)}–{end(here.to)}: {here.label}
              </span>
              <span className="small today-use">{tr(HOUR_ADVICE[here.rating])}</span>
            </div>
          )}
          <div className="small">
            {!live
              ? goodStretches.length
                ? tr({
                    en: `Good ${goodStretches.length === 1 ? 'stretch' : 'stretches'}: ${goodStretches.map((s) => `${hm(s.from)}–${end(s.to)}`).join(', ')}.`,
                    th: `ช่วงดี: ${thaiList(goodStretches.map((s) => `${hm(s.from)}–${end(s.to)} น.`))}`,
                  })
                : tr({
                    en: 'No stretch of this day is good across the arts. The Good days tab can find a better day.',
                    th: 'วันนั้นไม่มีช่วงไหนที่ศาสตร์ส่วนใหญ่ว่าดี หาวันที่ดีกว่าได้ที่แท็บวันดี',
                  })
              : next
              ? next.from <= now.minute
                ? tr({ en: `This is a good stretch, until ${end(next.to)}.`, th: `ตอนนี้อยู่ในช่วงดี ไปจนถึง ${end(next.to)} น.` })
                : tr({ en: `Next good stretch: ${hm(next.from)}–${end(next.to)}.`, th: `ช่วงดีถัดไป: ${hm(next.from)}–${end(next.to)} น.` })
              : tr({
                  en: 'No stretch later today is good across the arts. The Good days tab can look further ahead.',
                  th: 'ที่เหลือของวันนี้ไม่มีช่วงไหนที่ศาสตร์ส่วนใหญ่ว่าดี ดูวันข้างหน้าได้ที่แท็บวันดี',
                })}
          </div>
          {events.length > 0 && (
            <div className="small today-ics">
              <button className="btn secondary" onClick={() => downloadIcs(`good-times-${iso}.ics`, toIcs(events, `Good times: ${purpose.en}`))}>
                {pick(
                  {
                    en: `Add today’s ${events.length === 1 ? 'good stretch' : `${events.length} good stretches`} to my calendar`,
                    th: events.length === 1 ? 'เพิ่มช่วงดีของวันนี้ลงปฏิทิน' : `เพิ่มช่วงดี ${events.length} ช่วงของวันนี้ลงปฏิทิน`,
                  },
                  {
                    en: `Add this day’s ${events.length === 1 ? 'good stretch' : `${events.length} good stretches`} to my calendar`,
                    th: events.length === 1 ? 'เพิ่มช่วงดีของวันนั้นลงปฏิทิน' : `เพิ่มช่วงดี ${events.length} ช่วงของวันนั้นลงปฏิทิน`,
                  },
                )}
              </button>{' '}
              <span className="muted">{tr({ en: 'Downloads a calendar file (.ics) that a phone calendar can open.', th: 'ดาวน์โหลดไฟล์ปฏิทิน (.ics) ที่เปิดในปฏิทินมือถือได้' })}</span>
            </div>
          )}
          <h4>{tr({ en: 'All arts together through the day', th: 'ทุกศาสตร์รวมกันตลอดวัน' })}</h4>
          <TodayTimeline
            plainLabel
            slots={together}
            waking={saved.waking}
            now={minute}
            note={tr({ en: 'Each stretch counts the arts that rate it good, less those that rate it poor.', th: 'แต่ละช่วงนับศาสตร์ที่ให้ดี แล้วหักศาสตร์ที่ให้ไม่ดีออก' })}
          />
        </div>
      )}

      <details className="today-luck" open>
        <summary>
          <h3>{pick({ en: 'Lucky colours and numbers today', th: 'สีมงคลและเลขมงคลวันนี้' }, { en: 'Lucky colours and numbers for the day', th: 'สีมงคลและเลขมงคลของวันนั้น' })}</h3>
        </summary>
        <p className="small">
          {person
            ? pick(
                { en: `Worked out for ${who?.name ?? 'you'}: each art weighs today against this person’s own chart.`, th: `คำนวณสำหรับ ${who?.name ?? 'คุณ'} โดยเฉพาะ ทุกศาสตร์เทียบวันนี้กับดวงของคนนี้` },
                { en: `Worked out for ${who?.name ?? 'you'}: each art weighs the day against this person’s own chart.`, th: `คำนวณสำหรับ ${who?.name ?? 'คุณ'} โดยเฉพาะ ทุกศาสตร์เทียบวันนั้นกับดวงของคนนี้` },
              )
            : pick(
                { en: 'No one is chosen, so these are the general colours of the day. Add birth details to make them yours.', th: 'ยังไม่ได้เลือกใคร จึงเป็นสีทั่วไปของวันนี้ ใส่ข้อมูลวันเกิดเพื่อให้เป็นของคุณเอง' },
                { en: 'No one is chosen, so these are the general colours of the day. Add birth details to make them yours.', th: 'ยังไม่ได้เลือกใคร จึงเป็นสีทั่วไปของวันนั้น ใส่ข้อมูลวันเกิดเพื่อให้เป็นของคุณเอง' },
              )}
        </p>
        <LuckList list={dayLuck(date, weekday, person)} />
        <p className="small muted">
          {tr({
            en: 'Your lifelong lucky colours, art by art, are in the Readings tab under “Lucky colours and numbers”.',
            th: 'สีมงคลประจำตัวตลอดชีวิตของคุณ แยกตามศาสตร์ อยู่ในแท็บอ่านดวง หัวข้อ “สีมงคลและเลขมงคล”',
          })}
        </p>
      </details>

      {live && (
        <>
          <h3>{tr({ en: 'Right now in each art', th: 'ตอนนี้ในแต่ละศาสตร์' })}</h3>
          <ul className="today-arts">
            {arts.map((a) => {
              const s = slotAt(a.slots, now.minute)
              const w = s ? slotWords(s) : null
              return (
                <li key={a.art}>
                  <span className="today-art-name">{artName(a.art)}</span>
                  {s ? (
                    <>
                      <span className={`gd-slot-rate ${s.rating}`}>{tr(WORD[s.rating])}</span>
                      <span className="small">
                        <b>{w!.lead}</b>
                        {w!.term && <span className="today-term">{w!.term}</span>}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className={`grade ${a.grade.toLowerCase()}`}>{tr(GRADE_WORD[a.grade])}</span>
                      <span className="small muted">{tr({ en: 'for the whole day; this art has no hours', th: 'ทั้งวัน ศาสตร์นี้ไม่ได้แบ่งเป็นชั่วโมง' })}</span>
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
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

function TodayArt({ a, aim, waking, now, today }: { a: ArtDay; aim: Tr; waking: boolean; now?: number; today: boolean }) {
  const [open, setOpen] = useState(false)
  const best = a.best ? splitBest(a.best) : null
  const hasSlots = !!a.slots?.length
  return (
    <div className="gd-art">
      <div className="gd-art-head">
        <b>{artName(a.art)}</b> <span className="today-term">{ART_NAMES[a.art].native}</span>{' '}
        <span className={`grade ${a.grade.toLowerCase()}`}>{tr(GRADE_WORD[a.grade])}</span>
      </div>
      <div className="small">{tr(artDayLine(a.grade, aim, today))}</div>
      {best && (
        <div className="small">
          {tr({ en: 'Best time:', th: 'เวลาดีที่สุด:' })} {best.times}
          {best.detail && <span className="today-term">{best.detail}</span>}
        </div>
      )}
      {hasSlots ? (
        <TodayTimeline slots={a.slots} waking={waking} now={now} />
      ) : (
        <p className="small muted gd-noslots">{tr({ en: 'This art reads the whole day, not single hours.', th: 'ศาสตร์นี้ดูทั้งวัน ไม่ได้แบ่งเป็นชั่วโมง' })}</p>
      )}
      <button className="link-btn small" onClick={() => setOpen(!open)}>
        {open ? tr({ en: 'Hide the reasons', th: 'ซ่อนเหตุผล' }) : tr({ en: 'Why this rating?', th: 'ทำไมได้คะแนนนี้' })}
      </button>
      {open && (
        <div className="today-term">
          {a.slotsNote && <p>{a.slotsNote}</p>}
          <ul>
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
        </div>
      )}
    </div>
  )
}
