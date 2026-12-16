import { useMemo, useState } from 'react'
import { KEYS, useMonthState } from '../../core/store'
import NumberInput from '../../shared/NumberInput'
import { useActivePerson } from '../../people/usePerson'
import { ageOn, cycleAt, cycleLabel, dateNumbers, label, personalMonth, personalYear, single, universalMonth, universalYear, type DateNumbers, type YMD } from './numerology'
import { numerologyMonth, type NumDay } from './calendarDays'
import { pick, tr, useLang } from '../../i18n/lang'
import { NUMEROLOGY_WORDS, type NumerologyWords } from './words'
import { NU_CAL } from './plainCalendar'
import '../../calendar/calendar.css'
import './numerology.css'
import type { CalendarDayHook } from '../types'
import { isoOf } from '../../core/time'

const WEEK = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], th: ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'] }

interface Me {
  name: string
  birth: YMD
  date: DateNumbers
}

/** Numerology needs only the birth date, so it reads the person without a chart. */
function useMe(): Me | null {
  const { person: me } = useActivePerson()
  return useMemo(() => {
    const [year, month, day] = me.form.date.split('-').map(Number)
    if (!year || !month || !day) return null
    const birth = { year, month, day }
    return { name: me.form.name.trim() || tr({ en: 'you', th: 'คุณ' }), birth, date: dateNumbers(birth) }
  }, [me])
}

