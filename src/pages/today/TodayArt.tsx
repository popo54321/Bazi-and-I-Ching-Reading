import { useState } from 'react'
import { ART_NAMES, type ArtDay } from '../../calendar/gooddays/types.ts'
import { tr, type Tr, pick } from '../../i18n/lang.ts'
import { GRADE_WORD } from '../../core/tone/index.ts'
import TodayTimeline from './TodayTimeline.tsx'
import { artDayLine, splitBest } from './plainToday.ts'
import { artName } from './dayParts.ts'
import { TODAY_PAGE_WORDS as W } from './words.ts'

/** One art through the day: its verdict, best time, hours and, opened, its reasons. */
export default function TodayArt({ a, aim, waking, now, today }: { a: ArtDay; aim: Tr; waking: boolean; now?: number; today: boolean }) {
  const [open, setOpen] = useState(false)
  const best = a.best ? splitBest(a.best) : null
  const hasSlots = !!a.slots?.length
  return (
    <div className="gd-art">
      <div className="gd-art-head">
        <b>{artName(a.art)}</b> <span className="today-term">{ART_NAMES[a.art].native}</span>{' '}
        <span className={`grade ${a.grade.toLowerCase()}`}>{tr(GRADE_WORD[a.grade])}</span>
      </div>
      <div className="small">{tr(artDayLine(a.grade, aim, today))}</div>
      {best && (
        <div className="small">
          {pick(W).bestTime} {best.times}
          {best.detail && <span className="today-term">{best.detail}</span>}
        </div>
      )}
      {hasSlots ? (
        <TodayTimeline slots={a.slots} waking={waking} now={now} />
      ) : (
        <p className="small muted gd-noslots">{pick(W).thisArtReadsThe}</p>
      )}
      <button className="link-btn small" onClick={() => setOpen(!open)}>
        {open ? pick(W).hideTheReasons : pick(W).whyThisRating2}
      </button>
      {open && (
        <div className="today-term">
          {a.slotsNote && <p>{a.slotsNote}</p>}
          <ul>
            {a.reasons.map((r) => (
              <li key={r} className="harmony">
                {r}
              </li>
            ))}
            {a.warnings.map((r) => (
              <li key={r} className="tension">
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
