import type { ArtDay } from '../../calendar/gooddays/types'
import { tr } from '../../i18n/lang'
import { GRADE_WORD } from '../../core/tone'
import { slotWords } from './plainToday'
import { slotAt } from './today'
import { WORD, artName } from './dayParts'

/** Where right now falls in each art's hours (today only). */
export default function RightNowList({ arts, nowMinute }: { arts: ArtDay[]; nowMinute: number }) {
  return (
      <>
        <h3>{tr({ en: 'Right now in each art', th: 'ตอนนี้ในแต่ละศาสตร์' })}</h3>
        <ul className="today-arts">
          {arts.map((a) => {
            const s = slotAt(a.slots, nowMinute)
            const w = s ? slotWords(s) : null
            return (
              <li key={a.art}>
                <span className="today-art-name">{artName(a.art)}</span>
                {s ? (
                  <>
                    <span className={`gd-slot-rate ${s.rating}`}>{tr(WORD[s.rating])}</span>
                    <span className="small">
                      <b>{w!.lead}</b>
                      {w!.term && <span className="today-term">{w!.term}</span>}
                    </span>
                  </>
                ) : (
                  <>
                    <span className={`grade ${a.grade.toLowerCase()}`}>{tr(GRADE_WORD[a.grade])}</span>
                    <span className="small muted">{tr({ en: 'for the whole day; this art has no hours', th: 'ทั้งวัน ศาสตร์นี้ไม่ได้แบ่งเป็นชั่วโมง' })}</span>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      </>
  )
}
