// Previous month / Next month buttons for every art's calendar, so a person can step through the
// months without opening the Month box each time. "This month" shows only when another month is open.
import { useLang } from '../i18n/lang.ts'
import { shiftMonth, thisMonth, type YearMonth } from './monthShift.ts'
import './calendar.css'

const WORDS = {
  en: { prev: 'Previous month', next: 'Next month', now: 'This month' },
  th: { prev: 'เดือนก่อน', next: 'เดือนถัดไป', now: 'เดือนนี้' },
}

export default function MonthStep({ year, month, onChange }: YearMonth & { onChange: (ym: YearMonth) => void }) {
  const [lang] = useLang()
  const w = WORDS[lang === 'th' ? 'th' : 'en']
  const now = thisMonth()
  const ok = Number.isInteger(year) && Number.isInteger(month)
  return (
    <div className="month-step">
      <button type="button" className="btn secondary" disabled={!ok} onClick={() => onChange(shiftMonth({ year, month }, -1))}>
        ‹ {w.prev}
      </button>
      <button type="button" className="btn secondary" disabled={!ok} onClick={() => onChange(shiftMonth({ year, month }, 1))}>
        {w.next} ›
      </button>
      {(year !== now.year || month !== now.month) && (
        <button type="button" className="btn secondary" onClick={() => onChange(now)}>
          {w.now}
        </button>
      )}
    </div>
  )
}
