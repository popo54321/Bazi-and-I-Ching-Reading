import type { DayResult } from '../../calendar/gooddays/finder.ts'
import { tFor } from '../../core/text/index.ts'
import type { Lang } from '../../i18n/lang.ts'
import type { EventShape } from './calendarFile.ts'
import { GOODDAYS_PAGE_WORDS as W } from './words.ts'
import { pick } from '../../i18n/lang.ts'

/** Downloading the ticked days, or the best ten, as a calendar file. */
export default function CalendarFileCard({ shape, setShape, tickedDays, ranked, save, all, lang }: { shape: EventShape; setShape: (s: EventShape) => void; tickedDays: DayResult[]; ranked: DayResult[]; save: (list: DayResult[]) => void; all: boolean; lang: Lang }) {
  const T = tFor(lang)
  const w = pick(W, lang)
  return (
    <div className="card gd-ics small">
      <b>{w.addToYourPhone}</b> {w.tickTheDaysYou}
      <div className="gd-ics-row">
        <label>
          {w.eachEventCovers}{' '}
          <select value={shape} onChange={(e) => setShape(e.target.value as EventShape)}>
            <option value="best">{w.daysBestTime}</option>
            <option value="day">{w.theWholeDay}</option>
          </select>
        </label>
        <button className="btn" disabled={!tickedDays.length} onClick={() => save(tickedDays)}>
          {T(
            `Download ${tickedDays.length || ''} ticked day${tickedDays.length === 1 ? '' : 's'}`,
            tickedDays.length ? `ดาวน์โหลด ${tickedDays.length} วันที่ติ๊กไว้` : 'ดาวน์โหลดวันที่ติ๊กไว้',
          )}
        </button>
        <button className="btn secondary" disabled={!ranked.length} onClick={() => save(ranked.slice(0, 10))}>
          {w.downloadTheBest(Math.min(10, ranked.length) || 10)}
        </button>
      </div>
      {lang === 'th' ? (
        <p className="muted">
          ไฟล์ (.ics) เปิดได้ในแอปปฏิทินส่วนใหญ่ บน iPhone แตะไฟล์ที่ดาวน์โหลดแล้วกด Add All บน Android ปฏิทินของ Samsung และแอปปฏิทินส่วนใหญ่เปิดไฟล์ได้เลย
          ส่วน Google Calendar ต้องนำเข้าทางเว็บไซต์ ที่เมนู Settings แล้วเลือก Import &amp; export แต่ละนัดจะจดไว้ว่าแต่ละศาสตร์ว่าอย่างไร
          เวลาดีที่สุดคือช่วงยาวที่สุดที่{all ? 'ทุกศาสตร์ให้คะแนนดีตรงกัน' : 'ศาสตร์นี้ให้คะแนนดี'} ถ้าวันไหนไม่มีช่วงแบบนี้ นัดจะเป็นแบบทั้งวัน
        </p>
      ) : (
        <p className="muted">
          The file (.ics) opens in most calendar apps. On iPhone, tap the downloaded file and press Add All. On Android, Samsung Calendar and most
          other calendar apps open it directly; Google Calendar takes it on its website, under Settings, Import and export. Each event notes what
          every art said. The best time is the longest stretch {all ? 'the arts rate good together' : 'the art rates good'}; a day with none becomes an
          all-day event.
        </p>
      )}
    </div>
  )
}
