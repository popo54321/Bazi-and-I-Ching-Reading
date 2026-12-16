import { useState } from 'react'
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
import '../../arts/thai/thai.css'
import '../../systems/themes.css'
import '../../people/people.css'
import '../today/today.css'
import { CALENDAR_PAGE_WORDS as W } from './words.ts'
import { pick as pickWords } from '../../i18n/lang.ts'

/** The calendars in the registry's order, each with the Calendar tab's own name for it. */
const ARTS = ART_IDS.map((id) => ({ id, ...ART_BASE[id].names.calendar }))
const isArt = (v: string | null): v is ArtId => ARTS.some((a) => a.id === v)

export default function CalendarPage() {
  const [art, setArt] = useState<ArtId>(() => {
    const v = read(KEYS.calendarArt)
    return isArt(v) ? v : 'bazi'
  })
  const pick = (a: ArtId) => {
    setArt(a)
    write(KEYS.calendarArt, a)
  }
  usePageArt(art)
  const Calendar = ART_CALENDARS[art]
  const [lang] = useLang()
  const family = familyOf(groupOfArt(art))
  // Calendars of the chosen family, culture by culture.
  const inGroup = familyArts(family).map((id) => ARTS.find((a) => a.id === id)!)
  // A tapped day opens its Today-style reading under the calendar's own day
  // detail. Closing it leaves a button to open it again; tapping a day opens it.
  // Page state only: nothing new is saved.
  const [closed, setClosed] = useState(false)
  const day: CalendarDayHook = {
    onPick: () => setClosed(false),
    panel: (iso) => <DayPanel iso={iso} open={!closed} setOpen={(o) => setClosed(!o)} lang={lang} />,
  }
  return (
    <>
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
    </>
  )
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
