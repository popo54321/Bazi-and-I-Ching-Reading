import { useEffect, useState } from 'react'
import { ART_BASE, ART_IDS } from '../../arts/registry.ts'
import { ART_CALENDARS } from '../../arts/calendars.ts'
import type { ArtId, CalendarDayHook } from '../../arts/types.ts'
import { DayReading } from '../today/TodayPage.tsx'
import { MONTHS_TH } from '../../calendar/words.th.ts'
import { FAMILIES, familyArts, familyOf, groupOfArt } from '../../systems/groups.ts'
import { tr, useLang, type Lang } from '../../i18n/lang.ts'
import { groupThemeStyle, themeStyle } from '../../systems/themes.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { KEYS, read, write } from '../../core/store/index.ts'
import '../../systems/themes.css'
import '../../people/people.css'
import '../today/today.css'
import '../../shared/agree/agree.css'
import { usePerson } from '../../people/usePerson.ts'
import { useTradition } from '../../shared/tradition.ts'
import { memoBy } from '../../shared/agree/memo.ts'
import { artsFor, load as loadToday, weekdayOf, ymdOfIso } from '../today/dayParts.ts'
import { dayAgree } from '../../calendar/gooddays/agree.ts'
import { BANGKOK } from '../../core/time/index.ts'
import { PURPOSES } from '../../calendar/purposes.ts'
import { AGREE_WORDS, type RowResult } from '../../core/agree/index.ts'
import PlainMonth from './PlainMonth.tsx'
import { PLANNER_WORDS } from '../../planner/words.ts'
import { CALENDAR_PAGE_WORDS as W } from './words.ts'
import { pick as pickWords } from '../../i18n/lang.ts'

/** The calendars in the registry's order, each with the Calendar tab's own name for it. */
const ARTS = ART_IDS.map((id) => ({ id, ...ART_BASE[id].names.calendar }))
const isArt = (v: string | null): v is ArtId => ARTS.some((a) => a.id === v)

type View = 'plain' | 'arts'
const loadView = (): View => (read(KEYS.calendarView) === 'arts' ? 'arts' : 'plain')

export default function CalendarPage() {
  const [view, setViewState] = useState<View>(loadView)
  const setView = (v: View) => {
    setViewState(v)
    write(KEYS.calendarView, v)
  }
  const [art, setArt] = useState<ArtId>(() => {
    const v = read(KEYS.calendarArt)
    return isArt(v) ? v : 'bazi'
  })
  const pick = (a: ArtId) => {
    setArt(a)
    write(KEYS.calendarArt, a)
  }
  usePageArt(view === 'arts' ? art : null)
  const Calendar = ART_CALENDARS[art]
  const [lang] = useLang()
  const family = familyOf(groupOfArt(art))
  // Calendars of the chosen family, culture by culture.
  const inGroup = familyArts(family).map((id) => ARTS.find((a) => a.id === id)!)
  // A tapped day opens its Today-style reading under the calendar's own day
  // detail. Closing it leaves a button to open it again; tapping a day opens it.
  // Page state only: nothing new is saved.
  const [closed, setClosed] = useState(false)
  const heads = useDayHeads(lang)
  const day: CalendarDayHook = {
    onPick: () => setClosed(false),
    panel: (iso) => <DayPanel iso={iso} open={!closed} setOpen={(o) => setClosed(!o)} lang={lang} />,
    mark: heads.mark,
  }
  const pw = pickWords(PLANNER_WORDS, lang)
  const switcher = (
    <div className="plan-view-switch" role="group">
      <button className={`person-chip${view === 'plain' ? ' active' : ''}`} aria-pressed={view === 'plain'} onClick={() => setView('plain')}>
        {pw.viewPlain}
      </button>
      <button className={`person-chip${view === 'arts' ? ' active' : ''}`} aria-pressed={view === 'arts'} onClick={() => setView('arts')}>
        {pw.viewArts}
      </button>
    </div>
  )
  if (view === 'plain')
    return (
      <>
        {switcher}
        <PlainMonth head={heads.head} />
      </>
    )
  return (
    <>
      {switcher}
      <div className="cal-groups">
        <span className="small muted">{pickWords(W, lang).calendarOf}</span>
        {FAMILIES.map((f) => (
          <button key={f.id} className={`person-chip${family.id === f.id ? ' active' : ''}`} style={groupThemeStyle(f.groups[0])} onClick={() => family.id !== f.id && pick(familyArts(f)[0])}>
            {tr(f.name, lang)} <span className="small">{f.native}</span>
          </button>
        ))}
      </div>
      {inGroup.length > 1 && (
        <div className="cal-arts">
          {inGroup.map((a) => (
            <button key={a.id} className={`person-chip${art === a.id ? ' active' : ''}`} style={themeStyle(a.id)} onClick={() => pick(a.id)}>
              {tr(a.name, lang)} <span className="small">{a.native}</span>
            </button>
          ))}
        </div>
      )}
      <div className="art-theme cal-theme" style={themeStyle(art)} data-art={art}>
        <Calendar day={day} />
      </div>
      <p className="small muted cal-split-key">{pickWords(AGREE_WORDS, lang).calendarKey}</p>
    </>
  )
}

