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
import '../systems/thai/thai.css'
import '../people/people.css'

const ARTS = [
  { id: 'bazi', name: 'Chinese', native: '萬年曆' },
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

export default function CalendarPage() {
  const [art, setArt] = useState<Art>(() => (localStorage.getItem(KEY) as Art) || 'bazi')
  const pick = (a: Art) => {
    setArt(a)
    localStorage.setItem(KEY, a)
  }
  return (
    <>
      <div className="art-pills">
        <span className="small muted">Calendar of:</span>
        {ARTS.map((a) => (
          <button key={a.id} className={`person-chip${art === a.id ? ' active' : ''}`} onClick={() => pick(a.id)}>
            {a.name} <span className="small">{a.native}</span>
          </button>
        ))}
      </div>
      {art === 'bazi' && <CalendarView />}
      {art === 'thai' && <ThaiCalendar />}
      {art === 'western' && <WesternCalendar />}
      {art === 'ninestar' && <NineStarCalendar />}
      {art === 'saju' && <SajuCalendar />}
      {art === 'numerology' && <NumerologyCalendar />}
      {art === 'flyingstars' && <FlyingStarsCalendar />}
      {art === 'ziwei' && <ZiweiCalendar />}
      {art === 'vedic' && <VedicCalendar />}
    </>
  )
}
