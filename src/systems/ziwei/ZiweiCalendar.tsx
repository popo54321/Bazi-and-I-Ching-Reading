import { useMemo, useState } from 'react'
import { KEYS, useMonthState } from '../../core/store'
import NumberInput from '../../shared/NumberInput'
import { activePerson, usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import Board from './Board'
import { flowMonth, periodFor, ziweiChart, type FlowDay, type ZiweiChart } from './ziwei'
import { pick, tr, useLang, type Lang } from '../../i18n/lang'
import { thaiList } from '../../i18n/thai'
import { ZIWEI_WORDS } from './words'
import { ZW_CAL } from './plainCalendar'
import Tech from '../../calendar/Tech'
import '../../calendar/calendar.css'
import './ziwei.css'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS_TH = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
const WEEK_TH = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']
const monthsOf = (lang: Lang) => (lang === 'th' ? MONTHS_TH : MONTHS)

/** The person this calendar is for: the one marked as "me", or else the active person. */
function usePerson() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const p = activePerson(s)
    if (!p) return null
    const { chart } = chartFor(p.form, zi)
    if (!chart) return null
    const z = ziweiChart(chart)
    return { name: p.form.name.trim() || tr({ en: 'this person', th: 'คนนี้' }), isMe: p.id === s.meId, chart: z }
  }, [s, zi])
}

