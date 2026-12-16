import { personLabel, type Person } from '../../people/people.ts'
import PersonSelect from '../../people/PersonSelect.tsx'
import type { Lang } from '../../i18n/lang.ts'
import { EXPORT_PAGE_WORDS as W } from './words.ts'
import { pick } from '../../i18n/lang.ts'

/** Whose calendar it is, and an optional second person for compatibility. */
export default function PersonFieldset({ mainP, mainIndex, secondP, setSecondId, lang }: { mainP: Person; mainIndex: number; secondP: Person | undefined; setSecondId: (id: string) => void; lang: Lang }) {
  const w = pick(W, lang)
  return (
    <fieldset className="export-fs">
      <legend>{w.person}</legend>
      <p className="small">
        {w.whoseCalendar}<b>{personLabel(mainP, mainIndex, lang)}</b> · {mainP.form.date}
        {mainP.form.timeUnknown ? '' : ` ${mainP.form.time}`} <span className="muted">{w.changeThePersonAt}</span>
      </p>
      <label className="small">
        {w.secondPersonForCompatibility}{' '}
        <PersonSelect value={secondP?.id ?? ''} onChange={setSecondId} lang={lang} exclude={mainP.id} none={w.none} showDate />
      </label>
      {secondP && <p className="small muted">{w.theSecondPersonS}</p>}
    </fieldset>
  )
}