/**
 * Every tradition's combined result for each day the page shows: the two-colour corner on the art
 * calendars (days the traditions disagree on) and the badge on "For you, in plain words". Each day is
 * read as the "Your day" panel reads it (the Today tab's purpose, place, hours and arts), for the
 * person in the header, a few days at a time after the calendar is drawn, so the month shows at once
 * and the results follow. A split the user's own tradition settles gets no corner.
 */
function useDayHeads(lang: 'en' | 'th') {
  const who = usePerson()
  const [own] = useTradition()
  const [, bump] = useState(0)
  const person = who?.views ?? null
  const saved = loadToday()
  const place = saved.place === 'birth' && who?.birthPlace ? who.birthPlace : BANGKOK
  const purpose = PURPOSES.find((p) => p.id === saved.purpose) ?? PURPOSES[0]
  const keyOf = (iso: string) => `head|${iso}|${purpose.id}|${place.name}|${saved.waking}|${saved.hidden.join(',')}|${own}|${lang}`
  const cache = memoBy(person, 'dayHeads', () => new Map<string, RowResult | null>())
  const asked: string[] = []
  /** The day's combined result: undefined while it is still being worked out, null when no art has a view. */
  const head = (iso: string): RowResult | null | undefined => {
    const k = keyOf(iso)
    if (!cache.has(k)) {
      asked.push(iso)
      return undefined
    }
    return cache.get(k)
  }
  const mark = (iso: string) => {
    const h = head(iso)
    return h && h.raw === 'split' && !h.settledBy ? 'agree-split' : undefined
  }
  useEffect(() => {
    if (!asked.length) return
    let stop = false
    const todo = [...new Set(asked)]
    const step = () => {
      if (stop) return
      for (const iso of todo.splice(0, 3)) {
        const date = ymdOfIso(iso)
        const arts = artsFor(iso, purpose.id, place, saved.waking, person, lang).filter((a) => !saved.hidden.includes(a.art))
        cache.set(keyOf(iso), arts.length ? dayAgree({ date, iso, weekday: weekdayOf(date), purpose, person, place, daytimeOnly: saved.waking, lang }, arts, { own }).head : null)
      }
      if (todo.length) setTimeout(step, 0)
      else bump((n) => n + 1)
    }
    const t = setTimeout(step, 50)
    return () => {
      stop = true
      clearTimeout(t)
    }
  })
  return { head, mark }
}

const WEEKDAYS: { en: string; th: string }[] = [
  { en: W.en.sunday, th: W.th.sunday },
  { en: W.en.monday, th: W.th.monday },
  { en: W.en.tuesday, th: W.th.tuesday },
  { en: W.en.wednesday, th: W.th.wednesday },
  { en: W.en.thursday, th: W.th.thursday },
  { en: W.en.friday, th: W.th.friday },
  { en: W.en.saturday, th: W.th.saturday },
]
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** A date in full: "Sunday 20 December 2026", or in Thai "วันอาทิตย์ที่ 20 ธันวาคม พ.ศ. 2569". */
function longDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split('-').map(Number)
  const wd = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
  return lang === 'th' ? `วัน${wd.th}ที่ ${d} ${MONTHS_TH[m - 1]} พ.ศ. ${y + 543}` : `${wd.en} ${d} ${MONTHS_EN[m - 1]} ${y}`
}

/** The tapped day's reading, the same one the Today tab gives for today, with a way to close it. */
function DayPanel({ iso, open, setOpen, lang }: { iso: string; open: boolean; setOpen: (open: boolean) => void; lang: Lang }) {
  const when = longDate(iso, lang)
  if (!open)
    return (
      <p className="cal-day-reopen">
        <button className="btn secondary" onClick={() => setOpen(true)}>
          {pickWords(W, lang).showYourDay(when)}
        </button>
      </p>
    )
  return (
    <section className="cal-day-reading card" aria-label={pickWords(W, lang).yourDayWhen(when)}>
      <div className="cal-day-head">
        <h3>
          {pickWords(W, lang).yourDay} <span className="cal-day-date">{when}</span>
        </h3>
        <button className="btn secondary" onClick={() => setOpen(false)}>
          {pickWords(W, lang).close}
        </button>
      </div>
      <p className="small muted">
        {tr(
          {
            en: 'The same reading the Today tab gives, worked out for this day: how good the day is, the good and poor hours in every art, and the lucky colours and numbers.',
            th: 'อ่านแบบเดียวกับแท็บวันนี้ แต่คิดให้วันที่เลือก ว่าวันนั้นดีแค่ไหน ช่วงเวลาไหนดีหรือไม่ดีในแต่ละศาสตร์ และสีกับเลขมงคลของวันนั้น',
          },
          lang,
        )}
      </p>
      <DayReading iso={iso} />
    </section>
  )
}
