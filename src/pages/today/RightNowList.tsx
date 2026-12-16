import type { ArtDay } from '../../calendar/gooddays/types.ts'
import { tr, pick } from '../../i18n/lang.ts'
import { GRADE_WORD } from '../../core/tone/index.ts'
import { slotWords } from './plainToday.ts'
import { slotAt } from './today.ts'
import { WORD, artName } from './dayParts.ts'
import { TODAY_PAGE_WORDS as W } from './words.ts'

/** Where right now falls in each art's hours (today only). */
export default function RightNowList({ arts, nowMinute }: { arts: ArtDay[]; nowMinute: number }) {
  return (
      <>
        <h3>{pick(W).rightNowInEach}</h3>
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
                    <span className="small muted">{pick(W).forTheWholeDay}</span>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      </>
  )
}
