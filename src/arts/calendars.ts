// Each art's calendar on the Calendar tab, kept apart from registry.ts (no React
// there) and from views.ts (the Readings page's parts).
import { CalendarView } from '../calendar/CalendarView'
import ThaiCalendar from '../systems/thai/ThaiCalendar'
import WesternCalendar from '../systems/western/WesternCalendar'
import NineStarCalendar from '../systems/ninestar/NineStarCalendar'
import SajuCalendar from '../systems/saju/SajuCalendar'
import NumerologyCalendar from '../systems/numerology/NumerologyCalendar'
import FlyingStarsCalendar from '../systems/flyingstars/FlyingStarsCalendar'
import ZiweiCalendar from '../systems/ziwei/ZiweiCalendar'
import VedicCalendar from '../systems/vedic/VedicCalendar'
import type { ArtCalendar, ArtId } from './types'

export const ART_CALENDARS: Record<ArtId, ArtCalendar> = {
  bazi: CalendarView,
  thai: ThaiCalendar,
  western: WesternCalendar,
  ninestar: NineStarCalendar,
  saju: SajuCalendar,
  numerology: NumerologyCalendar,
  flyingstars: FlyingStarsCalendar,
  ziwei: ZiweiCalendar,
  vedic: VedicCalendar,
}
