import { useMemo, useState } from 'react'
import { KEYS, useMonthState } from '../../core/store'
import NumberInput from '../../shared/NumberInput'
import { activePerson, usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import { POINT_GLYPH, SIGN_GLYPH, placePoint, BODIES, type Point } from '../../astro/ephemeris'
import { pick, tr, useLang } from '../../i18n/lang'
import { transits, westernChart } from './western'
import { planetaryHours, retroPeriods, westernMonth, type WDay, type WEvent } from './westernDays'
import { WESTERN_WORDS, type Key, type WesternWords } from './words'
import { WESTERN_CAL } from './plainCalendar'
import Tech from '../../calendar/Tech'
import '../../calendar/calendar.css'
import './western.css'

/** Bangkok as this calendar has always placed it, a little finer than core's BANGKOK, so its planetary hours stay where they were. */
const WESTERN_BANGKOK = { latitude: 13.7563, longitude: 100.5018 }
const hm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
const dm = (d: Date, w: WesternWords) => `${d.getDate()} ${w === WESTERN_WORDS.en ? w.months[d.getMonth()].slice(0, 3) : w.months[d.getMonth()]}`

function useMe() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const me = activePerson(s)
    const { chart } = chartFor(me.form, zi)
    if (!chart) return null
    const { latitude, longitude } = chart.input
    const natal = westernChart(chart.utcMillis, { timeKnown: !!chart.input.time, latitude, longitude })
    return { name: me.form.name.trim() || 'you', natal, place: latitude != null && longitude != null ? { latitude, longitude } : null }
  }, [s, zi])
}

const GLYPH = ['●', '◐', '○', '◑']
const ECLIPSE_TH: Record<string, string> = { total: 'เต็มดวง', partial: 'บางส่วน', annular: 'วงแหวน', penumbral: 'เงามัว', hybrid: 'ผสม' }

function eventText(e: WEvent, w: WesternWords): string {
  const en = w === WESTERN_WORDS.en
  if (e.kind === 'ingress') return en ? `${POINT_GLYPH[e.body]} ${e.body} enters ${SIGN_GLYPH[e.to]} ${e.to}` : `${POINT_GLYPH[e.body]} ${w.label[e.body]}ย้ายเข้า ${SIGN_GLYPH[e.to]} ${w.sign[e.to]}`
  if (e.kind === 'station') return en ? `${POINT_GLYPH[e.body]} ${e.body} turns ${e.direct ? 'direct' : 'retrograde'}` : `${POINT_GLYPH[e.body]} ${w.label[e.body]}${e.direct ? 'เดินหน้า' : 'เดินถอยหลัง'}`
  if (e.kind === 'phase') return `${GLYPH[e.quarter]} ${w.quarter[e.quarter].name}`
  return en ? `${e.solar ? 'Solar' : 'Lunar'} eclipse (${e.type})` : `${e.solar ? 'สุริยุปราคา' : 'จันทรุปราคา'} (${ECLIPSE_TH[e.type] ?? e.type})`
}

