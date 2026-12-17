import { useMemo, useState } from 'react'
import MonthStep from '../../calendar/MonthStep.tsx'
import { KEYS, useMonthState } from '../../core/store/index.ts'
import NumberInput from '../../shared/NumberInput.tsx'
import { usePerson } from '../../people/usePerson.ts'
import { pick, tr, useLang, type Lang } from '../../i18n/lang.ts'
import { DAY_PLANET_EN, DAY_PLANET_TH, S, SIGN_EN, THAI_DIGIT, lunarEn, thaiChart, type DayPlanet } from './thai.ts'
import { dayScore, taksaFeel, thaiMonth, thaiTime, yamAttakan, type ThaiDay } from './thaiDays.ts'
import { KALA_TEXT, TAKSA_TEXT } from './texts.ts'
import { THAI_WORDS } from './words.ts'
import { THAI_CAL } from './plainCalendar.ts'
import { CAL_WORDS } from '../../calendar/plainDay.ts'
import Tech from '../../calendar/Tech.tsx'
import { THAI_WATCH_USE } from '../../calendar/gooddays/hourUse.ts'
import '../../calendar/calendar.css'
import './thai.css'
import type { CalendarDayHook } from '../types.ts'
import { THAI_CALENDAR_WORDS as W } from './calendarWords.ts'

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
  const who = usePerson()
  return useMemo(() => {
    if (!who) return null
    const c = thaiChart(who.chart)
    return { name: who.person.form.name.trim() || pick(W).you, planet: c.weekday.planet }
  }, [who])
}

function shortLunar(d: ThaiDay) {
  const l = d.lunar
  const head = l.day === 1 ? ` เดือน${l.secondEighth ? ' 8 หลัง' : ` ${l.month}`}` : ''
  return `${l.phase === 'waxing' ? 'ขึ้น' : 'แรม'} ${l.day}${head}`
}

export default function ThaiCalendar({ day: hook }: { day?: CalendarDayHook }) {
  const [ym, setYm] = useMonthState(KEYS.thaiCalendar)
  const [selected, setSelected] = useState<string>()
  const me = useMe()
  const [lang] = useLang()
  const th = lang === 'th'
  const w = pick(THAI_WORDS, lang)
  const pc = THAI_CAL[lang]
  const { MONTHS, WEEK, day, date } = names(lang)
  const set = (p: Partial<typeof ym>) => {
    setYm(p)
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
      <h2>{pick(W).thaiCalendar}</h2>
      <MonthStep year={ym.year} month={ym.month} onChange={set} />
      <div className="controls">
        <label>
          {pick(W).year} <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          {pick(W).month}
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {MONTHS.map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      {!ok && <p className="error">{pick(W).theThaiCalendarHere}</p>}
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
          const cellWord = d.rules.bans.length ? { tone: 'bad', text: pc.cell.noCeremony } : sc >= 1 ? { tone: 'good', text: pc.cell.good } : sc <= -2 ? { tone: 'bad', text: pc.cell.bad } : null
          return (
            <button key={d.iso} className={`day thai-day feel-${feel} ${sc >= 2 ? 'v-favourable' : sc <= -2 ? 'v-challenging' : ''} ${d.iso === selected ? 'selected' : ''}${hook?.mark?.(d.iso) ? ` ${hook.mark(d.iso)}` : ''}`} onClick={() => { setSelected(d.iso); hook?.onPick(d.iso) }}>
              <span className="date">{d.date.day}</span>
              {cellWord && <span className={`plain-word ${cellWord.tone}`}>{cellWord.text}</span>}
              {feel !== 'neutral' && <span className={`plain-word ${feel}`}>{feel === 'good' ? CAL_WORDS[lang].cellYou.good : CAL_WORDS[lang].cellYou.bad}</span>}
              {d.lunar.holyDay && <span className="term jie" title="วันพระ">{pc.cell.holy}</span>}
              {d.rules.kala.map((k) => (
                <span key={k} className="cal-term" title={w.kala[k].text}>{th ? S.KALA_TH[k] : w.kala[k].en}</span>
              ))}
              <span className="lunar thai" title={th ? d.lunar.label : lunarEn(d.lunar)}>{th ? shortLunar(d) : pc.lunarShort(d.lunar.phase === 'waxing' ? 'waxing' : 'waning', d.lunar.day)}</span>
            </button>
          )
        })}
      </div>
      {sel && <ThaiDayDetail d={sel} mePlanet={me?.planet} lang={lang} />}
      {sel && hook?.panel(sel.iso)}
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
          {pick(W).lunarDatesHolyDays}
        </p>
      </section>
    </div>
  )
}

