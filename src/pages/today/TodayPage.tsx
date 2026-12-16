// The Today page: today's verdict from every art, which hours are good or poor,
// and where right now falls, for the person chosen in the header. The reading
// itself is DayReading, which the Calendar tab also shows for a tapped day.
import { DayReading } from './DayReading'
import { usePageArt } from '../../systems/pageTheme'
import { tr } from '../../i18n/lang'

export { DayReading }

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
