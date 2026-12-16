// The day's hours on the Today page, as a coloured bar and a list. It draws
// the same bar as the Good days SlotTimeline, but each hour leads with what it
// is good for in plain words; the art's own name for the hour (戊午 Horse hour,
// Abhijit muhurta and the like) and its reasons sit in small grey type.
import { tr, type Tr, pick } from '../../i18n/lang.ts'
import { WAKING } from '../../core/time/index.ts'
import { hm, wakingSlots, type SlotRating, type TimeSlot } from '../../calendar/gooddays/types.ts'
import { slotWords } from './plainToday.ts'
import { TODAY_PAGE_WORDS as W } from './words.ts'
import { AGREE_WORDS } from '../../core/agree/index.ts'
import '../../shared/agree/agree.css'

const WORD: Record<SlotRating, Tr> = { good: { en: W.en.good, th: W.th.good }, fair: { en: W.en.fair, th: W.th.fair }, poor: { en: W.en.poor, th: W.th.poor } }
const end = (m: number) => (m >= 1440 ? '24:00' : hm(m))

/** `plainLabel` marks slots whose labels are already everyday words. */
export default function TodayTimeline({ slots, note, waking, now, plainLabel = false }: { slots?: TimeSlot[]; note?: string; waking: boolean; now?: number; plainLabel?: boolean }) {
  if (!slots || !slots.length) return note ? <p className="small muted gd-noslots">{note}</p> : null
  const shown = waking ? wakingSlots(slots) : slots
  const start = waking ? WAKING.from : 0
  const span = (waking ? WAKING.to : 1440) - start
  return (
    <div className="gd-slots">
      {note && <p className="small muted">{note}</p>}
      <div className="gd-bar" aria-hidden="true">
        {shown.map((s, i) => (
          <span
            key={i}
            className={`gd-seg ${s.rating}${s.split ? ' split' : ''}`}
            style={{ left: `${((s.from - start) / span) * 100}%`, width: `${((s.to - s.from) / span) * 100}%` }}
            title={`${hm(s.from)}–${end(s.to)} ${tr(WORD[s.rating])}: ${slotWords(s, plainLabel).lead}`}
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
        {shown.map((s, i) => {
          const isNow = now != null && now >= s.from && now < s.to
          const w = slotWords(s, plainLabel)
          return (
            <li key={i} className={`${s.rating}${isNow ? ' now' : ''}${s.split ? ' split' : ''}`}>
              <span className="gd-slot-time">
                {hm(s.from)}–{end(s.to)}
              </span>
              <span className={`gd-slot-rate ${s.rating}`}>{tr(WORD[s.rating])}</span>
              <span className="gd-slot-label">
                {isNow && <b className="gd-now-tag">{pick(W).now} </b>}
                {w.lead}
                {s.split && <span className="agree-split-tag"> ({pick(AGREE_WORDS).splitHour})</span>}
              </span>
              {w.term && <span className="today-term">{w.term}</span>}
              {s.note && (
                <span className="gd-slot-why today-term">
                  {pick(W).whyThisRatingLead}
                  {s.note}
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