export function ThaiDayDetail({ d, mePlanet, lang }: { d: ThaiDay; mePlanet?: DayPlanet; lang: Lang }) {
  const th = lang === 'th'
  const w = pick(THAI_WORDS, lang)
  const pc = THAI_CAL[lang]
  const { MONTHS, WEEK } = names(lang)
  const r = d.rules
  const nak = S.moonNakshatras(d.date)
  const changes = S.signChanges(d.date)
  const yams = yamAttakan(d.date)
  const mine = mePlanet ? taksaFeel(mePlanet, d.planet) : null
  const sc = dayScore(d)
  const sum = r.bans.length ? pc.sum.noCeremony : sc >= 1 ? pc.sum.good : sc <= -2 ? pc.sum.bad : pc.sum.plain
  return (
    <section className="detail">
      <h3>
        {th ? `${w.weekdayShort(d.planet)}ที่ ${d.date.day} ${MONTHS[d.date.month - 1]} พ.ศ. ${d.date.year + 543}` : `${d.date.day} ${MONTHS[d.date.month - 1]} ${d.date.year}, ${WEEK[d.weekday]} (${w.weekdayShort(d.planet)})`}
      </h3>
      <p className={r.bans.length || sc <= -2 ? 'bad-text' : sc >= 1 ? 'good-text' : ''}>
        <b>{CAL_WORDS[lang].inShort}</b> {sum}
      </p>
      {th ? (
        <p>
          <b>{d.lunar.label}</b>
          {d.lunar.holyDay && <> · <b>วันพระ</b></>}
        </p>
      ) : (
        <p>
          {lunarEn(d.lunar)} <span className="cal-term">{d.lunar.label}</span>
          {d.lunar.holyDay && <> · <b>a Buddhist holy day</b> <span className="cal-term">วันพระ</span></>}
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
              <b>{w.kala[k].en}:</b> {w.kala[k].text}. <span className="cal-term">{S.KALA_TH[k]}</span>
            </>
          )}
        </p>
      ))}
      {r.good.length > 0 && (
        <p className="good-text">
          <b>{pc.goodMoon}</b> <span className="cal-term">{th ? w.list(r.good.map((g) => S.GOOD_DITHI[g].th)) : r.good.map((g) => `${S.GOOD_DITHI[g].th} (${DITHI_EN[g]})`).join(', ')}</span>
        </p>
      )}
      {r.bans.length > 0 && (
        <p className="bad-text">
          <b>{pc.noCeremony}</b> <span className="cal-term">{r.bans.map((b) => b.th).join(', ')}</span>
        </p>
      )}
      {r.akkhaniroth && <p className="small">{pc.avoidOnly(r.akkhaniroth)} <span className="cal-term">ดิถีอัคนิโรธ</span></p>}
      {r.riangmon && <p className="good-text small">{pick(W).aTraditionalWeddingDay} <span className="cal-term">ดิถีเรียงหมอน</span></p>}
      {mine && (
        <p className={`personal feel-${mine.feel}`}>
          <b>{pc.you.label}</b> {mine.feel === 'bad' ? pc.you.bad : mine.feel === 'good' ? pc.you.good(w.taksa[mine.place].text) : pc.you.plain(w.taksa[mine.place].text)}{' '}
          <span className="cal-term">{th ? `วัน${mine.place}ในทักษา` : `your ${w.taksa[mine.place].en} day (${mine.place}) in ทักษา`}</span>
        </p>
      )}
      <h4>{pick(W).watchesOfTheDay}</h4>
      <p className="small muted">
        {pick(W).each1HourWatch}{' '}
        {pc.watchHelp}
      </p>
      <div className="hours">
        {yams.map((y) => {
          const f = mePlanet ? taksaFeel(mePlanet, y.planet) : null
          return (
            <span key={`${y.night}${y.index}`} className={f ? `feel-${f.feel}` : ''} title={tr(THAI_WATCH_USE[y.planet], lang)}>
              {th ? (y.night ? 'กลางคืน' : 'กลางวัน') : y.night ? 'Night' : 'Day'} {y.index} {y.from}–{y.to} <b>{THAI_DIGIT[y.planet]} {DAY_PLANET_TH[y.planet]}</b>
              <small>{th ? (f ? ` ${f.place}ของคุณ` : '') : ` ${DAY_PLANET_EN[y.planet]}${f ? `, your ${TAKSA_TEXT[f.place].en.toLowerCase()}` : ''}`}</small>
            </span>
          )
        })}
      </div>
      <Tech art={pc.art}>
        <p>{th ? `จ.ศ. ${d.lunar.cs} ปี${S.yearAnimal(d.date).th}` : `Thai minor era (จ.ศ.) ${d.lunar.cs}, ปี${S.yearAnimal(d.date).th}`}</p>
        {r.bad.length > 0 && <p>{th ? `ดิถีร้ายตามตำรา ${r.bad.join(', ')}` : `Unlucky lunar-day names by the textbook: ${r.bad.join(', ')}.`}</p>}
        {r.mahasunMonth && <p>{pick(W).forThisLunarMonth}</p>}
        <p>{pick(W).moonMansion}</p>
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
            <p>{pick(W).planetsChangingSign}</p>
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
      </Tech>
    </section>
  )
}
