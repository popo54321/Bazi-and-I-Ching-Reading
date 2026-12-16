import { tFor } from '../../core/text'
import { isoOf, type YMD } from '../../core/time'
import { MAX_DAYS, PRESETS } from '../../export/calendar/range'
import type { Lang } from '../../i18n/lang'
import { PRESET_TH, type Options } from './options'

/** The time frame: a preset or two dates, and whose clock the calendar uses. */
export default function TimeFrameFieldset({ opts, update, range, days, noBirthPlace, lang }: { opts: Options; update: (o: Partial<Options>) => void; range: { from: YMD; to: YMD } | null; days: number; noBirthPlace: boolean | undefined; lang: Lang }) {
  const t = tFor(lang)
  return (
    <fieldset className="export-fs">
      <legend>{t('Time frame', 'ช่วงเวลา')}</legend>
      <div className="export-shortcuts">
        {PRESETS.map((p) => (
          <button key={p.id} type="button" className={`person-chip${opts.preset === p.id ? ' active' : ''}`} onClick={() => update({ preset: p.id })}>
            {lang === 'th' ? PRESET_TH[p.id] : p.label}
          </button>
        ))}
        <button
          type="button"
          className={`person-chip${opts.preset === 'custom' ? ' active' : ''}`}
          onClick={() => update({ preset: 'custom', ...(range ? { from: isoOf(range.from), to: isoOf(range.to) } : {}) })}
        >
          {t('Custom', 'กำหนดเอง')}
        </button>
      </div>
      {opts.preset === 'custom' ? (
        <div className="export-dates">
          <label className="small">
            {t('From', 'ตั้งแต่')} <input type="date" value={opts.from} onChange={(e) => update({ from: e.target.value })} />
          </label>
          <label className="small">
            {t('To', 'ถึง')} <input type="date" value={opts.to} onChange={(e) => update({ to: e.target.value })} />
          </label>
        </div>
      ) : (
        range && (
          <p className="small">
            {isoOf(range.from)} {t('to', 'ถึง')} {isoOf(range.to)}
          </p>
        )
      )}
      <p className="small muted">
        {t(`${days > 0 ? `${days} day${days === 1 ? '' : 's'}. ` : ''}Up to ${MAX_DAYS} days at a time.`, `${days > 0 ? `${days} วัน ` : ''}ทำได้ครั้งละไม่เกิน ${MAX_DAYS} วัน`)}
      </p>
      <div className="small">
        {t('Times on the calendar for', 'เวลาในปฏิทินคิดตาม')}{' '}
        <label>
          <input type="radio" name="export-place" checked={opts.place === 'birth'} onChange={() => update({ place: 'birth' })} /> {t('the birth place', 'สถานที่เกิด')}
        </label>{' '}
        <label>
          <input type="radio" name="export-place" checked={opts.place === 'bangkok'} onChange={() => update({ place: 'bangkok' })} /> {t('Bangkok', 'กรุงเทพฯ')}
        </label>
        {noBirthPlace && <span className="muted"> {t('(this birth place has no coordinates, so Bangkok is used)', '(สถานที่เกิดนี้ไม่มีพิกัด จึงใช้กรุงเทพฯ แทน)')}</span>}
      </div>
    </fieldset>
  )
}
