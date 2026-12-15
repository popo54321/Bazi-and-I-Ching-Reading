import { useMemo, useState } from 'react'
import NumberInput from '../../shared/NumberInput'
import { usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import { DAY_PLANET_EN, DAY_PLANET_TH, S, SIGN_EN, THAI_DIGIT, lunarEn, thaiChart, type DayPlanet } from './thai'
import { dayScore, taksaFeel, thaiMonth, thaiTime, yamAttakan, type ThaiDay } from './thaiDays'
import { KALA_TEXT, REUK_TEXT, TAKSA_TEXT, WEEKDAY_TEXT } from './texts'
import '../../calendar/calendar.css'
import './thai.css'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const KEY = 'bazi.thaiCalendar'
const DITHI_EN: Record<string, string> = { amrit: 'nectar luck', sitthi: 'success luck', mahasitthi: 'great success luck', chai: 'victory luck', racha: 'royal luck' }
const HOLY_EN: Record<string, string> = {
  makhaBucha: 'Makha Bucha',
  visakhaBucha: 'Visakha Bucha',
  asalhaBucha: 'Asalha Bucha',
  khaoPhansa: 'Start of Buddhist Lent',
  okPhansa: 'End of Buddhist Lent',
  loyKrathong: 'Loy Krathong',
}

function useMe() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const me = s.people.find((p) => p.id === s.meId)
    if (!me) return null
    const { chart } = chartFor(me.form, zi)
    if (!chart) return null
    const c = thaiChart(chart)
    return { name: me.form.name.trim() || 'you', planet: c.weekday.planet }
  }, [s, zi])
}

function shortLunar(d: ThaiDay) {
  const l = d.lunar
  const head = l.day === 1 ? ` เดือน${l.secondEighth ? ' 8 หลัง' : ` ${l.month}`}` : ''
  return `${l.phase === 'waxing' ? 'ขึ้น' : 'แรม'} ${l.day}${head}`
}

