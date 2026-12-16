import type { ArtId } from '../../arts/types.ts'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { Lang } from '../../i18n/lang.ts'
import type { PersonView } from '../../people/usePerson.ts'
import { MAX_ALL, MAX_ONE } from './choices.ts'
import { GOODDAYS_PAGE_WORDS as W } from './words.ts'
import { pick } from '../../i18n/lang.ts'

/** Notes on the search: the longest range, and what is left out without a chart or a birth time. */
export default function SearchNotes({ days, max, all, who, useChart, person, noZiwei, arts, lang }: { days: number; max: number; all: boolean; who: PersonView | null; useChart: boolean; person: GdPerson | null; noZiwei: boolean; arts: ArtId[]; lang: Lang }) {
  const w = pick(W, lang)
  return (
    <>
      {days > max && (
        <p className="small">
          {all
            ? w.allArtsTogetherSearches(MAX_ALL)
            : w.searchesUpToDays(MAX_ONE)}
        </p>
      )}
      {!who && (
        <p className="small">
          {w.enterBirthDetailsOn}
        </p>
      )}
      {who && useChart && !who.isMe && (
        <p className="small muted">{w.noOneIsMarked}</p>
      )}
      {!person && (
        <p className="small muted">
          {w.withoutAChartThe}
        </p>
      )}
      {noZiwei && arts.includes('ziwei') && (
        <p className="small muted">{w.ziWeiNeedsA}</p>
      )}
    </>
  )
}
