import { useState } from 'react'
import { ART_BASE, ART_IDS } from '../arts/registry'
import { ART_CALENDARS } from '../arts/calendars'
import type { ArtId } from '../arts/types'
import { FAMILIES, familyArts, familyOf, groupOfArt } from '../systems/groups'
import { tr, useLang } from '../i18n/lang'
import { groupThemeStyle, themeStyle } from '../systems/themes'
import { usePageArt } from '../systems/pageTheme'
import { KEYS, read, write } from '../core/store'
import '../systems/thai/thai.css'
import '../systems/themes.css'
import '../people/people.css'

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
  return (
    <>
      <div className="cal-groups">
        <span className="small muted">{tr({ en: 'Calendar of:', th: 'ปฏิทินแบบ:' }, lang)}</span>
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
        <Calendar />
      </div>
    </>
  )
}
