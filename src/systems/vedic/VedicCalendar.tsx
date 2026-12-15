import { useMemo, useState } from 'react'
import NumberInput from '../../shared/NumberInput'
import { activePerson, personLabel, usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import { BANGKOK, LUNAR_MONTHS, TARAS, panchangMonth, personalDay, type Limb, type PanchangDay, type Place } from './panchang'
import { vedicFromChart } from './reading'
import { KARANA_GLOSS, SPECIAL_TEXT, YOGA_GLOSS } from './texts'
import { NAKSHATRAS, RASHI, SIGN_EN, VARA, YOGAS, fmtTime, karanaName, nakLord, ordinal, tithiName } from './vedic'
import '../../calendar/calendar.css'
import './vedic.css'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const KEY = 'bazi.vedicCalendar'
const PLACE_KEY = 'bazi.vedicCalendarPlace'

function usePerson() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const p = s.people.find((x) => x.id === s.meId) ?? activePerson(s)
    const { chart } = chartFor(p.form, zi)
    if (!chart) return null
    const v = vedicFromChart(chart)
    const moon = v.grahas[1]
    const { latitude, longitude, timeZone, placeName } = chart.input
    const place: Place | null = latitude != null && longitude != null ? { name: placeName || p.form.place?.name || 'birth place', latitude, longitude, timeZone } : null
    return { name: personLabel(p, s.people.indexOf(p)), nak: moon.nak, moonSign: moon.sign, place }
  }, [s, zi])
}

const localIso = (ms: number, tz: string) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms))