export default function ThaiCalendar() {
  const [ym, setYm] = useState<{ year: number; month: number }>(() => {
    const now = new Date()
    try {
      return { year: now.getFullYear(), month: now.getMonth() + 1, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
      return { year: now.getFullYear(), month: now.getMonth() + 1 }
    }
  })
  const [selected, setSelected] = useState<string>()
  const me = useMe()
  const set = (p: Partial<typeof ym>) => {
    const n = { ...ym, ...p }
    setYm(n)
    localStorage.setItem(KEY, JSON.stringify(n))
  }
  const ok = ym.year >= 1890 && ym.year <= 2235
  const days = useMemo(() => (ok ? thaiMonth(ym.year, ym.month) : []), [ym, ok])
  const sel = days.find((d) => d.iso === selected)
  const be = ym.year + 543
  const holy = useMemo(() => {
    try {
      return Object.entries(S.buddhistHolyDays(be)) as [string, { year: number; month: number; day: number }][]
    } catch {
      return []
    }
  }, [be])
  const kalayok = days[0]?.rules.kalayok

  return (
    <div className="calendar">
      <h2>Thai calendar ปฏิทินโหราศาสตร์ไทย</h2>
      <div className="controls">
        <label>
          Year <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          Month
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {MONTHS.map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      {!ok && <p className="error">The Thai calendar here covers 1890 to 2235.</p>}
      {kalayok && (
        <p className="small">
          This Thai year's weekdays (กาลโยค, from Songkran on 16 April): Victory day ธงชัย <b>{WEEK[kalayok.thongchai]}</b> · Lordship day อธิบดี <b>{WEEK[kalayok.athibodi]}</b> · Misfortune day อุบาทว์ <b>{WEEK[kalayok.ubat]}</b> · Ruin day โลกาวินาศ <b>{WEEK[kalayok.lokawinat]}</b>
        </p>
      )}
      {me && (
        <p className="small muted">
          For {me.name} ({WEEKDAY_TEXT[me.planet].day}-born): a green edge marks your Fortune, Power and Support weekdays in ทักษา, a red edge your Misfortune weekday.
        </p>
      )}
      <div className="grid">
        {WEEK.map((w) => (
          <div key={w} className="wd">{w}</div>
        ))}
        {Array.from({ length: days[0]?.weekday ?? 0 }, (_, k) => <div key={`x${k}`} />)}
        {days.map((d) => {
          const feel = me ? taksaFeel(me.planet, d.planet).feel : 'neutral'
          const sc = dayScore(d)
          return (
            <button key={d.iso} className={`day thai-day feel-${feel} ${sc >= 2 ? 'v-favourable' : sc <= -2 ? 'v-challenging' : ''} ${d.iso === selected ? 'selected' : ''}`} onClick={() => setSelected(d.iso)}>
              <span className="date">{d.date.day}</span>
              <span className="lunar thai">{shortLunar(d)}</span>
              {d.lunar.holyDay && <span className="term jie">วันพระ</span>}
              {d.rules.kala.map((k) => (
                <span key={k} className={`term ${KALA_TEXT[k].good ? 'good' : 'bad'}`}>{S.KALA_TH[k].replace('วัน', '')}</span>
              ))}
              {d.rules.good.length > 0 && <span className="small good-text">ดิถีดี</span>}
              {d.rules.bans.length > 0 && <span className="small bad-text">ห้ามมงคล</span>}
            </button>
          )
        })}
      </div>
      {sel && <ThaiDayDetail d={sel} mePlanet={me?.planet} />}
      <section>
        <h3>Buddhist holy days, BE {be}</h3>
        <ul className="small">
          {holy.map(([k, d]) => (
            <li key={k}>
              {HOLY_EN[k] ?? k}: {d.day} {MONTHS[d.month - 1]} {d.year}
            </li>
          ))}
        </ul>
        <p className="small muted">
          Lunar dates, holy days and day rules follow the traditional Thai calendar (สุริยยาตร์) and the standard textbook of Luang Wisan Darunkorn. วันพระ are the Buddhist observance days on the 8th and 15th of each half-month.
        </p>
      </section>
    </div>
  )
}

function ThaiDayDetail({ d, mePlanet }: { d: ThaiDay; mePlanet?: DayPlanet }) {
  const r = d.rules
  const nak = S.moonNakshatras(d.date)
  const changes = S.signChanges(d.date)
  const yams = yamAttakan(d.date)
  const mine = mePlanet ? taksaFeel(mePlanet, d.planet) : null
  return (
    <section className="detail">
      <h3>
        {d.date.day} {MONTHS[d.date.month - 1]} {d.date.year}, {WEEK[d.weekday]} ({WEEKDAY_TEXT[d.planet].day === 'Wednesday (day)' ? 'Wednesday' : WEEKDAY_TEXT[d.planet].day})
      </h3>
      <p>
        <b>{d.lunar.label}</b> ({lunarEn(d.lunar)}), Thai minor era {d.lunar.cs}, ปี{S.yearAnimal(d.date).th}
        {d.lunar.holyDay && <> · <b>วันพระ</b>, a Buddhist observance day</>}
      </p>
      {r.kala.map((k) => (
        <p key={k} className={KALA_TEXT[k].good ? 'good-text' : 'bad-text'}>
          <b>{S.KALA_TH[k]} · {KALA_TEXT[k].en}:</b> {KALA_TEXT[k].text}.
        </p>
      ))}
      {r.good.length > 0 && (
        <p className="good-text">
          <b>Lucky lunar day:</b> {r.good.map((g) => `${S.GOOD_DITHI[g].th} (${DITHI_EN[g]})`).join(', ')}.
        </p>
      )}
      {r.bans.length > 0 && (
        <p className="bad-text">
          <b>Avoid auspicious ceremonies:</b> {r.bans.map((b) => b.th).join(', ')}.
        </p>
      )}
      {r.bad.length > 0 && <p className="small">Unlucky lunar-day names by the textbook: {r.bad.join(', ')}.</p>}
      {r.akkhaniroth && <p className="small">ดิถีอัคนิโรธ, avoid: {r.akkhaniroth}.</p>}
      {r.riangmon && <p className="good-text small">ดิถีเรียงหมอน: a traditional wedding day.</p>}
      {r.mahasunMonth && <p className="small bad-text">ดิถีมหาสูญ for this lunar month (a mild warning in some books).</p>}
      {mine && (
        <p className={`personal feel-${mine.feel}`}>
          <b>For you:</b> {WEEK[d.weekday]} is your {TAKSA_TEXT[mine.place].en} day ({mine.place}) in ทักษา, {TAKSA_TEXT[mine.place].text}.
        </p>
      )}
      <h4>Moon's mansion ฤกษ์ (Thai time)</h4>
      <ul className="small">
        {nak.map((n, i) => (
          <li key={i}>
            from {thaiTime(n.from)}: {S.NAKSHATRA_TH[n.nakshatra - 1]}, {S.REUK_TH[n.reuk]}, {REUK_TEXT[n.reuk]}
          </li>
        ))}
      </ul>
      {changes.length > 0 && (
        <>
          <h4>Planets changing sign</h4>
          <ul className="small">
            {changes.map((c, i) => (
              <li key={i}>
                {thaiTime(c.minute)}: {THAI_DIGIT[S.BODY_NUMBER[c.body]]} {S.BODY_TH[c.body]} enters {SIGN_EN[c.to]} ({S.SIGN_TH[c.to]})
              </li>
            ))}
          </ul>
        </>
      )}
      <h4>ยามอัฐกาล · the eight watches</h4>
      <p className="small muted">Each 1½-hour watch is ruled by a planet. Thai custom starts important things in a watch ruled by a planet that is good for you or for the task.</p>
      <div className="hours">
        {yams.map((y) => {
          const f = mePlanet ? taksaFeel(mePlanet, y.planet) : null
          return (
            <span key={`${y.night}${y.index}`} className={f ? `feel-${f.feel}` : ''}>
              {y.night ? 'Night' : 'Day'} {y.index} {y.from}–{y.to} <b>{THAI_DIGIT[y.planet]} {DAY_PLANET_TH[y.planet]}</b>
              <small> {DAY_PLANET_EN[y.planet]}{f ? `, your ${TAKSA_TEXT[f.place].en.toLowerCase()}` : ''}</small>
            </span>
          )
        })}
      </div>
    </section>
  )
}