export default function ZiweiCalendar() {
  const [ym, setYm] = useMonthState(KEYS.ziweiCalendar)
  const [selected, setSelected] = useState<number>()
  const [todayKey] = useState(() => {
    const t = new Date()
    return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`
  })
  const who = usePerson()
  const [lang] = useLang()
  const w = pick(ZIWEI_WORDS, lang)
  const zc = ZW_CAL[lang]
  const set = (p: Partial<typeof ym>) => {
    setYm(p)
    setSelected(undefined)
  }
  const ok = ym.year >= 1901 && ym.year <= 2099
  const c = who?.chart ?? null
  const days = useMemo(() => (ok && c ? flowMonth(c, ym.year, ym.month) : []), [ym, ok, c])
  const first = new Date(Date.UTC(ym.year, ym.month - 1, 1)).getUTCDay()
  const sel = selected ? days[selected - 1] : undefined

  return (
    <div className="calendar zw-cal">
      <h2>{tr({ en: 'Zi Wei calendar 紫微 · 流月 and 流日', th: 'ปฏิทินจื่อเวย 紫微 · 流月 และ 流日' })}</h2>
      <div className="controls">
        <label>
          {tr({ en: 'Year', th: 'ปี' })} <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          {tr({ en: 'Month', th: 'เดือน' })}
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {monthsOf(lang).map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      {!ok && <p className="error">{tr({ en: 'This calendar covers 1901 to 2099.', th: 'ปฏิทินนี้ครอบคลุมปี 1901 ถึง 2099' })}</p>}
      {!c && (
        <p className="error">
          {tr({
            en: 'This calendar reads a personal Zi Wei chart, which needs a birth date and time. Add a birth time for the person on the first tab.',
            th: 'ปฏิทินนี้อ่านจากดวงจื่อเวยของแต่ละคน ซึ่งต้องมีทั้งวันและเวลาเกิด ใส่เวลาเกิดของคนนั้นในแท็บแรกก่อน',
          })}
        </p>
      )}
      {c && who && (
        <p className="small muted">
          {lang === 'th'
            ? `ของ${who.name}${who.isMe ? '' : ' (คนที่เปิดอยู่ในหน้าคำทำนาย ถ้าตั้งใครเป็น "ฉัน" ไว้ ปฏิทินจะยึดคนนั้น)'} แต่ละวันตกอยู่ในตำหนักหนึ่งของดวง (流日) นับจากตำหนักของเดือน (流月) ก้านฟ้าของวันเปลี่ยนดาวสี่ดวงให้เป็นดาวแปร คือ 化祿 (ลาภ) 化權 (อำนาจ) 化科 (ชื่อเสียง) และ 化忌 (อุปสรรค) ขอบสีเขียวคือวันดี ที่ลาภมาถึงตำหนักของวันและไม่มีอุปสรรคทับ ขอบสีแดงคือวันที่ต้องระวัง ส่วนใหญ่เพราะอุปสรรคตกที่ตำหนักของวัน ปฏิทินนี้เป็นแนวทางง่าย ๆ ที่ใช้วิธีตามตำรา`
            : `For ${who.name}${who.isMe ? '' : ' (the person on the reading page; mark someone as "me" to fix the calendar to them)'}. Each day falls in one palace of the chart (流日), counted from the month's palace (流月). The day's heavenly stem turns four stars into 化祿 (gain), 化權 (authority), 化科 (recognition) and 化忌 (obstacle). A green edge marks a good day, where gain reaches the day's palace and no obstacle sits on it; a red edge marks a day to take care, mainly where the obstacle lands on the day's palace. This is a simple guide built on the classical method.`}
        </p>
      )}
      <div className="grid">
        {(lang === 'th' ? WEEK_TH : WEEK).map((w) => (
          <div key={w} className="wd">{w}</div>
        ))}
        {Array.from({ length: first }, (_, k) => <div key={`x${k}`} />)}
        {c &&
          days.map((d) => {
            const isToday = `${d.date.year}-${d.date.month}-${d.date.day}` === todayKey
            const monthStart = d.lunar.day === 1
            return (
              <button key={d.date.day} className={`day feel-${d.feel === 'good' ? 'good' : d.feel === 'caution' ? 'bad' : 'neutral'}${isToday ? ' today' : ''}${selected === d.date.day ? ' selected' : ''}`} onClick={() => setSelected(d.date.day)}>
                <span className="date">{d.date.day}</span>
                {d.feel !== 'neutral' && <span className={`plain-word ${d.feel === 'good' ? 'good' : 'bad'}`}>{d.feel === 'good' ? zc.feel.good : zc.feel.caution}</span>}
                <span className="zw-day-palace plain-word" title={c.palaces[d.dayPos].name}>{w.palace[c.palaces[d.dayPos].name].en}</span>
                <span className="zw-day-gz cal-term" title={monthStart ? zc.newMonth : undefined}>
                  {c.palaces[d.dayPos].name} {d.dayStem}
                  {d.dayBranch}
                  {monthStart && <span className="zw-newmonth"> 初一</span>}
                </span>
              </button>
            )
          })}
      </div>
      {c && (
        <p className="small">
          <span className="zw-key good">{tr({ en: 'good day', th: 'วันดี' })}</span> <span className="zw-key bad">{tr({ en: 'take care', th: 'ต้องระวัง' })}</span> ·{' '}
          {tr({
            en: 'The word in each square is the part of your life the day touches (its palace in your chart). 初一 marks the first day of a lunar month, when the month palace moves on.',
            th: 'คำในแต่ละช่องคือเรื่องในชีวิตที่วันนั้นแตะ (ตำหนักที่วันนั้นตกในดวงของคุณ) 初一 คือวันแรกของเดือนจันทรคติ ซึ่งเป็นวันที่ตำหนักของเดือนขยับไป',
          })}
        </p>
      )}
      {sel && c && <DayDetail d={sel} c={c} lang={lang} />}
    </div>
  )
}

export function DayDetail({ d, c, lang }: { d: FlowDay; c: ZiweiChart; lang: Lang }) {
  const per = periodFor(c, d.lunar.year)
  const w = pick(ZIWEI_WORDS, lang)
  const zc = ZW_CAL[lang]
  const months = monthsOf(lang)
  const dayPalace = c.palaces[d.dayPos].name
  const th = lang === 'th'
  const feel = d.feel === 'good' ? zc.feel.good : d.feel === 'caution' ? zc.feel.caution : zc.feel.neutral
  const name = th
    ? (pos: number) => `${c.palaces[pos].name} ตำหนัก${w.palace[c.palaces[pos].name].en} (${c.palaces[pos].branch})`
    : (pos: number) => `${c.palaces[pos].name} ${w.palace[c.palaces[pos].name].en} palace (${c.palaces[pos].branch})`
  return (
    <section className="detail">
      <h3>
        {d.date.day} {months[d.date.month - 1]} {d.date.year}
      </h3>
      <p className={d.feel === 'good' ? 'good-text' : d.feel === 'caution' ? 'bad-text' : ''}>
        <b>{feel}.</b> {zc.focus(w.palace[dayPalace].theme)}
      </p>
      <p className="small">
        {zc.why} {d.why.length ? (th ? thaiList(d.why.map(w.dayReason)) : `${d.why.map(w.dayReason).join('; ')}.`) : th ? 'ทั้งลาภและอุปสรรคไม่ได้แตะตำหนักของวัน' : 'neither gain nor obstacle touches the day\'s palace.'}
      </p>
      <Tech art={zc.art}>
        {th ? (
          <>
            <p>
              {d.dayStem}
              {d.dayBranch}日 · จันทรคติ{d.lunar.isLeap ? 'เดือนแทรก' : ''} {d.lunar.month}/{d.lunar.day} ปี {d.lunar.yearStem}
              {d.lunar.yearBranch}
            </p>
            <p>
              ปี (流年): {name(d.yearPos)} เดือน (流月): {name(d.monthPos)} วัน (流日): {name(d.dayPos)} {w.palace[dayPalace].period}
            </p>
            <p>
              ก้านฟ้าของวัน {d.dayStem} เปลี่ยนดาวดังนี้: {d.hua.map((h) => `${h.star} 化${h.hua} (${w.hua[h.hua].short}) ในตำหนัก${w.palace[c.palaces[h.pos].name].en}`).join(' ')}
            </p>
          </>
        ) : (
          <>
            <p>
              {d.dayStem}
              {d.dayBranch}日 · lunar {d.lunar.isLeap ? 'leap ' : ''}
              {d.lunar.month}/{d.lunar.day}, {d.lunar.yearStem}
              {d.lunar.yearBranch} year
            </p>
            <p>
              Year (流年): {name(d.yearPos)}. Month (流月): {name(d.monthPos)}. Day (流日): {name(d.dayPos)}, which {w.palace[dayPalace].period}.
            </p>
            <p>
              The day stem {d.dayStem} transforms:{' '}
              {d.hua.map((h, i) => (
                <span key={h.hua}>
                  {i > 0 && '; '}
                  {h.star} 化{h.hua} ({w.hua[h.hua].short}) in your {c.palaces[h.pos].name} palace
                </span>
              ))}
              .
            </p>
          </>
        )}
        <DayBoard d={d} c={c} decade={per.decade?.pos} title={`${d.date.day} ${months[d.date.month - 1]}`} />
      </Tech>
    </section>
  )
}

function DayBoard({ d, c, decade, title }: { d: FlowDay; c: ZiweiChart; decade?: number; title: string }) {
  return (
    <Board
      chart={c}
      marks={{ decade, year: d.yearPos, month: d.monthPos, day: d.dayPos }}
      centre={
        <>
          <div className="zw-c-title">{title}</div>
          <div>流月 {c.palaces[d.monthPos].name}</div>
          <div>流日 {c.palaces[d.dayPos].name}</div>
        </>
      }
    />
  )
}