export default function VedicCalendar() {
  const [ym, setYm] = useState<{ year: number; month: number }>(() => {
    const now = new Date()
    try {
      return { year: now.getFullYear(), month: now.getMonth() + 1, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
      return { year: now.getFullYear(), month: now.getMonth() + 1 }
    }
  })
  const [usePersonPlace, setUsePersonPlace] = useState(() => localStorage.getItem(PLACE_KEY) !== 'bangkok')
  const [selected, setSelected] = useState<string>()
  const me = usePerson()
  const set = (p: Partial<typeof ym>) => {
    const n = { ...ym, ...p }
    setYm(n)
    setSelected(undefined)
    localStorage.setItem(KEY, JSON.stringify(n))
  }
  const place = usePersonPlace && me?.place ? me.place : BANGKOK
  const ok = ym.year >= 1800 && ym.year <= 2200 && Math.abs(place.latitude) < 64
  const days = useMemo(() => (ok ? panchangMonth(ym.year, ym.month, place) : []), [ym, ok, place])
  const [nowMs] = useState(() => Date.now())
  const todayIso = localIso(nowMs, place.timeZone)
  const sel = days.find((d) => d.iso === selected)
  const first = days[0]?.weekday ?? 0
  const months = [...new Set(days.map((d) => `${d.amanta.adhika ? 'Adhika ' : ''}${LUNAR_MONTHS[d.amanta.month]}`))]

  return (
    <div className="calendar vd-cal">
      <h2>Hindu calendar पञ्चाङ्ग · Panchang</h2>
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
        <label>
          Place
          <select
            value={usePersonPlace && me?.place ? 'person' : 'bangkok'}
            onChange={(e) => {
              setUsePersonPlace(e.target.value === 'person')
              localStorage.setItem(PLACE_KEY, e.target.value)
            }}
          >
            {me?.place && <option value="person">{me.place.name} ({me.name}’s birth place)</option>}
            <option value="bangkok">Bangkok</option>
          </select>
        </label>
      </div>
      {!ok && <p className="error">This calendar covers 1800 to 2200, away from the polar circles.</p>}
      <p className="small muted">
        Times are for {place.name} ({place.timeZone}). Each Hindu day runs from sunrise to sunrise, so each square shows the tithi (lunar day) and nakshatra (Moon’s mansion) at sunrise. Lunar month{months.length > 1 ? 's' : ''} (amanta, new moon to new moon): {months.join(', ')}.
      </p>
      <div className="vd-legend">
        <span><i className="vd-key today" /> today</span>
        <span><i className="vd-key gen-good" /> generally good for new starts</span>
        <span><i className="vd-key gen-bad" /> avoid new starts (empty tithi, new moon, Bhadra or harsh yoga)</span>
        {me && (
          <>
            <span><i className="vd-key good" /> good for {me.name} (Tara Bala and Chandra Bala both strong)</span>
            <span><i className="vd-key bad" /> difficult for {me.name} (bad star or Moon 8th)</span>
          </>
        )}
        <span><b className="vd-mark holy">Ekadashi</b> fasting day and other holy days</span>
      </div>
      <div className="grid">
        {WEEK.map((w) => (
          <div key={w} className="wd">{w}</div>
        ))}
        {Array.from({ length: first }, (_, k) => <div key={`x${k}`} />)}
        {days.map((d) => {
          const pd = me ? personalDay(me.nak, me.moonSign, d) : null
          const t = d.tithis[0].index
          return (
            <button
              key={d.iso}
              className={`day ${d.iso === todayIso ? 'today' : ''} ${d.iso === selected ? 'selected' : ''} feel-${pd?.feel ?? 'neutral'} ${d.general === 'good' ? 'v-favourable' : d.general === 'avoid' ? 'v-challenging' : ''}`}
              onClick={() => setSelected(d.iso)}
            >
              <span className="date">{d.date.day}</span>
              <span className="vd-tithi">{t <= 15 ? 'Shu' : 'Kri'} {((t - 1) % 15) + 1} {tithiName(t).slice(0, 7)}</span>
              <span className="vd-nak">{NAKSHATRAS[d.nakshatras[0].index]}</span>
              {d.special.map((s) => (
                <span key={s} className="vd-mark holy">{s}</span>
              ))}
              {pd?.cb.house === 8 && <span className="vd-mark bad">Moon 8th</span>}
            </button>
          )
        })}
      </div>
      {sel && <DayDetail d={sel} place={place} me={me} />}
      <section>
        <h3>How to read this calendar</h3>
        <ul className="small">
          <li>Tithi: the lunar day, 12° of the Moon’s gain on the Sun. Shukla (Shu) is the waxing half, Krishna (Kri) the waning half.</li>
          <li>Rahu Kalam: an eighth of the daylight, by weekday, avoided for new ventures across South India.</li>
          <li>Tara Bala: the day’s nakshatra counted from your birth nakshatra; Chandra Bala: the day’s Moon sign counted from your Moon sign. Indian astrologers check both before choosing a day (muhurta).</li>
          <li>Ekadashi is marked by the sunrise (Smarta) rule. Positions use the Lahiri ayanamsa, so dates match most Indian panchangs; regional calendars can differ by a day for festivals.</li>
        </ul>
      </section>
    </div>
  )
}

function DayDetail({ d, place, me }: { d: PanchangDay; place: Place; me: ReturnType<typeof usePerson> }) {
  const tz = place.timeZone
  const t = (ms: number) => `${fmtTime(ms, tz)}${localIso(ms, tz) !== d.iso ? ' (next day)' : ''}`
  const until = (l: Limb) => (l.ends ? ` until ${t(l.ends)}` : '')
  const pd = me ? personalDay(me.nak, me.moonSign, d) : null
  const tithi0 = d.tithis[0].index
  const purnimanta = (d.amanta.month + (tithi0 > 15 ? 1 : 0)) % 12
  return (
    <section className="detail">
      <h3>
        {d.date.day} {MONTHS[d.date.month - 1]} {d.date.year}, {VARA[d.weekday]} ({WEEK[d.weekday]})
      </h3>
      <p className="small">
        Lunar month <b>{d.amanta.adhika ? 'Adhika ' : ''}{LUNAR_MONTHS[d.amanta.month]}</b> (amanta, the South and West Indian count){purnimanta !== d.amanta.month ? <>; <b>{LUNAR_MONTHS[purnimanta]}</b> in the purnimanta count used in the North</> : null}.
      </p>
      <div className="vd-times">
        <span>Sunrise <b>{t(d.sunrise)}</b></span>
        <span>Sunset <b>{t(d.sunset)}</b></span>
        <span className="bad-text">Rahu Kalam <b>{t(d.rahuKalam[0])}–{t(d.rahuKalam[1])}</b></span>
        <span>Yamaganda {t(d.yamaganda[0])}–{t(d.yamaganda[1])}</span>
        <span>Gulika {t(d.gulika[0])}–{t(d.gulika[1])}</span>
        <span className="good-text">Abhijit muhurta {t(d.abhijit[0])}–{t(d.abhijit[1])}</span>
      </div>
      <ul>
        <li>
          <b>Tithi</b>:{' '}
          {d.tithis.map((x, i) => (
            <span key={i}>{i ? ', then ' : ''}{x.index <= 15 ? 'Shukla' : 'Krishna'} {tithiName(x.index)}{until(x)}</span>
          ))}
        </li>
        <li>
          <b>Nakshatra</b>:{' '}
          {d.nakshatras.map((x, i) => (
            <span key={i}>{i ? ', then ' : ''}{NAKSHATRAS[x.index]} (lord {nakLord(x.index)}){until(x)}</span>
          ))}
        </li>
        <li>
          <b>Yoga</b>:{' '}
          {d.yogas.map((x, i) => (
            <span key={i}>{i ? ', then ' : ''}{YOGAS[x.index]} ({YOGA_GLOSS[x.index]}){until(x)}</span>
          ))}
        </li>
        <li>
          <b>Karana</b>:{' '}
          {d.karanas.map((x, i) => (
            <span key={i}>{i ? ', then ' : ''}{karanaName(x.index)}{until(x)}</span>
          ))}
          <span className="small muted"> ({KARANA_GLOSS[karanaName(d.karanas[0].index)]})</span>
        </li>
        <li>
          <b>Moon</b> in {RASHI[d.moonSign]} ({SIGN_EN[d.moonSign]}){d.moonSignChange ? `, entering ${RASHI[d.moonSignChange.sign]} at ${t(d.moonSignChange.at)}` : ''} · <b>Sun</b> in {RASHI[d.sunSign]}
          {d.sankranti ? `, entering ${RASHI[d.sankranti.sign]} at ${t(d.sankranti.at)} (${RASHI[d.sankranti.sign]} Sankranti)` : ''}
        </li>
      </ul>
      {d.special.map((s) => (
        <p key={s} className="good-text"><b>{s}</b>: {SPECIAL_TEXT[s]}.</p>
      ))}
      {d.general === 'good' && <p className="good-text">A generally good day for new beginnings at sunrise: a favourable tithi and yoga, and no Bhadra.</p>}
      {d.cautions.length > 0 && <p className="bad-text">At sunrise: {d.cautions.join(', ')}. {d.general === 'avoid' ? 'Avoid starting important things.' : 'A mild caution for new starts.'}</p>}
      {pd && me && (
        <p className={`personal v-${pd.feel === 'good' ? 'favourable' : pd.feel === 'bad' ? 'challenging' : 'mixed'}`}>
          <b>For {me.name}:</b> the nakshatra at sunrise is your {ordinal(pd.tara + 1)} tara, <b>{TARAS[pd.tara].name}</b> ({TARAS[pd.tara].en}): {TARAS[pd.tara].text}. The Moon is in the {ordinal(pd.cb.house)} sign from your Moon sign: {pd.cb.label}.
        </p>
      )}
    </section>
  )
}
