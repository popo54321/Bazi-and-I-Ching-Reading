// Today's luck in one line, for the home page: the Today tab's verdict for the
// person chosen in the header, with the same purpose, place, hours and arts the
// Today tab has saved (its "Any important matter" default on a first visit).
import { PURPOSES } from '../../calendar/purposes.ts'
import { combine } from '../../calendar/gooddays/finder.ts'
import { GRADE_WORD } from '../../core/tone/index.ts'
import { BANGKOK } from '../../core/time/index.ts'
import { tr, useLang } from '../../i18n/lang.ts'
import { usePerson } from '../../people/usePerson.ts'
import { artsFor, load } from './dayParts.ts'
import { artDayLine } from './plainToday.ts'
import { nowIn } from './today.ts'
import { useClock } from './useClock.ts'

export default function TodayLine() {
  const who = usePerson()
  const [lang] = useLang()
  const clock = useClock()
  const saved = load()
  const place = saved.place === 'birth' && who?.birthPlace ? who.birthPlace : BANGKOK
  const purpose = PURPOSES.find((p) => p.id === saved.purpose) ?? PURPOSES[0]
  const now = nowIn(place.timeZone, clock)
  const arts = artsFor(now.iso, purpose.id, place, saved.waking, who?.views ?? null, lang).filter((a) => !saved.hidden.includes(a.art))
  const verdict = arts.length ? combine(arts) : null
  if (!verdict) return null
  return (
    <p className="moo-luck">
      <span className={`moo-grade ${verdict.grade.toLowerCase()}`}>{tr(GRADE_WORD[verdict.grade])}</span>{' '}
      {tr(artDayLine(verdict.grade, { en: purpose.en, th: purpose.th }))}
    </p>
  )
}