export default function NumerologyCalendar({ day: hook }: { day?: CalendarDayHook }) {
  const [ym, setYm] = useMonthState(KEYS.numerologyCalendar)
  const [selected, setSelected] = useState<number>()
  const me = useMe()
  const [lang] = useLang()
  const w = pick(NUMEROLOGY_WORDS, lang)
  const pc = NU_CAL[lang]
  const MONTHS = w.months
  const set = (p: Partial<typeof ym>) => {
    setYm(p)
    setSelected(undefined)
  }
  const ok = ym.year >= 1 && ym.year <= 9999
  const days = useMemo(() => (ok ? numerologyMonth(ym.year, ym.month, me ?? undefined) : []), [ym, ok, me])
  const first = ok ? new Date(Date.UTC(ym.year, ym.month - 1, 1)).getUTCDay() : 0
  const [today] = useState(() => new Date())
  const isToday = (d: YMD) => d.year === today.getFullYear() && d.month === today.getMonth() + 1 && d.day === today.getDate()
  const sel = selected ? days[selected - 1] : undefined
  const py = me ? personalYear(me.birth, ym.year) : undefined
  const pm = me ? personalMonth(me.birth, ym.year, ym.month) : undefined

  return (
    <div className="calendar nu-cal">
      <h2>{tr({ en: 'Numerology calendar', th: 'ปฏิทินเลขศาสตร์' })}</h2>
      <div className="controls">
        <label>
          {tr({ en: 'Year', th: 'ปี' })} <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          {tr({ en: 'Month', th: 'เดือน' })}
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {MONTHS.map((m, k) => (
              <option key={m} value={k + 1}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </div>
      {ok && (
        <p className="small">
          {tr({
            en: `${ym.year} is a Universal Year ${cycleLabel(universalYear(ym.year))} and ${MONTHS[ym.month - 1]} a Universal Month ${cycleLabel(universalMonth(ym.year, ym.month))}: the mood everyone shares.`,
            th: `ปี ${ym.year} เป็นเลขปีสากล ${cycleLabel(universalYear(ym.year))} และเดือน${MONTHS[ym.month - 1]}เป็นเลขเดือนสากล ${cycleLabel(universalMonth(ym.year, ym.month))} คือบรรยากาศที่ทุกคนรู้สึกร่วมกัน`,
          })}
          {me && py && pm && (
            <>
              {' '}
              {tr({ en: `For ${me.name} (Life Path ${label(me.date.lifePath)}): Personal Year`, th: `สำหรับ${me.name} (เลขเส้นทางชีวิต ${label(me.date.lifePath)}) เลขปีส่วนตัว` })} <b>{cycleLabel(py)}</b>
              {tr({ en: `, ${w.yearThemeLc(py.value)}; Personal Month `, th: ` ${w.yearThemeLc(py.value)} เลขเดือนส่วนตัว ` })}
              <b>{cycleLabel(pm)}</b>
              {tr({ en: `, ${w.personalMonth[pm.value]}.`, th: ` ${w.personalMonth[pm.value]}` })}
            </>
          )}
        </p>
      )}
      <p className="small muted">
        {tr({ en: 'Each day shows its Universal Day number (U), the same for everyone.', th: 'แต่ละวันแสดงเลขวันสากล (U) ซึ่งเหมือนกันทุกคน' })}{' '}
        {me
          ? tr({
              en: `The large number is ${me.name}'s Personal Day (birth month + birth day + the date, reduced). Gold marks days that equal the Life Path; green edges mark days in the same number family (1-5-7, 2-4-8 or 3-6-9), which flow easily; red edges mark days that equal the current Challenge number, when that lesson tends to show up. Numerology has no truly bad days, only days that suit some things better than others.`,
              th: `เลขตัวใหญ่คือเลขวันส่วนตัวของ${me.name} (เดือนเกิด + วันเกิด + วันที่นั้น แล้วลดเป็นเลขหลักเดียว) สีทองคือวันที่ตรงกับเลขเส้นทางชีวิต ขอบเขียวคือวันที่อยู่กลุ่มเลขเดียวกัน (1-5-7, 2-4-8 หรือ 3-6-9) ซึ่งทุกอย่างมักลื่นไหล ขอบแดงคือวันที่ตรงกับเลขบททดสอบตอนนี้ ซึ่งบทเรียนนั้นมักโผล่มา เลขศาสตร์ไม่มีวันร้ายจริง ๆ มีแต่วันที่เหมาะกับบางเรื่องมากกว่าเรื่องอื่น`,
            })
          : tr({ en: 'Choose a person in the header to see Personal Days.', th: 'เลือกคนที่ด้านบนสุดของหน้า เพื่อดูเลขวันส่วนตัว' })}
      </p>
      <div className="grid">
        {WEEK[lang].map((d) => (
          <div key={d} className="wd">
            {d}
          </div>
        ))}
        {Array.from({ length: first }, (_, k) => (
          <div key={`x${k}`} />
        ))}
        {days.map((d) => (
          <button key={d.date.day} className={`day nu-day feel-${d.feel}${selected === d.date.day ? ' selected' : ''}${isToday(d.date) ? ' today' : ''}`} onClick={() => { setSelected(d.date.day); hook?.onPick(isoOf(d.date)) }}>
            <span className="date">{d.date.day}</span>
            {d.pd && <span className="nu-pd" title={pc.personal}>{d.pd.value}</span>}
            <span className="plain-word">{pc.short[(d.pd ?? d.ud).value]}</span>
            <span className="nu-ud cal-term" title={pc.everyone}>U {d.ud.value}</span>
            {(d.pd?.master || d.ud.master) && <span className="nu-badge gold">{d.pd?.master ?? d.ud.master}</span>}
          </button>
        ))}
      </div>
      {sel && <DayDetail d={sel} me={me} w={w} />}
      {sel && hook?.panel(isoOf(sel.date))}
    </div>
  )
}

export function DayDetail({ d, me, w }: { d: NumDay; me: Me | null; w: NumerologyWords }) {
  const u = w.daySuits[d.ud.value]
  const MONTHS = w.months
  const ch = me ? me.date.challenges[cycleAt(me.date.challenges, ageOn(me.birth, d.date))].number.value : 0
  return (
    <section className="detail">
      <h3>
        {d.date.day} {MONTHS[d.date.month - 1]} {d.date.year}
      </h3>
      <p>
        <b>{tr({ en: 'For everyone:', th: 'สำหรับทุกคน:' })}</b> {tr({ en: `a general mood for ${u.suits}.`, th: `บรรยากาศโดยรวมเหมาะกับ${u.suits}` })}{' '}
        <span className="cal-term">{tr({ en: `Universal Day ${cycleLabel(d.ud)}`, th: `เลขวันสากล ${cycleLabel(d.ud)}` })} ({w.theme[d.ud.value]})</span>
      </p>
      {me && d.pd && (
        <>
          <p className="personal">
            <b>{tr({ en: `For ${me.name}:`, th: `สำหรับ${me.name}:` })}</b>
            {tr({
              en: ` ${w.theme[d.pd.value]}. Good for ${w.daySuits[d.pd.value].suits}. Less good for ${w.daySuits[d.pd.value].avoid}.`,
              th: ` ${w.theme[d.pd.value]} เหมาะกับ${w.daySuits[d.pd.value].suits} ไม่ค่อยเหมาะกับ${w.daySuits[d.pd.value].avoid}`,
            })}{' '}
            <span className="cal-term">{tr({ en: `Personal Day ${cycleLabel(d.pd)}`, th: `เลขวันส่วนตัว ${cycleLabel(d.pd)}` })}</span>
            {d.pd.master && tr({ en: ` It passes through the master number ${d.pd.master}, so intuition and nerves are both heightened.`, th: ` วันนี้ผ่านเลขมาสเตอร์ ${d.pd.master} ทั้งญาณหยั่งรู้และความเครียดจึงสูงขึ้น` })}
          </p>
          {d.feel === 'mine' && <p className="good-text">
              {tr({
                en: `This day carries your Life Path number, ${single(me.date.lifePath.value)}: a day when you are most yourself and your efforts land well.`,
                th: `วันนี้ตรงกับเลขเส้นทางชีวิตของคุณ (${single(me.date.lifePath.value)}) เป็นวันที่คุณเป็นตัวเองที่สุด และความพยายามมักได้ผล`,
              })}
            </p>}
          {d.feel === 'good' && <p className="good-text">{tr({ en: 'This day is in the same number family as your Life Path, so things tend to flow.', th: 'วันนี้อยู่กลุ่มเลขเดียวกับเลขเส้นทางชีวิตของคุณ เรื่องต่าง ๆ จึงมักลื่นไหล' })}</p>}
          {d.feel === 'test' && <p className="bad-text">
              {tr({ en: `This day matches your current Challenge (${ch}): ${w.challenge[ch]}. Be patient with yourself.`, th: `วันนี้ตรงกับเลขบททดสอบตอนนี้ของคุณ (${ch}) ${w.challenge[ch]} ใจเย็นกับตัวเองไว้` })}
            </p>}
        </>
      )}
    </section>
  )
}