export default function WesternCalendar() {
  const [ym, setYm] = useMonthState(KEYS.westernCalendar)
  const [selected, setSelected] = useState<string>()
  const me = useMe()
  const [lang] = useLang()
  const w = pick(WESTERN_WORDS, lang)
  const pc = WESTERN_CAL[lang]
  const set = (p: Partial<typeof ym>) => {
    setYm(p)
  }
  const ok = ym.year >= 1700 && ym.year <= 2200
  const days = useMemo(() => (ok ? westernMonth(ym.year, ym.month) : []), [ym, ok])
  const retro = useMemo(() => (ok ? retroPeriods(ym.year) : []), [ym.year, ok])
  const sel = days.find((d) => d.iso === selected)
  const sunSign = me?.natal.planets[0].sign
  const ascSign = me?.natal.asc?.sign

  return (
    <div className="calendar">
      <h2>{tr({ en: 'Western astrology calendar', th: 'ปฏิทินโหราศาสตร์ตะวันตก' })}</h2>
      <div className="controls">
        <label>
          {tr({ en: 'Year', th: 'ปี' })} <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          {tr({ en: 'Month', th: 'เดือน' })}
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {w.months.map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      {!ok && <p className="error">{tr({ en: 'This calendar covers 1700 to 2200.', th: 'ปฏิทินนี้ครอบคลุมปี 1700 ถึง 2200' })}</p>}
      <p className="small muted">
        {tr({
          en: "Times are in this device's time zone. Each day shows the Moon's sign at noon, moon phases, planets changing sign and planets turning backwards (retrograde) or forwards.",
          th: 'เวลาทั้งหมดเป็นเวลาตามเขตเวลาของเครื่องนี้ แต่ละวันบอกราศีของดาวจันทร์ตอนเที่ยง ข้างขึ้นข้างแรม ดาวที่ย้ายราศี และดาวที่เริ่มเดินถอยหลังหรือกลับมาเดินหน้า',
        })}
        {me && sunSign && (
          <>
            {' '}
            {lang === 'th'
              ? `วันที่ดาวจันทร์อยู่ราศีอาทิตย์ของคุณ (${w.sign[sunSign]})${ascSign ? ` หรือราศีลัคนา (${w.sign[ascSign]})` : ''} จะขีดเส้นใต้ไว้ วันแบบนี้คุณมักรู้สึกเป็นตัวเองและมีคนสังเกตเห็นมากขึ้น`
              : `Days when the Moon is in your Sun sign (${sunSign})${ascSign ? ` or rising sign (${ascSign})` : ''} are underlined: you tend to feel more yourself and noticed.`}
          </>
        )}
      </p>
      <div className="grid">
        {w.weekdays.map((d) => (
          <div key={d} className="wd">{d}</div>
        ))}
        {Array.from({ length: days[0]?.date.getDay() ?? 0 }, (_, k) => <div key={`x${k}`} />)}
        {days.map((d) => {
          const mine = me && (d.moonSign === sunSign || d.moonSign === ascSign)
          return (
            <button key={d.iso} className={`day ${mine ? 'v-favourable' : ''} ${d.iso === selected ? 'selected' : ''}`} onClick={() => setSelected(d.iso)}>
              <span className="date">{d.date.getDate()}</span>
              <span className="plain-word" title={pc.moodLine(pc.mood[d.moonSign].text)}>{pc.mood[d.moonSign].short}</span>
              {d.events
                .filter((e) => e.kind !== 'ingress' || e.body !== 'Moon')
                .map((e, i) => (
                  <span key={i} className={`term ${e.kind === 'phase' || e.kind === 'eclipse' ? 'jie' : ''}`} title={eventText(e, w)}>
                    {e.kind === 'station' ? `${POINT_GLYPH[e.body]} ${w.label[e.body]} ${e.direct ? pc.forwards : pc.backwards}` : lang === 'th' ? eventText(e, w) : eventText(e, w).split(' ').slice(0, e.kind === 'phase' ? 3 : 4).join(' ')}
                  </span>
                ))}
              <span className="cal-term" title={w.sign[d.moonSign]}>☽ {SIGN_GLYPH[d.moonSign]} {lang === 'th' ? w.sign[d.moonSign].replace('ราศี', '') : d.moonSign.slice(0, 3)}</span>
            </button>
          )
        })}
      </div>
      {sel && <WesternDayDetail d={sel} me={me} w={w} />}
      <section>
        <h3>{tr({ en: `Retrograde periods in ${ym.year}`, th: `ช่วงดาวเดินถอยหลังในปี ${ym.year}` })}</h3>
        <p className="small muted">
          {tr({
            en: 'When a planet seems to move backwards, its matters slow down and come back for review. Mercury retrograde is the best known: double-check messages, travel and contracts.',
            th: 'เมื่อดาวดูเหมือนเดินถอยหลัง เรื่องที่ดาวนั้นดูแลจะช้าลงและวนกลับมาให้ทบทวน ที่รู้จักกันมากที่สุดคือดาวพุธเดินถอยหลัง ช่วงนั้นให้ตรวจข้อความ การเดินทาง และสัญญาให้ดีอีกรอบ',
          })}
        </p>
        <ul className="small">
          {retro.map((r, i) => (
            <li key={i}>
              {POINT_GLYPH[r.body]} {w.label[r.body]}: {dm(r.from, w)} {r.from.getFullYear()} {tr({ en: 'to', th: 'ถึง' })} {dm(r.to, w)} {r.to.getFullYear()}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export function WesternDayDetail({ d, me, w }: { d: WDay; me: ReturnType<typeof useMe>; w: WesternWords }) {
  const pc = WESTERN_CAL[w === WESTERN_WORDS.en ? 'en' : 'th']
  const noon = new Date(d.date.getFullYear(), d.date.getMonth(), d.date.getDate(), 12)
  const place = me?.place ?? WESTERN_BANGKOK
  const hours = planetaryHours(d.date, place.latitude, place.longitude)
  const trs = me ? transits(me.natal, noon) : []
  const en = w === WESTERN_WORDS.en
  const phaseAngle = d.phase
  const phaseName = w.phaseName[['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'][Math.floor((((phaseAngle + 22.5) % 360) + 360) % 360 / 45) % 8]]
  const nowHour = hours?.find((h) => h.from <= new Date() && new Date() < h.to)
  return (
    <section className="detail">
      <h3>
        {d.date.getDate()} {w.months[d.date.getMonth()]} {d.date.getFullYear()} ({w.weekdays[d.date.getDay()]})
      </h3>
      <p>
        {tr({ en: 'Moon in', th: 'ดาวจันทร์อยู่' })} <b>{SIGN_GLYPH[d.moonSign]} {w.sign[d.moonSign]}</b> {tr({ en: 'at noon', th: 'ตอนเที่ยง' })} · {phaseName}, {tr({ en: '', th: 'สว่าง ' })}
        {Math.round(((1 - Math.cos((phaseAngle * Math.PI) / 180)) / 2) * 100)}%{en ? ' lit' : ''}
      </p>
      <p>
        <b>{pc.mood[d.moonSign].short}:</b> {pc.moodLine(pc.mood[d.moonSign].text)}
      </p>
      {d.events.length > 0 && (
        <ul>
          {d.events.map((e, i) => (
            <li key={i}>
              {hm(e.at)}: {eventText(e, w)}
              {e.kind === 'phase' ? (en ? `, ${w.quarter[e.quarter].text}.` : ` ${w.quarter[e.quarter].text}`) : ''}
              {e.kind === 'ingress' && e.body !== 'Moon' ? (en ? `: ${w.pointText[e.body].role} takes on the style of ${e.to}.` : ` เรื่อง${w.pointText[e.body].role}จะออกมาในแบบของ${w.sign[e.to]}`) : ''}
              {e.kind === 'station'
                ? en
                  ? e.direct
                    ? ': its matters start moving forward again.'
                    : ': its matters slow down and come back for review.'
                  : e.direct
                    ? ' เรื่องที่ดาวนี้ดูแลเริ่มเดินหน้าอีกครั้ง'
                    : ' เรื่องที่ดาวนี้ดูแลจะช้าลงและวนกลับมาให้ทบทวน'
                : ''}
            </li>
          ))}
        </ul>
      )}
      {me && (
        <>
          <h4>{en ? `Slow planets touching ${me.name === 'you' ? 'your' : `${me.name}'s`} chart` : `ดาวเคลื่อนช้าที่ทำมุมกับดวงของ${me.name === 'you' ? 'คุณ' : me.name}`}</h4>
          {trs.length ? (
            <ul className="small">
              {trs.map((a, i) => (
                <li key={i} className={a.nature === 'tension' ? 'tension' : a.nature === 'harmony' ? 'harmony' : ''}>
                  {en
                    ? `${w.label[a.a as Key]} ${a.glyph} your ${w.label[a.b as Key]} (${a.name.toLowerCase()}, ${a.orb}°): ${w.aspectText[a.name]}.`
                    : `${w.label[a.a as Key]}จร ${a.glyph} ${w.label[a.b as Key]}ของคุณ (${w.aspectName[a.name]} ${a.orb}°) ทั้งสองเรื่อง${w.aspectText[a.name]}`}
                </li>
              ))}
            </ul>
          ) : (
            <p className="small">{tr({ en: 'No exact slow-planet aspects to your chart on this day.', th: 'วันนี้ไม่มีดาวเคลื่อนช้าดวงไหนทำมุมตรงกับดวงของคุณ' })}</p>
          )}
        </>
      )}
      {hours && (
        <>
          <h4>{tr({ en: 'Planetary hours', th: 'ชั่วโมงดาว' })}</h4>
          <p className="small muted">
            {en
              ? `An old European and Arabic tradition: each daylight and night-time hour (a twelfth of the time from sunrise to sunset, or sunset to sunrise) is ruled by a planet. Worked out for ${me?.place ? 'your birth place' : 'Bangkok'}.`
              : `ตำราเก่าของยุโรปและอาหรับ แบ่งกลางวัน (พระอาทิตย์ขึ้นถึงตก) และกลางคืน (ตกถึงขึ้น) ออกเป็นช่วงละ 12 ชั่วโมง แต่ละชั่วโมงมีดาวดวงหนึ่งเป็นเจ้า คำนวณตาม${me?.place ? 'สถานที่เกิดของคุณ' : 'กรุงเทพฯ'}`}
          </p>
          <div className="hours">
            {hours.map((h) => (
              <span key={`${h.night}${h.index}`} className={nowHour === h ? 'now-hour' : ''} title={w.hourUse[h.ruler]}>
                {hm(h.from)}–{hm(h.to)} <b>{POINT_GLYPH[h.ruler as Point]} {w.label[h.ruler]}</b>
              </span>
            ))}
          </div>
          <ul className="small">
            {Object.entries(w.hourLine).map(([k, v]) => (
              <li key={k}>
                {POINT_GLYPH[k as Point]} {v}
              </li>
            ))}
          </ul>
        </>
      )}
      <Tech art={pc.art}>
        <p>{tr({ en: 'Planets at noon', th: 'ตำแหน่งดาวตอนเที่ยง' })}</p>
        <div className="hours">
          {BODIES.map((b) => {
            const p = placePoint(b, noon)
            return (
              <span key={b}>
                {POINT_GLYPH[b]} {w.label[b]} <b>{w.deg(p)}</b>
                {p.retrograde ? ' ℞' : ''}
              </span>
            )
          })}
        </div>
      </Tech>
    </section>
  )
}
