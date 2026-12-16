import { useState } from 'react'
import { CalendarView } from './CalendarView'
import ThaiCalendar from '../systems/thai/ThaiCalendar'
import WesternCalendar from '../systems/western/WesternCalendar'
import NineStarCalendar from '../systems/ninestar/NineStarCalendar'
import SajuCalendar from '../systems/saju/SajuCalendar'
import NumerologyCalendar from '../systems/numerology/NumerologyCalendar'
import FlyingStarsCalendar from '../systems/flyingstars/FlyingStarsCalendar'
import ZiweiCalendar from '../systems/ziwei/ZiweiCalendar'
import VedicCalendar from '../systems/vedic/VedicCalendar'
import { FAMILIES, familyArts, familyOf, groupOfArt } from '../systems/groups'
import { tr } from '../i18n/lang'
import { groupThemeStyle, themeStyle } from '../systems/themes'
import { usePageArt } from '../systems/pageTheme'
import '../systems/thai/thai.css'
import '../systems/themes.css'
import '../people/people.css'

const ARTS = [
  { id: 'bazi', name: 'Chinese almanac', native: '萬年曆' },
  { id: 'thai', name: 'Thai', native: 'ปฏิทินไทย' },
  { id: 'western', name: 'Western', native: '☉ ☽' },
  { id: 'ninestar', name: 'Japanese', native: '九星 六曜' },
  { id: 'saju', name: 'Korean', native: '만세력' },
  { id: 'numerology', name: 'Numerology', native: '1–9' },
  { id: 'flyingstars', name: 'Feng shui', native: '玄空飛星' },
  { id: 'ziwei', name: 'Zi Wei', native: '紫微' },
  { id: 'vedic', name: 'Hindu', native: 'पञ्चाङ्ग' },
] as const
type Art = (typeof ARTS)[number]['id']
const KEY = 'bazi.calendarArt'
const isArt = (v: string | null): v is Art => ARTS.some((a) => a.id === v)

export default function CalendarPage() {
  const [art, setArt] = useState<Art>(() => {
    const v = globalThis.localStorage?.getItem(KEY) ?? null
    return isArt(v) ? v : 'bazi'
  })
  const pick = (a: Art) => {
    setArt(a)
    localStorage.setItem(KEY, a)
  }
  usePageArt(art)
  const family = familyOf(groupOfArt(art))
  // Calendars of the chosen family, culture by culture.
  const inGroup = familyArts(family).map((id) => ARTS.find((a) => a.id === id)!)
  return (
    <>
      <div className="cal-groups">
        <span className="small muted">Calendar of:</span>
        {FAMILIES.map((f) => (
          <button key={f.id} className={`person-chip${family.id === f.id ? ' active' : ''}`} style={groupThemeStyle(f.groups[0])} onClick={() => family.id !== f.id && pick(familyArts(f)[0] as Art)}>
            {tr(f.name)} <span className="small">{f.native}</span>
          </button>
        ))}
      </div>
      {inGroup.length > 1 && (
        <div className="cal-arts">
          {inGroup.map((a) => (
            <button key={a.id} className={`person-chip${art === a.id ? ' active' : ''}`} style={themeStyle(a.id)} onClick={() => pick(a.id)}>
              {a.name} <span className="small">{a.native}</span>
            </button>
          ))}
        </div>
      )}
      <div className="art-theme cal-theme" style={themeStyle(art)} data-art={art}>
        {art === 'bazi' && <CalendarView />}
        {art === 'thai' && <ThaiCalendar />}
        {art === 'western' && <WesternCalendar />}
        {art === 'ninestar' && <NineStarCalendar />}
        {art === 'saju' && <SajuCalendar />}
        {art === 'numerology' && <NumerologyCalendar />}
        {art === 'flyingstars' && <FlyingStarsCalendar />}
        {art === 'ziwei' && <ZiweiCalendar />}
        {art === 'vedic' && <VedicCalendar />}
      </div>
    </>
  )
}
