import { isoOf, type YMD } from '../../core/time/index.ts'
import { MAX_YEARS, PRESETS } from '../../export/calendar/range.ts'
import type { Lang } from '../../i18n/lang.ts'
import { PRESET_TH, type Options } from './options.ts'
import { EXPORT_PAGE_WORDS as W } from './words.ts'
import { pick } from '../../i18n/lang.ts'

/** The time frame: a preset or two dates, and whose clock the calendar uses. */
export default function TimeFrameFieldset({ opts, update, range, days, noBirthPlace, lang }: { opts: Options; update: (o: Partial<Options>) => void; range: { from: YMD; to: YMD } | null; days: number; noBirthPlace: boolean | undefined; lang: Lang }) {
  const w = pick(W, lang)
  return (
    <fieldset className="export-fs">
      <legend>{w.timeFrame}</legend>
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
          {w.custom}
        </button>
      </div>
      {opts.preset === 'custom' ? (
        <div className="export-dates">
          <label className="small">
            {w.from} <input type="date" value={opts.from} onChange={(e) => update({ from: e.target.value })} />
          </label>
          <label className="small">
            {w.toLabel} <input type="date" value={opts.to} onChange={(e) => update({ to: e.target.value })} />
          </label>
        </div>
      ) : (
        range && (
          <p className="small">
            {isoOf(range.from)} {w.to} {isoOf(range.to)}
          </p>
        )
      )}
      <p className="small muted">
        {w.maxDays(days > 0 ? `${days} day${days === 1 ? '' : 's'}. ` : '', MAX_YEARS, days > 0 ? `${days} วัน ` : '')}
      </p>
      <div className="small">
        {w.timesOnTheCalendar}{' '}
        <label>
          <input type="radio" name="export-place" checked={opts.place === 'birth'} onChange={() => update({ place: 'birth' })} /> {w.theBirthPlace}
        </label>{' '}
        <label>
          <input type="radio" name="export-place" checked={opts.place === 'bangkok'} onChange={() => update({ place: 'bangkok' })} /> {w.bangkok}
        </label>
        {noBirthPlace && <span className="muted"> {w.thisBirthPlaceHas}</span>}
      </div>
    </fieldset>
  )
}
