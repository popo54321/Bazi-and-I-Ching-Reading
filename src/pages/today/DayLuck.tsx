import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { YMD } from '../../core/time/index.ts'
import { type Tr } from '../../i18n/lang.ts'
import { dayLuck } from '../../lucky/forPerson.ts'
import { LuckList } from '../../lucky/LuckView.tsx'
import { TODAY_PAGE_WORDS as W } from './words.ts'
import { pick as pickWords } from '../../i18n/lang.ts'

/** Lucky colours and numbers for the day, for the person or in general. */
export default function DayLuck({ pick, person, whoName, date, weekday }: { pick: (today: Tr, other: Tr) => string; person: GdPerson | null; whoName: string | undefined; date: YMD; weekday: number }) {
  return (
    <details className="today-luck" open>
      <summary>
        <h3>{pick({ en: W.en.luckyColoursAndNumbers, th: W.th.luckyColoursAndNumbers }, { en: W.en.luckyColoursAndNumbers2, th: W.th.luckyColoursAndNumbers2 })}</h3>
      </summary>
      <p className="small">
        {person
          ? pick(
              { en: W.en.workedOutForEach(whoName ?? 'you', whoName ?? 'คุณ'), th: W.th.workedOutForEach(whoName ?? 'you', whoName ?? 'คุณ') },
              { en: W.en.workedOutForEach2(whoName ?? 'you', whoName ?? 'คุณ'), th: W.th.workedOutForEach2(whoName ?? 'you', whoName ?? 'คุณ') },
            )
          : pick(
              { en: W.en.noOneIsChosen, th: W.th.noOneIsChosen },
              { en: W.en.noOneIsChosen2, th: W.th.noOneIsChosen2 },
            )}
      </p>
      <LuckList list={dayLuck(date, weekday, person)} />
      <p className="small muted">
        {pickWords(W).yourLifelongLuckyColours}
      </p>
    </details>
  )
}
