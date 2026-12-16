// The day broken into an art's own time slots, as a coloured bar and a list. Labels and notes
// from the plain word sets show their art terms in small grey type (TermText).
import { tr, type Tr, pick } from '../../i18n/lang.ts'
import { WAKING } from '../../core/time/index.ts'
import { hm, wakingSlots, type SlotRating, type TimeSlot } from '../../calendar/gooddays/types.ts'
import { textOf } from '../../calendar/gooddays/term.ts'
import TermText from './TermText.tsx'
import { GOODDAYS_PAGE_WORDS as W } from './words.ts'

const WORD: Record<SlotRating, Tr> = { good: { en: W.en.good, th: W.th.good }, fair: { en: W.en.fair, th: W.th.fair }, poor: { en: W.en.poor, th: W.th.poor } }

/** `now`, in minutes after local midnight, draws a "now" line on the bar and marks the slot it falls in. */
export default function SlotTimeline({ slots, note, waking, now }: { slots?: TimeSlot[]; note?: string; waking: boolean; now?: number }) {
  if (!slots || !slots.length) return note ? (
      <p className="small muted gd-noslots">
        <TermText s={note} />
      </p>
    ) : null
  const shown = waking ? wakingSlots(slots) : slots
  const start = waking ? WAKING.from : 0
  const span = (waking ? WAKING.to : 1440) - start
  return (
    <div className="gd-slots">
      {note && (
        <p className="small muted">
          <TermText s={note} />
        </p>
      )}
      <div className="gd-bar" aria-hidden="true">
        {shown.map((s, i) => (
          <span
            key={i}
            className={`gd-seg ${s.rating}`}
            style={{ left: `${((s.from - start) / span) * 100}%`, width: `${((s.to - s.from) / span) * 100}%` }}
            title={`${hm(s.from)}–${hm(s.to)} ${textOf(s.label)}: ${tr(WORD[s.rating])}`}
          />
        ))}
        {now != null && now >= start && now <= start + span && <span className="gd-now" style={{ left: `${((now - start) / span) * 100}%` }} />}
      </div>
      <div className="gd-bar-scale small muted" aria-hidden="true">
        <span>{hm(start)}</span>
        <span>{hm(start + span / 2)}</span>
        <span>{waking ? hm(WAKING.to) : '24:00'}</span>
      </div>
      <ul className="gd-slot-list small">
        {shown.map((s, i) => (
          <li key={i} className={`${s.rating}${now != null && now >= s.from && now < s.to ? ' now' : ''}`}>
            <span className="gd-slot-time">
              {hm(s.from)}–{s.to >= 1440 ? '24:00' : hm(s.to)}
            </span>
            <span className={`gd-slot-rate ${s.rating}`}>{tr(WORD[s.rating])}</span>
            <span className="gd-slot-label">
              {now != null && now >= s.from && now < s.to && <b className="gd-now-tag">{pick(W).now} </b>}
              <TermText s={s.label} />
            </span>
            {s.use && <span className="gd-slot-use">{tr(s.use)}</span>}
            {s.note && (
              <span className="gd-slot-why muted">
                {pick(W).whyThisRating}
                <TermText s={s.note} />
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
