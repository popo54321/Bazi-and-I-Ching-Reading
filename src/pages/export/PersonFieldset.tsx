import { personLabel, type Person } from '../../people/people'
import PersonSelect from '../../people/PersonSelect'
import { tFor } from '../../core/text'
import type { Lang } from '../../i18n/lang'

/** Whose calendar it is, and an optional second person for compatibility. */
export default function PersonFieldset({ mainP, mainIndex, secondP, setSecondId, lang }: { mainP: Person; mainIndex: number; secondP: Person | undefined; setSecondId: (id: string) => void; lang: Lang }) {
  const t = tFor(lang)
  return (
    <fieldset className="export-fs">
      <legend>{t('Person', 'บุคคล')}</legend>
      <p className="small">
        {t('Whose calendar: ', 'ปฏิทินของ ')}<b>{personLabel(mainP, mainIndex, lang)}</b> · {mainP.form.date}
        {mainP.form.timeUnknown ? '' : ` ${mainP.form.time}`} <span className="muted">{t('(change the person at the top of the page)', '(เปลี่ยนคนได้ที่ด้านบนของหน้า)')}</span>
      </p>
      <label className="small">
        {t('Second person, for compatibility (optional)', 'คนที่สอง สำหรับดูดวงสมพงษ์ (ไม่ใส่ก็ได้)')}{' '}
        <PersonSelect value={secondP?.id ?? ''} onChange={setSecondId} lang={lang} exclude={mainP.id} none={t('None', 'ไม่มี')} showDate />
      </label>
      {secondP && <p className="small muted">{t("The second person's birth details, profiles and periods are added. Day-by-day lines are for the first person only.", 'เพิ่มข้อมูลเกิด ข้อมูลดวง และช่วงดวงของคนที่สองด้วย ส่วนบรรทัดรายวันเป็นของคนแรกเท่านั้น')}</p>}
    </fieldset>
  )
}
