import { useMemo, useState } from 'react'
import NumberInput from '../../shared/NumberInput'
import { activePerson, personLabel, usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import { BANGKOK, LUNAR_MONTHS, TARAS, panchangMonth, personalDay, type Limb, type PanchangDay, type Place } from './panchang'
import { vedicFromChart } from './reading'
import { KARANA_GLOSS, SPECIAL_TEXT, YOGA_GLOSS } from './texts'
import { KARANA_GLOSS_TH, KARANA_NAME_TH, LUNAR_MONTH_TH, SPECIAL_NAME_TH, SPECIAL_TH, TARA_TH, VARA_TH, WEEKDAY_TH, YOGA_GLOSS_TH, YOGA_NAME_TH, tithiNameTh } from './texts.th'
import { NAKSHATRA_TH, SIGN_TH } from 'suriyayatra'
import { tr, useLang, getLang } from '../../i18n/lang'
import { thaiList } from '../../i18n/thai'
import { NAKSHATRAS, RASHI, SIGN_EN, VARA, YOGAS, fmtTime, karanaName, nakLord, ordinal, tithiName } from './vedic'
import '../../calendar/calendar.css'
import './vedic.css'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS_TH = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
const GRAHA_TH = { Sun: 'อาทิตย์', Moon: 'จันทร์', Mars: 'อังคาร', Mercury: 'พุธ', Jupiter: 'พฤหัสบดี', Venus: 'ศุกร์', Saturn: 'เสาร์', Rahu: 'ราหู', Ketu: 'เกตุ' } as const
const WEEK_TH = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
/** Thai for the sunrise cautions panchang.ts gives in English. */
const CAUTION_TH: Record<string, string> = {
  'Rikta (empty) tithi': 'ดิถีริกตา (ดิถีว่าง)',
  'Amavasya, the new moon': 'วันดับ (อมาวสยา)',
  'inauspicious yoga': 'โยคไม่ดี',
  'Vishti (Bhadra) karana': 'กรณวิษฏิ (ภัทรา)',
}
/** Chandra Bala in Thai, from the house the day's Moon is in. */
const chandraTh = (cb: { house: number; good: boolean | null }) =>
  cb.house === 8 ? 'จันทราษฏมะ (ดวงจันทร์อยู่ภพที่ 8) เป็นวันที่อ่อนไหวที่สุดของเดือน' : cb.good ? 'ดวงจันทร์มีกำลัง' : cb.good === false ? 'ดวงจันทร์อ่อนกำลัง' : 'ดวงจันทร์กำลังปานกลาง'
/** "ขึ้น 4 ค่ำ" or "แรม 15 ค่ำ": the Thai way to name a lunar day. */
const tithiDay = (t: number) => `${t <= 15 ? 'ขึ้น' : 'แรม'} ${((t - 1) % 15) + 1} ค่ำ`
const placeTh = (name: string) => (name === BANGKOK.name ? 'กรุงเทพฯ' : name === 'birth place' ? 'สถานที่เกิด' : name)
const KEY = 'bazi.vedicCalendar'
const PLACE_KEY = 'bazi.vedicCalendarPlace'

function usePerson() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const p = activePerson(s)
    const { chart } = chartFor(p.form, zi)
    if (!chart) return null
    const v = vedicFromChart(chart)
    const moon = v.grahas[1]
    const { latitude, longitude, timeZone, placeName } = chart.input
    const place: Place | null = latitude != null && longitude != null ? { name: placeName || p.form.place?.name || 'birth place', latitude, longitude, timeZone } : null
    return { name: personLabel(p, s.people.indexOf(p), getLang()), nak: moon.nak, moonSign: moon.sign, place }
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
  const [lang] = useLang()
  const th = lang === 'th'
  const months = [...new Set(days.map((d) => (th ? `${d.amanta.adhika ? 'อธิก' : ''}${LUNAR_MONTH_TH[d.amanta.month]}` : `${d.amanta.adhika ? 'Adhika ' : ''}${LUNAR_MONTHS[d.amanta.month]}`)))]

  return (
    <div className="calendar vd-cal">
      <h2>{tr({ en: 'Hindu calendar पञ्चाङ्ग · Panchang', th: 'ปฏิทินฮินดู पञ्चाङ्ग · ปัญจางค์' })}</h2>
      <div className="controls">
        <label>
          {tr({ en: 'Year', th: 'ปี (ค.ศ.)' })} <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          {tr({ en: 'Month', th: 'เดือน' })}
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {MONTHS.map((m, k) => (
              <option key={m} value={k + 1}>{th ? MONTHS_TH[k] : m}</option>
            ))}
          </select>
        </label>
        <label>
          {tr({ en: 'Place', th: 'สถานที่' })}
          <select
            value={usePersonPlace && me?.place ? 'person' : 'bangkok'}
            onChange={(e) => {
              setUsePersonPlace(e.target.value === 'person')
              localStorage.setItem(PLACE_KEY, e.target.value)
            }}
          >
            {me?.place && <option value="person">{th ? `${placeTh(me.place.name)} (สถานที่เกิดของ${me.name})` : `${me.place.name} (${me.name}’s birth place)`}</option>}
            <option value="bangkok">{tr({ en: 'Bangkok', th: 'กรุงเทพฯ' })}</option>
          </select>
        </label>
      </div>
      {!ok && <p className="error">{tr({ en: 'This calendar covers 1800 to 2200, away from the polar circles.', th: 'ปฏิทินนี้ใช้ได้ตั้งแต่ปี 1800 ถึง 2200 และใช้ไม่ได้ในเขตขั้วโลก' })}</p>}
      <p className="small muted">
        {th
          ? `เวลาทั้งหมดเป็นเวลาของ${placeTh(place.name)} (${place.timeZone}) วันแบบฮินดูนับจากพระอาทิตย์ขึ้นถึงพระอาทิตย์ขึ้นวันถัดไป แต่ละช่องจึงบอกดิถี (วันทางจันทรคติ) และฤกษ์ (ที่อยู่ของดวงจันทร์) ตอนพระอาทิตย์ขึ้น เดือนจันทรคติ (แบบอมานตะ นับจากวันดับถึงวันดับ): ${months.join(' ')}`
          : `Times are for ${place.name} (${place.timeZone}). Each Hindu day runs from sunrise to sunrise, so each square shows the tithi (lunar day) and nakshatra (Moon’s mansion) at sunrise. Lunar month${months.length > 1 ? 's' : ''} (amanta, new moon to new moon): ${months.join(', ')}.`}
      </p>
      <div className="vd-legend">
        <span><i className="vd-key today" /> {tr({ en: 'today', th: 'วันนี้' })}</span>
        <span><i className="vd-key gen-good" /> {tr({ en: 'generally good for new starts', th: 'โดยรวมเหมาะกับการเริ่มเรื่องใหม่' })}</span>
        <span><i className="vd-key gen-bad" /> {tr({ en: 'avoid new starts (empty tithi, new moon, Bhadra or harsh yoga)', th: 'ไม่ควรเริ่มเรื่องใหม่ (ดิถีว่าง วันดับ ภัทรา หรือโยคร้าย)' })}</span>
        {me && (
          <>
            <span><i className="vd-key good" /> {th ? `ดีสำหรับ${me.name} (ตาราพละและจันทรพละดีทั้งคู่)` : `good for ${me.name} (Tara Bala and Chandra Bala both strong)`}</span>
            <span><i className="vd-key bad" /> {th ? `ยากสำหรับ${me.name} (ฤกษ์ไม่ดี หรือดวงจันทร์อยู่ภพที่ 8)` : `difficult for ${me.name} (bad star or Moon 8th)`}</span>
          </>
        )}
        <span><b className="vd-mark holy">{tr({ en: 'Ekadashi', th: 'เอกาทศี' })}</b> {tr({ en: 'fasting day and other holy days', th: 'วันถือศีลอดและวันศักดิ์สิทธิ์อื่นๆ' })}</span>
      </div>
      <div className="grid">
        {(th ? WEEK_TH : WEEK).map((w) => (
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
              <span className="vd-tithi">{th ? tithiDay(t) : `${t <= 15 ? 'Shu' : 'Kri'} ${((t - 1) % 15) + 1} ${tithiName(t).slice(0, 7)}`}</span>
              <span className="vd-nak">{th ? NAKSHATRA_TH[d.nakshatras[0].index] : NAKSHATRAS[d.nakshatras[0].index]}</span>
              {d.special.map((s) => (
                <span key={s} className="vd-mark holy">{th ? SPECIAL_NAME_TH[s] : s}</span>
              ))}
              {pd?.cb.house === 8 && <span className="vd-mark bad">{tr({ en: 'Moon 8th', th: 'จันทร์ภพ 8' })}</span>}
            </button>
          )
        })}
      </div>
      {sel && (th ? <DayDetailTh d={sel} place={place} me={me} /> : <DayDetail d={sel} place={place} me={me} />)}
      {th ? (
        <section>
          <h3>วิธีอ่านปฏิทินนี้</h3>
          <ul className="small">
            <li>ดิถี: วันทางจันทรคติ คือช่วงที่ดวงจันทร์เดินห่างจากดวงอาทิตย์เพิ่มขึ้น 12° ข้างขึ้นเรียกศุกลปักษ์ ข้างแรมเรียกกฤษณปักษ์ ในช่องเขียนแบบไทยว่าขึ้นหรือแรมกี่ค่ำ</li>
            <li>ราหูกาล: ช่วงไม่ดีที่ปฏิทินฮินดูทุกฉบับระบุไว้ ยาวหนึ่งในแปดของช่วงกลางวัน ตำแหน่งเปลี่ยนไปตามวันในสัปดาห์ ทางอินเดียใต้เลี่ยงการเริ่มเรื่องสำคัญในช่วงนี้</li>
            <li>ตาราพละ: นับฤกษ์ของวันจากฤกษ์เกิดของคุณ ส่วนจันทรพละ: นับราศีของดวงจันทร์วันนั้นจากราศีดวงจันทร์ตอนเกิด โหรอินเดียดูทั้งสองอย่างก่อนหาฤกษ์ดี (มุหูรตะ)</li>
            <li>เอกาทศีนับตามดิถีตอนพระอาทิตย์ขึ้น (แบบสมารตะ) ตำแหน่งดาวใช้อยนางศ์ลาหิรี วันที่จึงตรงกับปัญจางค์อินเดียส่วนใหญ่ แต่ปฏิทินบางท้องถิ่นอาจกำหนดวันเทศกาลต่างไปหนึ่งวัน</li>
          </ul>
        </section>
      ) : (
      <section>
        <h3>How to read this calendar</h3>
        <ul className="small">
          <li>Tithi: the lunar day, 12° of the Moon’s gain on the Sun. Shukla (Shu) is the waxing half, Krishna (Kri) the waning half.</li>
          <li>Rahu Kalam: an eighth of the daylight, by weekday, avoided for new ventures across South India.</li>
          <li>Tara Bala: the day’s nakshatra counted from your birth nakshatra; Chandra Bala: the day’s Moon sign counted from your Moon sign. Indian astrologers check both before choosing a day (muhurta).</li>
          <li>Ekadashi is marked by the sunrise (Smarta) rule. Positions use the Lahiri ayanamsa, so dates match most Indian panchangs; regional calendars can differ by a day for festivals.</li>
        </ul>
      </section>
      )}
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

/** The day in Thai. Same facts as DayDetail; the English one feeds nothing else. */
function DayDetailTh({ d, place, me }: { d: PanchangDay; place: Place; me: ReturnType<typeof usePerson> }) {
  const tz = place.timeZone
  const t = (ms: number) => `${fmtTime(ms, tz)} น.${localIso(ms, tz) !== d.iso ? ' (วันถัดไป)' : ''}`
  const until = (l: Limb) => (l.ends ? ` ถึง ${t(l.ends)}` : '')
  const pd = me ? personalDay(me.nak, me.moonSign, d) : null
  const tithi0 = d.tithis[0].index
  const purnimanta = (d.amanta.month + (tithi0 > 15 ? 1 : 0)) % 12
  const then = (i: number) => (i ? ' แล้วเป็น' : '')
  return (
    <section className="detail">
      <h3>
        {WEEKDAY_TH[d.weekday]}ที่ {d.date.day} {MONTHS_TH[d.date.month - 1]} {d.date.year} ({VARA_TH[d.weekday]})
      </h3>
      <p className="small">
        เดือนจันทรคติ <b>{d.amanta.adhika ? 'อธิก' : ''}{LUNAR_MONTH_TH[d.amanta.month]}</b> (แบบอมานตะ ที่อินเดียใต้และตะวันตกใช้)
        {purnimanta !== d.amanta.month ? <> ส่วนแบบปูรณิมานตะที่ทางเหนือใช้คือเดือน<b>{LUNAR_MONTH_TH[purnimanta]}</b></> : null}
      </p>
      <div className="vd-times">
        <span>พระอาทิตย์ขึ้น <b>{t(d.sunrise)}</b></span>
        <span>พระอาทิตย์ตก <b>{t(d.sunset)}</b></span>
        <span className="bad-text" title="ช่วงไม่ดีที่ปฏิทินฮินดูทุกฉบับระบุไว้ อย่าเริ่มเรื่องสำคัญตอนนี้">ราหูกาล <b>{t(d.rahuKalam[0])}–{t(d.rahuKalam[1])}</b></span>
        <span>ยมฆัณฏะ {t(d.yamaganda[0])}–{t(d.yamaganda[1])}</span>
        <span>คุลิกะ {t(d.gulika[0])}–{t(d.gulika[1])}</span>
        <span className="good-text" title="ช่วงชนะราวเที่ยงวันท้องถิ่น เริ่มได้แทบทุกเรื่อง">อภิชิตมุหูรตะ {t(d.abhijit[0])}–{t(d.abhijit[1])}</span>
      </div>
      <ul>
        <li>
          <b>ดิถี</b>:{' '}
          {d.tithis.map((x, i) => (
            <span key={i}>{then(i)}{x.index <= 15 ? 'ศุกลปักษ์' : 'กฤษณปักษ์'} {tithiNameTh(x.index)} ({tithiDay(x.index)}){until(x)}</span>
          ))}
        </li>
        <li>
          <b>ฤกษ์</b>:{' '}
          {d.nakshatras.map((x, i) => (
            <span key={i}>{then(i)}{NAKSHATRA_TH[x.index]} (เจ้าฤกษ์คือดาว{GRAHA_TH[nakLord(x.index)]}){until(x)}</span>
          ))}
        </li>
        <li>
          <b>โยค</b>:{' '}
          {d.yogas.map((x, i) => (
            <span key={i}>{then(i)}{YOGA_NAME_TH[x.index]} ({YOGA_GLOSS_TH[x.index]}){until(x)}</span>
          ))}
        </li>
        <li>
          <b>กรณ</b>:{' '}
          {d.karanas.map((x, i) => (
            <span key={i}>{then(i)}{KARANA_NAME_TH[karanaName(x.index)] ?? karanaName(x.index)}{until(x)}</span>
          ))}
          <span className="small muted"> ({KARANA_GLOSS_TH[karanaName(d.karanas[0].index)]})</span>
        </li>
        <li>
          <b>ดวงจันทร์</b>อยู่ราศี{SIGN_TH[d.moonSign]}{d.moonSignChange ? ` ย้ายเข้าราศี${SIGN_TH[d.moonSignChange.sign]}เวลา ${t(d.moonSignChange.at)}` : ''} · <b>ดวงอาทิตย์</b>อยู่ราศี{SIGN_TH[d.sunSign]}
          {d.sankranti ? ` ย้ายเข้าราศี${SIGN_TH[d.sankranti.sign]}เวลา ${t(d.sankranti.at)} (สงกรานต์ราศี${SIGN_TH[d.sankranti.sign]})` : ''}
        </li>
      </ul>
      {d.special.map((s) => (
        <p key={s} className="good-text"><b>{SPECIAL_NAME_TH[s]}</b>: {SPECIAL_TH[s]}</p>
      ))}
      {d.general === 'good' && <p className="good-text">โดยรวมเป็นวันดีสำหรับการเริ่มเรื่องใหม่ตอนพระอาทิตย์ขึ้น ดิถีและโยคดี และไม่มีภัทรา</p>}
      {d.cautions.length > 0 && <p className="bad-text">ตอนพระอาทิตย์ขึ้นมี{thaiList(d.cautions.map((c) => CAUTION_TH[c] ?? c))} {d.general === 'avoid' ? 'ไม่ควรเริ่มเรื่องสำคัญ' : 'ระวังเล็กน้อยถ้าจะเริ่มเรื่องใหม่'}</p>}
      {pd && me && (
        <p className={`personal v-${pd.feel === 'good' ? 'favourable' : pd.feel === 'bad' ? 'challenging' : 'mixed'}`}>
          <b>สำหรับ{me.name}:</b> ฤกษ์ตอนพระอาทิตย์ขึ้นเป็นตาราที่ {pd.tara + 1} ของคุณ คือ<b>{TARA_TH[pd.tara].name}</b> ({TARA_TH[pd.tara].en}) {TARA_TH[pd.tara].text} ดวงจันทร์อยู่ราศีที่ {pd.cb.house} นับจากราศีดวงจันทร์ตอนเกิด: {chandraTh(pd.cb)}
        </p>
      )}
    </section>
  )
}

