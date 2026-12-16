import type { Purpose } from '../../calendar/purposes'
import { hm, type ArtDay, type TimeSlot } from '../../calendar/gooddays/types'
import type { combine } from '../../calendar/gooddays/finder'
import { tr, type Tr } from '../../i18n/lang'
import { thaiList } from '../../i18n/thai'
import { GRADE_WORD } from '../../core/tone'
import { downloadIcs, toIcs, type IcsEvent } from '../gooddays/ics'
import TodayTimeline from './TodayTimeline'
import { HOUR_ADVICE, dayAdvice } from './plainToday'
import { WORD, end } from './dayParts'

interface Props {
  verdict: NonNullable<ReturnType<typeof combine>>
  arts: ArtDay[]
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
export default function DayVerdict({ verdict, arts, aim, live, pick, here, next, nowMinute, goodStretches, events, iso, purpose, together, waking, minute }: Props) {
  return (
      <div className={`today-now card grade-${verdict.grade.toLowerCase()}`}>
        <div className="today-day">
          {pick({ en: 'Today overall:', th: 'ภาพรวมวันนี้:' }, { en: 'The day overall:', th: 'ภาพรวมของวัน:' })} <span className={`grade ${verdict.grade.toLowerCase()}`}>{tr(GRADE_WORD[verdict.grade])}</span>{' '}
          <span className="small muted">
            {tr({
              en: `${verdict.agree} of ${arts.length} arts say good${verdict.against ? `, ${verdict.against} say avoid` : ''}`,
              th: `${verdict.agree} จาก ${arts.length} ศาสตร์บอกว่าดี${verdict.against ? ` ${verdict.against} ศาสตร์บอกให้เลี่ยง` : ''}`,
            })}
          </span>
        </div>
        <p className="today-advice">{tr(dayAdvice(verdict.grade, aim, live))}</p>
        {here && (
          <div className="today-right-now">
            <span className="today-label">{tr({ en: 'Right now', th: 'ตอนนี้' })}</span> <span className={`gd-slot-rate ${here.rating}`}>{tr(WORD[here.rating])}</span>{' '}
            <span className="small">
              {hm(here.from)}–{end(here.to)}: {here.label}
            </span>
            <span className="small today-use">{tr(HOUR_ADVICE[here.rating])}</span>
          </div>
        )}
        <div className="small">
          {!live
            ? goodStretches.length
              ? tr({
                  en: `Good ${goodStretches.length === 1 ? 'stretch' : 'stretches'}: ${goodStretches.map((s) => `${hm(s.from)}–${end(s.to)}`).join(', ')}.`,
                  th: `ช่วงดี: ${thaiList(goodStretches.map((s) => `${hm(s.from)}–${end(s.to)} น.`))}`,
                })
              : tr({
                  en: 'No stretch of this day is good across the arts. The Good days tab can find a better day.',
                  th: 'วันนั้นไม่มีช่วงไหนที่ศาสตร์ส่วนใหญ่ว่าดี หาวันที่ดีกว่าได้ที่แท็บวันดี',
                })
            : next
            ? next.from <= nowMinute
              ? tr({ en: `This is a good stretch, until ${end(next.to)}.`, th: `ตอนนี้อยู่ในช่วงดี ไปจนถึง ${end(next.to)} น.` })
              : tr({ en: `Next good stretch: ${hm(next.from)}–${end(next.to)}.`, th: `ช่วงดีถัดไป: ${hm(next.from)}–${end(next.to)} น.` })
            : tr({
                en: 'No stretch later today is good across the arts. The Good days tab can look further ahead.',
                th: 'ที่เหลือของวันนี้ไม่มีช่วงไหนที่ศาสตร์ส่วนใหญ่ว่าดี ดูวันข้างหน้าได้ที่แท็บวันดี',
              })}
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
            <span className="muted">{tr({ en: 'Downloads a calendar file (.ics) that a phone calendar can open.', th: 'ดาวน์โหลดไฟล์ปฏิทิน (.ics) ที่เปิดในปฏิทินมือถือได้' })}</span>
          </div>
        )}
        <h4>{tr({ en: 'All arts together through the day', th: 'ทุกศาสตร์รวมกันตลอดวัน' })}</h4>
        <TodayTimeline
          plainLabel
          slots={together}
          waking={waking}
          now={minute}
          note={tr({ en: 'Each stretch counts the arts that rate it good, less those that rate it poor.', th: 'แต่ละช่วงนับศาสตร์ที่ให้ดี แล้วหักศาสตร์ที่ให้ไม่ดีออก' })}
        />
      </div>
  )
}
