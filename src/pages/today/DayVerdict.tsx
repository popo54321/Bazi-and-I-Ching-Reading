import type { Purpose } from '../../calendar/purposes.ts'
import { hm, type TimeSlot } from '../../calendar/gooddays/types.ts'
import type { Grade } from '../../calendar/gooddays/types.ts'
import { tr, type Lang, type Tr } from '../../i18n/lang.ts'
import { thaiList } from '../../i18n/thai.ts'
import type { RowResult } from '../../core/agree/index.ts'
import { AgreeHeadline, type FindNearest } from '../../shared/agree/AgreeBlock.tsx'
import { downloadIcs, toIcs, type IcsEvent } from '../gooddays/ics.ts'
import TodayTimeline from './TodayTimeline.tsx'
import { HOUR_ADVICE, dayAdvice } from './plainToday.ts'
import { WORD, end } from './dayParts.ts'
import { TODAY_PAGE_WORDS as W } from './words.ts'
import { pick as pickWords } from '../../i18n/lang.ts'

interface Props {
  verdict: { grade: Grade }
  /** The combined headline (core/agree) and its sentence. */
  head: RowResult
  sentence: string
  nearest: FindNearest
  lang: Lang
  aim: Tr
  live: boolean
  pick: (today: Tr, other: Tr) => string
  here: TimeSlot | undefined
  next: TimeSlot | undefined
  nowMinute: number
  goodStretches: TimeSlot[]
  events: IcsEvent[]
  iso: string
  purpose: Purpose
  together: TimeSlot[]
  waking: boolean
  minute: number | undefined
}

/** The day overall: the verdict, what to do, right now, the good stretches, the calendar file and the hours of all arts together. */
export default function DayVerdict({ verdict, head, sentence, nearest, lang, aim, live, pick, here, next, nowMinute, goodStretches, events, iso, purpose, together, waking, minute }: Props) {
  return (
      <div className={`today-now card grade-${verdict.grade.toLowerCase()}`}>
        <div className="today-day">
          <AgreeHeadline r={head} sentence={sentence} lang={lang} nearest={nearest} lead={<>{pick({ en: W.en.todayOverall, th: W.th.todayOverall }, { en: W.en.theDayOverall, th: W.th.theDayOverall })} </>} />
        </div>
        <p className="today-advice">{tr(dayAdvice(verdict.grade, aim, live))}</p>
        {here && (
          <div className="today-right-now">
            <span className="today-label">{pickWords(W).rightNow}</span> <span className={`gd-slot-rate ${here.rating}`}>{tr(WORD[here.rating])}</span>{' '}
            <span className="small">
              {hm(here.from)}–{end(here.to)}: {here.label}
            </span>
            <span className="small today-use">{tr(HOUR_ADVICE[here.rating])}</span>
          </div>
        )}
        <div className="small">
          {!live
            ? goodStretches.length
              ? pickWords(W).goodSlot(goodStretches.length === 1 ? 'stretch' : 'stretches', goodStretches.map((s) => `${hm(s.from)}–${end(s.to)}`).join(', '), thaiList(goodStretches.map((s) => `${hm(s.from)}–${end(s.to)} น.`)))
              : pickWords(W).noGoodStretch
            : next
            ? next.from <= nowMinute
              ? pickWords(W).thisIsAGood(end(next.to))
              : pickWords(W).nextGoodStretch(hm(next.from), end(next.to))
            : pickWords(W).noStretchLaterToday}
        </div>
        {events.length > 0 && (
          <div className="small today-ics">
            <button className="btn secondary" onClick={() => downloadIcs(`good-times-${iso}.ics`, toIcs(events, `Good times: ${purpose.en}`))}>
              {pick(
                {
                  en: `Add today’s ${events.length === 1 ? 'good stretch' : `${events.length} good stretches`} to my calendar`,
                  th: events.length === 1 ? 'เพิ่มช่วงดีของวันนี้ลงปฏิทิน' : `เพิ่มช่วงดี ${events.length} ช่วงของวันนี้ลงปฏิทิน`,
                },
                {
                  en: `Add this day’s ${events.length === 1 ? 'good stretch' : `${events.length} good stretches`} to my calendar`,
                  th: events.length === 1 ? 'เพิ่มช่วงดีของวันนั้นลงปฏิทิน' : `เพิ่มช่วงดี ${events.length} ช่วงของวันนั้นลงปฏิทิน`,
                },
              )}
            </button>{' '}
            <span className="muted">{pickWords(W).downloadsACalendarFile}</span>
          </div>
        )}
        <h4>{pickWords(W).allArtsTogetherThrough}</h4>
        <TodayTimeline
          plainLabel
          slots={together}
          waking={waking}
          now={minute}
          note={pickWords(W).stretchHelp}
        />
      </div>
  )
}
