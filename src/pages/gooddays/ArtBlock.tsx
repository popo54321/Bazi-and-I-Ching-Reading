import { useState } from 'react'
import { ART_NAMES, type ArtDay } from '../../calendar/gooddays/types'
import { tr, type Lang } from '../../i18n/lang'
import AlmanacDetails from './AlmanacDetails'
import { artInGroup, gradeWord } from './choices'
import SlotTimeline from './SlotTimeline'
import TermText from './TermText'

/** One art's verdict on a day: best time, the hours, its reasons and, for the almanac, its full details. */
export default function ArtBlock({ a, iso, showName, waking, lang }: { a: ArtDay; iso: string; showName: boolean; waking: boolean; lang: Lang }) {
  const [open, setOpen] = useState(false)
  const al = a.almanac
  return (
    <div className="gd-art">
      {showName && (
        <div className="gd-art-head">
          <b>{artInGroup(a.art, lang)}</b> <span className="small muted">{ART_NAMES[a.art].native}</span>{' '}
          <span className={`grade ${a.grade.toLowerCase()}`}>{gradeWord(a.grade, lang)}</span>
        </div>
      )}
      {a.best && (
        <div className="small">
          {tr({ en: 'Best time: ', th: 'เวลาดีที่สุด: ' }, lang)}
          <TermText s={a.best} />
        </div>
      )}
      <SlotTimeline slots={a.slots} note={a.slotsNote} waking={waking} />
      <ul className="small">
        {a.reasons.map((r) => (
          <li key={r} className="harmony">
            <TermText s={r} />
          </li>
        ))}
        {a.warnings.map((r) => (
          <li key={r} className="tension">
            <TermText s={r} />
          </li>
        ))}
      </ul>
      {al && (
        <>
          <button className="link-btn small" onClick={() => setOpen(!open)}>
            {open
              ? tr({ en: 'Hide the almanac details', th: 'ซ่อนรายละเอียดปฏิทินจีน' }, lang)
              : tr({ en: 'Details: the full Chinese almanac for this day', th: 'รายละเอียด: ปฏิทินจีนเต็มของวันนี้' }, lang)}
          </button>
          {open && <AlmanacDetails al={al} iso={iso} lang={lang} />}
        </>
      )}
    </div>
  )
}
