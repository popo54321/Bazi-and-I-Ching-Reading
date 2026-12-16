import { useState } from 'react'
import { ART_NAMES, type ArtDay } from '../../calendar/gooddays/types'
import { tr, type Tr } from '../../i18n/lang'
import { GRADE_WORD } from '../../core/tone'
import TodayTimeline from './TodayTimeline'
import { artDayLine, splitBest } from './plainToday'
import { artName } from './dayParts'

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
          {tr({ en: 'Best time:', th: 'เวลาดีที่สุด:' })} {best.times}
          {best.detail && <span className="today-term">{best.detail}</span>}
        </div>
      )}
      {hasSlots ? (
        <TodayTimeline slots={a.slots} waking={waking} now={now} />
      ) : (
        <p className="small muted gd-noslots">{tr({ en: 'This art reads the whole day, not single hours.', th: 'ศาสตร์นี้ดูทั้งวัน ไม่ได้แบ่งเป็นชั่วโมง' })}</p>
      )}
      <button className="link-btn small" onClick={() => setOpen(!open)}>
        {open ? tr({ en: 'Hide the reasons', th: 'ซ่อนเหตุผล' }) : tr({ en: 'Why this rating?', th: 'ทำไมได้คะแนนนี้' })}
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
