import type { Include } from '../../export/calendar/document.ts'
import type { Lang } from '../../i18n/lang.ts'
import { PurposeOptions } from '../gooddays/PurposeOptions.tsx'
import { EXPORT_PAGE_WORDS as W } from './words.ts'
import { pick } from '../../i18n/lang.ts'

/** What goes in the document: chart data, readings, periods, days and Good days verdicts. */
export default function IncludeFieldset({ include, setInclude, lang }: { include: Include; setInclude: (i: Partial<Include>) => void; lang: Lang }) {
  const w = pick(W, lang)
  return (
    <fieldset className="export-fs">
      <legend>{w.include}</legend>
      <div className="export-includes small">
        <label>
          <input type="checkbox" checked={include.profile} onChange={(e) => setInclude({ profile: e.target.checked })} /> {w.profileChartDataFor}
        </label>
        <label>
          <input type="checkbox" checked={include.reading} onChange={(e) => setInclude({ reading: e.target.checked })} /> {w.profileReadingForEach}
        </label>
        <label>
          <input type="checkbox" checked={include.periods} onChange={(e) => setInclude({ periods: e.target.checked })} /> {w.periodsInTheRange}
        </label>
        <label>
          <input type="checkbox" checked={include.days} onChange={(e) => setInclude({ days: e.target.checked })} /> {w.dayByDayCalendar}
        </label>
        <label>
          <input type="checkbox" checked={include.goodDays !== null} onChange={(e) => setInclude({ goodDays: e.target.checked ? 'any' : null })} /> {w.goodDaysVerdictsFor}{' '}
          <select value={include.goodDays ?? 'any'} disabled={include.goodDays === null} onChange={(e) => setInclude({ goodDays: e.target.value })}>
            <PurposeOptions thai={false} />
          </select>
        </label>
      </div>
    </fieldset>
  )
}
