import { useMemo, useState } from 'react'
import NumberInput from '../../shared/NumberInput'
import { activePerson, usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import { pick, tr, useLang, type Lang } from '../../i18n/lang'
import { DAY_PLANET_EN, DAY_PLANET_TH, S, SIGN_EN, THAI_DIGIT, lunarEn, thaiChart, type DayPlanet } from './thai'
import { dayScore, taksaFeel, thaiMonth, thaiTime, yamAttakan, type ThaiDay } from './thaiDays'
import { KALA_TEXT, TAKSA_TEXT } from './texts'
import { THAI_WORDS } from './words'
import '../../calendar/calendar.css'
import './thai.css'

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_TH = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
const WEEK_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEK_TH = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']
/** Full weekday names for sentences in Thai. */
const WEEK_TH_FULL = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์']
const names = (lang: Lang) => ({
  MONTHS: lang === 'th' ? MONTHS_TH : MONTHS_EN,
  WEEK: lang === 'th' ? WEEK_TH : WEEK_EN,
  /** A weekday in a sentence: "Tue" in English, "วันอังคาร" in Thai. */
  day: (i: number) => (lang === 'th' ? WEEK_TH_FULL[i] : WEEK_EN[i]),
  /** A calendar date, with the year in พ.ศ. in Thai. */
  date: (d: { year: number; month: number; day: number }) => (lang === 'th' ? `${d.day} ${MONTHS_TH[d.month - 1]} ${d.year + 543}` : `${d.day} ${MONTHS_EN[d.month - 1]} ${d.year}`),
})
const KEY = 'bazi.thaiCalendar'
const DITHI_EN: Record<string, string> = { amrit: 'nectar luck', sitthi: 'success luck', mahasitthi: 'great success luck', chai: 'victory luck', racha: 'royal luck' }
const HOLY_TH: Record<string, string> = {
  makhaBucha: 'วันมาฆบูชา',
  visakhaBucha: 'วันวิสาขบูชา',
  asalhaBucha: 'วันอาสาฬหบูชา',
  khaoPhansa: 'วันเข้าพรรษา',
  okPhansa: 'วันออกพรรษา',
  loyKrathong: 'วันลอยกระทง',
}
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
    const me = activePerson(s)
    if (!me) return null
    const { chart } = chartFor(me.form, zi)
    if (!chart) return null
    const c = thaiChart(chart)
    return { name: me.form.name.trim() || tr({ en: 'you', th: 'คุณ' }), planet: c.weekday.planet }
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
  const [lang] = useLang()
  const th = lang === 'th'
  const w = pick(THAI_WORDS, lang)
  const { MONTHS, WEEK, day, date } = names(lang)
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
      <h2>{tr({ en: 'Thai calendar ปฏิทินโหราศาสตร์ไทย', th: 'ปฏิทินโหราศาสตร์ไทย' })}</h2>
      <div className="controls">
        <label>
          {tr({ en: 'Year', th: 'ปี ค.ศ.' })} <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          {tr({ en: 'Month', th: 'เดือน' })}
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {MONTHS.map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      {!ok && <p className="error">{tr({ en: 'The Thai calendar here covers 1890 to 2235.', th: 'ปฏิทินไทยในหน้านี้ครอบคลุม ค.ศ. 1890 ถึง 2235 (พ.ศ. 2433 ถึง 2778)' })}</p>}
      {kalayok &&
        (th ? (
          <p className="small">
            กาลโยคประจำปี (นับจากวันเถลิงศก 16 เมษายน) วันธงชัย <b>{day(kalayok.thongchai)}</b> · วันอธิบดี <b>{day(kalayok.athibodi)}</b> · วันอุบาทว์ <b>{day(kalayok.ubat)}</b> · วันโลกาวินาศ <b>{day(kalayok.lokawinat)}</b>
          </p>
        ) : (
          <p className="small">
            This Thai year's weekdays (กาลโยค, from Songkran on 16 April): Victory day ธงชัย <b>{WEEK[kalayok.thongchai]}</b> · Lordship day อธิบดี <b>{WEEK[kalayok.athibodi]}</b> · Misfortune day อุบาทว์ <b>{WEEK[kalayok.ubat]}</b> · Ruin day โลกาวินาศ <b>{WEEK[kalayok.lokawinat]}</b>
          </p>
        ))}
      {me && (
        <p className="small muted">
          {th
            ? `สำหรับ${me.name} (คนเกิด${w.weekday[me.planet].day}) ขอบสีเขียวคือวันศรี เดช และมนตรีในทักษา ขอบสีแดงคือวันกาลกิณี`
            : `For ${me.name} (${w.weekday[me.planet].day}-born): a green edge marks your Fortune, Power and Support weekdays in ทักษา, a red edge your Misfortune weekday.`}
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
      {sel && <ThaiDayDetail d={sel} mePlanet={me?.planet} lang={lang} />}
      <section>
        <h3>{th ? `วันสำคัญทางพุทธศาสนา พ.ศ. ${be}` : `Buddhist holy days, BE ${be}`}</h3>
        <ul className="small">
          {holy.map(([k, d]) => (
            <li key={k}>
              {(th ? HOLY_TH[k] : HOLY_EN[k]) ?? k}: {date(d)}
            </li>
          ))}
        </ul>
        <p className="small muted">
          {tr({
            en: 'Lunar dates, holy days and day rules follow the traditional Thai calendar (สุริยยาตร์) and the standard textbook of Luang Wisan Darunkorn. วันพระ are the Buddhist observance days on the 8th and 15th of each half-month.',
            th: 'วันทางจันทรคติ วันพระ และข้อห้ามข้อดีของแต่ละวัน คำนวณตามปฏิทินสุริยยาตร์และตำราของหลวงวิศาลดรุณกร วันพระคือวันขึ้นหรือแรม 8 ค่ำ และ 15 ค่ำ (หรือ 14 ค่ำในเดือนขาด)',
          })}
        </p>
      </section>
    </div>
  )
}

function ThaiDayDetail({ d, mePlanet, lang }: { d: ThaiDay; mePlanet?: DayPlanet; lang: Lang }) {
  const th = lang === 'th'
  const w = pick(THAI_WORDS, lang)
  const { MONTHS, WEEK, day } = names(lang)
  const r = d.rules
  const nak = S.moonNakshatras(d.date)
  const changes = S.signChanges(d.date)
  const yams = yamAttakan(d.date)
  const mine = mePlanet ? taksaFeel(mePlanet, d.planet) : null
  return (
    <section className="detail">
      <h3>
        {th ? `${w.weekdayShort(d.planet)}ที่ ${d.date.day} ${MONTHS[d.date.month - 1]} พ.ศ. ${d.date.year + 543}` : `${d.date.day} ${MONTHS[d.date.month - 1]} ${d.date.year}, ${WEEK[d.weekday]} (${w.weekdayShort(d.planet)})`}
      </h3>
      {th ? (
        <p>
          <b>{d.lunar.label}</b> จ.ศ. {d.lunar.cs} ปี{S.yearAnimal(d.date).th}
          {d.lunar.holyDay && <> · <b>วันพระ</b></>}
        </p>
      ) : (
        <p>
          <b>{d.lunar.label}</b> ({lunarEn(d.lunar)}), Thai minor era {d.lunar.cs}, ปี{S.yearAnimal(d.date).th}
          {d.lunar.holyDay && <> · <b>วันพระ</b>, a Buddhist observance day</>}
        </p>
      )}
      {r.kala.map((k) => (
        <p key={k} className={KALA_TEXT[k].good ? 'good-text' : 'bad-text'}>
          {th ? (
            <>
              <b>{S.KALA_TH[k]}</b> {w.kala[k].text}
            </>
          ) : (
            <>
              <b>{S.KALA_TH[k]} · {w.kala[k].en}:</b> {w.kala[k].text}.
            </>
          )}
        </p>
      ))}
      {r.good.length > 0 && (
        <p className="good-text">
          {th ? (
            <>
              <b>ดิถีดี</b> {w.list(r.good.map((g) => S.GOOD_DITHI[g].th))}
            </>
          ) : (
            <>
              <b>Lucky lunar day:</b> {r.good.map((g) => `${S.GOOD_DITHI[g].th} (${DITHI_EN[g]})`).join(', ')}.
            </>
          )}
        </p>
      )}
      {r.bans.length > 0 && (
        <p className="bad-text">
          <b>{tr({ en: 'Avoid auspicious ceremonies:', th: 'ห้ามประกอบพิธีมงคล' })}</b> {r.bans.map((b) => b.th).join(', ')}{th ? '' : '.'}
        </p>
      )}
      {r.bad.length > 0 && <p className="small">{th ? `ดิถีร้ายตามตำรา ${r.bad.join(', ')}` : `Unlucky lunar-day names by the textbook: ${r.bad.join(', ')}.`}</p>}
      {r.akkhaniroth && <p className="small">{th ? `ดิถีอัคนิโรธ ห้าม${r.akkhaniroth}` : `ดิถีอัคนิโรธ, avoid: ${r.akkhaniroth}.`}</p>}
      {r.riangmon && <p className="good-text small">{tr({ en: 'ดิถีเรียงหมอน: a traditional wedding day.', th: 'ดิถีเรียงหมอน วันดีสำหรับแต่งงานตามประเพณี' })}</p>}
      {r.mahasunMonth && <p className="small bad-text">{tr({ en: 'ดิถีมหาสูญ for this lunar month (a mild warning in some books).', th: 'ดิถีมหาสูญของเดือนนี้ (บางตำราถือเป็นข้อระวังเบาๆ)' })}</p>}
      {mine && (
        <p className={`personal feel-${mine.feel}`}>
          {th ? (
            <>
              <b>สำหรับคุณ</b> {day(d.weekday)}เป็นวัน{mine.place}ในทักษาของคุณ ว่าด้วย{w.taksa[mine.place].text}
            </>
          ) : (
            <>
              <b>For you:</b> {WEEK[d.weekday]} is your {w.taksa[mine.place].en} day ({mine.place}) in ทักษา, {w.taksa[mine.place].text}.
            </>
          )}
        </p>
      )}
      <h4>{tr({ en: "Moon's mansion ฤกษ์ (Thai time)", th: 'ฤกษ์ของดวงจันทร์ (เวลาประเทศไทย)' })}</h4>
      <ul className="small">
        {nak.map((n, i) => (
          <li key={i}>
            {th
              ? `ตั้งแต่ ${thaiTime(n.from)} น. ฤกษ์${S.NAKSHATRA_TH[n.nakshatra - 1]} หมู่${S.REUK_TH[n.reuk]} ${w.reuk[n.reuk]}`
              : `from ${thaiTime(n.from)}: ${S.NAKSHATRA_TH[n.nakshatra - 1]}, ${S.REUK_TH[n.reuk]}, ${w.reuk[n.reuk]}`}
          </li>
        ))}
      </ul>
      {changes.length > 0 && (
        <>
          <h4>{tr({ en: 'Planets changing sign', th: 'ดาวย้ายราศี' })}</h4>
          <ul className="small">
            {changes.map((c, i) => (
              <li key={i}>
                {th
                  ? `${thaiTime(c.minute)} น. ${THAI_DIGIT[S.BODY_NUMBER[c.body]]} ${S.BODY_TH[c.body]} ย้ายเข้าราศี${S.SIGN_TH[c.to]}`
                  : `${thaiTime(c.minute)}: ${THAI_DIGIT[S.BODY_NUMBER[c.body]]} ${S.BODY_TH[c.body]} enters ${SIGN_EN[c.to]} (${S.SIGN_TH[c.to]})`}
              </li>
            ))}
          </ul>
        </>
      )}
      <h4>{tr({ en: 'ยามอัฐกาล · the eight watches', th: 'ยามอัฐกาล' })}</h4>
      <p className="small muted">
        {tr({
          en: 'Each 1½-hour watch is ruled by a planet. Thai custom starts important things in a watch ruled by a planet that is good for you or for the task.',
          th: 'ยามละชั่วโมงครึ่ง แต่ละยามมีดาวครอง คนไทยนิยมเริ่มเรื่องสำคัญในยามที่ดาวครองเป็นคุณกับตัวเองหรือเข้ากับงานนั้น',
        })}
      </p>
      <div className="hours">
        {yams.map((y) => {
          const f = mePlanet ? taksaFeel(mePlanet, y.planet) : null
          return (
            <span key={`${y.night}${y.index}`} className={f ? `feel-${f.feel}` : ''}>
              {th ? (y.night ? 'กลางคืน' : 'กลางวัน') : y.night ? 'Night' : 'Day'} {y.index} {y.from}–{y.to} <b>{THAI_DIGIT[y.planet]} {DAY_PLANET_TH[y.planet]}</b>
              <small>{th ? (f ? ` ${f.place}ของคุณ` : '') : ` ${DAY_PLANET_EN[y.planet]}${f ? `, your ${TAKSA_TEXT[f.place].en.toLowerCase()}` : ''}`}</small>
            </span>
          )
        })}
      </div>
    </section>
  )
}
