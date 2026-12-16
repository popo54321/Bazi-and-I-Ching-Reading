import { tFor } from '../../core/text'
import type { Include } from '../../export/calendar/document'
import type { Lang } from '../../i18n/lang'
import { PurposeOptions } from '../gooddays/PurposeOptions'

/** What goes in the document: chart data, readings, periods, days and Good days verdicts. */
export default function IncludeFieldset({ include, setInclude, lang }: { include: Include; setInclude: (i: Partial<Include>) => void; lang: Lang }) {
  const t = tFor(lang)
  return (
    <fieldset className="export-fs">
      <legend>{t('Include', 'สิ่งที่ใส่')}</legend>
      <div className="export-includes small">
        <label>
          <input type="checkbox" checked={include.profile} onChange={(e) => setInclude({ profile: e.target.checked })} /> {t('Profile chart data for each art', 'ข้อมูลผังดวงของแต่ละศาสตร์')}
        </label>
        <label>
          <input type="checkbox" checked={include.reading} onChange={(e) => setInclude({ reading: e.target.checked })} /> {t('Profile reading for each art (long)', 'คำทำนายพื้นดวงของแต่ละศาสตร์ (ยาว)')}
        </label>
        <label>
          <input type="checkbox" checked={include.periods} onChange={(e) => setInclude({ periods: e.target.checked })} /> {t('Periods in the range (luck pillars, years, months, dashas)', 'ช่วงดวงในระยะนี้ (วัยจร ปี เดือน และทศา)')}
        </label>
        <label>
          <input type="checkbox" checked={include.days} onChange={(e) => setInclude({ days: e.target.checked })} /> {t('Day-by-day calendar', 'ปฏิทินรายวัน')}
        </label>
        <label>
          <input type="checkbox" checked={include.goodDays !== null} onChange={(e) => setInclude({ goodDays: e.target.checked ? 'any' : null })} /> {t('Good days verdicts for', 'ผลวันดีสำหรับ')}{' '}
          <select value={include.goodDays ?? 'any'} disabled={include.goodDays === null} onChange={(e) => setInclude({ goodDays: e.target.value })}>
            <PurposeOptions thai={false} />
          </select>
        </label>
      </div>
    </fieldset>
  )
}
