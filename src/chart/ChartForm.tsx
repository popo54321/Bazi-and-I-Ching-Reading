import { useEffect, useRef, useState } from 'react'
import type { Gender, ZiHourRule } from './engine/chart'
import { BUILT_IN_PLACES, searchPlaces, type Place } from './engine/places'
import type { FormState } from './formState'
import { artTimeOf, type ArtTime } from './engine/artTime'
import { useT } from '../core/text'

export interface TimeNotes {
  solar?: string
  zi?: string
  saju?: string
  ziwei?: string
  thai?: string
}

interface Props {
  value: FormState
  onChange: (f: FormState) => void
  /** What the time choices do to this particular birth. */
  timeNotes?: TimeNotes
  /** Show the details read-only (a locked person). */
  locked?: boolean
}

export default function ChartForm({ value: f, onChange, timeNotes, locked = false }: Props) {
  const t = useT()
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => onChange({ ...f, [k]: v })
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Place[]>([])
  const [searching, setSearching] = useState(false)
  const abort = useRef<AbortController | null>(null)

  useEffect(() => {
    if (query.trim().length < 2) return
    const timer = setTimeout(() => {
      abort.current?.abort()
      const ac = new AbortController()
      abort.current = ac
      setSearching(true)
      searchPlaces(query, ac.signal)
        .then(setResults)
        .catch(() => {})
        .finally(() => setSearching(false))
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const manual = f.place === null

  return (
    <form className={`card chart-form${locked ? ' locked' : ''}`} onSubmit={(e) => e.preventDefault()}>
      <fieldset className="lock-fieldset" disabled={locked}>
      <div className="row">
        <label>
          {t('Name', 'ชื่อ')} <span className="muted small">{t('(optional)', '(ไม่ใส่ก็ได้)')}</span>
          <input value={f.name} onChange={(e) => set('name', e.target.value)} placeholder={t('e.g. Po', 'เช่น โป')} />
        </label>
        <label>
          {t('Birth date', 'วันเกิด')}
          <input type="date" value={f.date} min="1800-01-01" max="2200-12-31" onChange={(e) => set('date', e.target.value)} required />
        </label>
        <label>
          {t('Birth time', 'เวลาเกิด')} <span className="muted small">{t('(as on the clock)', '(ตามนาฬิกา)')}</span>
          <input type="time" value={f.time} disabled={f.timeUnknown} onChange={(e) => set('time', e.target.value)} />
          <span className="check small">
            <input type="checkbox" checked={f.timeUnknown} onChange={(e) => set('timeUnknown', e.target.checked)} /> {t('Time unknown', 'ไม่ทราบเวลาเกิด')}
          </span>
        </label>
        <fieldset>
          <legend>{t('Gender', 'เพศ')}</legend>
          {(['male', 'female'] as Gender[]).map((g) => (
            <span key={g} className="check">
              <input type="radio" name="gender" checked={f.gender === g} onChange={() => set('gender', g)} />{' '}
              {g === 'male' ? t('Male', 'ชาย') : t('Female', 'หญิง')}
            </span>
          ))}
        </fieldset>
      </div>

      <div className="row">
        <div className="place">
          <label>
            {t('Birth place', 'สถานที่เกิด')}
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                if (e.target.value.trim().length < 2) setResults([])
              }}
              placeholder={f.place ? `${f.place.name}, ${f.place.country}` : t('Search a city', 'ค้นหาเมือง')}
            />
          </label>
          {searching && <div className="muted small">{t('Searching…', 'กำลังค้นหา…')}</div>}
          {results.length > 0 && (
            <ul className="place-results">
              {results.map((p, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({ ...f, place: p })
                      setQuery('')
                      setResults([])
                    }}
                  >
                    {p.name}, {p.country} <span className="muted small">{p.timeZone}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="small muted">
            {f.place ? (
              <>
                {t('Using', 'ใช้')} <b>{f.place.name}</b> · {f.place.timeZone} · {f.place.longitude.toFixed(2)}° ·{' '}
                <button type="button" className="link" onClick={() => set('place', null)}>
                  {t('enter time zone by hand', 'ใส่เขตเวลาเอง')}
                </button>
              </>
            ) : (
              <button type="button" className="link" onClick={() => set('place', BUILT_IN_PLACES[0])}>
                {t('back to city search', 'กลับไปค้นหาเมือง')}
              </button>
            )}
          </div>
          {manual && (
            <div className="row">
              <label>
                {t('Time zone', 'เขตเวลา')} <span className="muted small">{t('(IANA, e.g. Asia/Bangkok)', '(ชื่อแบบ IANA เช่น Asia/Bangkok)')}</span>
                <input value={f.manualZone} onChange={(e) => set('manualZone', e.target.value)} placeholder="Asia/Bangkok" />
              </label>
              <label>
                {t('Longitude', 'ลองจิจูด')} <span className="muted small">{t('(° east, negative for west)', '(องศาตะวันออก ถ้าเป็นตะวันตกใส่ค่าลบ)')}</span>
                <input value={f.manualLongitude} onChange={(e) => set('manualLongitude', e.target.value)} placeholder="100.5" />
              </label>
              <label>
                {t('Latitude', 'ละติจูด')} <span className="muted small">{t('(° north, negative for south)', '(องศาเหนือ ถ้าเป็นใต้ใส่ค่าลบ)')}</span>
                <input value={f.manualLatitude ?? ''} onChange={(e) => set('manualLatitude', e.target.value)} placeholder="13.75" />
              </label>
            </div>
          )}
        </div>
        <fieldset className="time-options">
          <legend>{t('How to count the birth time', 'วิธีนับเวลาเกิด')}</legend>
          <div className="option-block">
            <span className="check">
              <input type="checkbox" checked={f.useTrueSolarTime} onChange={(e) => set('useTrueSolarTime', e.target.checked)} />{' '}
              <b>{t('Use sun time', 'ใช้เวลาตามดวงอาทิตย์')}</b> {t('(true solar time)', '(เวลาสุริยะจริง)')}
            </span>
            <details className="explain small">
              <summary>{t('What is this, and should I tick it?', 'คืออะไร และควรติ๊กไหม')}</summary>
              <p>
                {t(
                  "Clocks follow a time zone, so everyone in a zone shares one clock time. The sun does not: it reaches its highest point a few minutes earlier in the east of a zone and later in the west, and the Earth's tilted orbit shifts it by up to 16 minutes through the year.",
                  'นาฬิกาเดินตามเขตเวลา คนในเขตเดียวกันจึงใช้เวลานาฬิกาเดียวกัน แต่ดวงอาทิตย์ไม่เป็นแบบนั้น ทางตะวันออกของเขตเวลา ดวงอาทิตย์ขึ้นสูงสุดเร็วกว่าไม่กี่นาที ทางตะวันตกช้ากว่า และวงโคจรที่เอียงของโลกยังทำให้เวลาเลื่อนไปได้ถึง 16 นาทีในรอบปี',
                )}
              </p>
              <p>
                {t(
                  'Chinese astrology was built on sun time. Ticking this box moves your birth time to where the sun actually was. Most traditional masters tick it; many popular websites do not, which is why two sites can give different hour pillars.',
                  'โหราศาสตร์จีนตั้งอยู่บนเวลาตามดวงอาทิตย์ ติ๊กช่องนี้แล้วเวลาเกิดจะเลื่อนไปตามตำแหน่งจริงของดวงอาทิตย์ ซินแสสายดั้งเดิมส่วนใหญ่ใช้แบบนี้ แต่เว็บดูดวงดัง ๆ หลายเว็บไม่ใช้ สองเว็บจึงอาจให้เสาชั่วโมงไม่ตรงกัน',
                )}
              </p>
              <p>
                {t(
                  'It only matters when the birth time is close to the start of a two-hour period (an odd hour such as 09:00 or 11:00). The line below tells you whether it changes anything for this birth. Korean Saju and Zi Wei follow this box unless you set them below. Thai, Western, Hindu and Nine Star Ki readings use the real sky, so it does not touch them.',
                  'จะมีผลก็ต่อเมื่อเวลาเกิดใกล้จุดเริ่มของยาม (ยามละสองชั่วโมง เริ่มที่ชั่วโมงคี่ เช่น 09:00 หรือ 11:00) บรรทัดด้านล่างบอกว่าดวงนี้เปลี่ยนไหม ดวงซาจูเกาหลีและจื่อเวยใช้ตามช่องนี้ เว้นแต่จะตั้งแยกไว้ด้านล่าง ส่วนดวงไทย โหราศาสตร์ตะวันตก ดวงฮินดู และดาวเก้าดวงอ่านจากท้องฟ้าจริง ช่องนี้จึงไม่มีผล',
                )}
              </p>
            </details>
            {timeNotes?.solar && <div className="time-note small">{timeNotes.solar}</div>}
          </div>
          <div className="option-block">
            <label className="small">
              <b>{t('Births between 23:00 and midnight', 'คนที่เกิดระหว่าง 23:00 ถึงเที่ยงคืน')}</b> {t('count as', 'นับเป็น')}
              <select value={f.ziHourRule} onChange={(e) => set('ziHourRule', e.target.value as ZiHourRule)}>
                <option value="next-day">{t('the next day (classical rule)', 'วันถัดไป (ตามตำราดั้งเดิม)')}</option>
                <option value="same-day">{t('the same day (modern rule)', 'วันเดียวกัน (ตามสำนักสมัยใหม่)')}</option>
              </select>
            </label>
            <details className="explain small">
              <summary>{t('Why is there a choice?', 'ทำไมต้องเลือก')}</summary>
              <p>
                {t(
                  'The Chinese day starts with the 子 (Rat) hour, which runs from 23:00 to 01:00. The classical rule therefore starts the new day at 23:00. Some modern schools keep the calendar day until midnight. This is shared with the calendar, and Korean Saju and Zi Wei follow it unless you set them below.',
                  'วันของจีนเริ่มที่ยาม 子 (ชวด) ซึ่งกินเวลา 23:00 ถึง 01:00 ตำราดั้งเดิมจึงเริ่มวันใหม่ที่ 23:00 แต่บางสำนักสมัยใหม่ยังนับเป็นวันเดิมจนถึงเที่ยงคืน ค่านี้ใช้ร่วมกับปฏิทิน และดวงซาจูเกาหลีกับจื่อเวยจะใช้ตาม เว้นแต่จะตั้งแยกไว้ด้านล่าง',
                )}
              </p>
            </details>
            {timeNotes?.zi && <div className="time-note small">{timeNotes.zi}</div>}
          </div>
          <ArtTimeChoices value={artTimeOf(f)} bazi={{ solar: f.useTrueSolarTime, zi: f.ziHourRule }} onChange={(k, v) => set('artTime', { ...f.artTime, [k]: v })} notes={timeNotes} />
        </fieldset>
      </div>
      </fieldset>
    </form>
  )
}

/** Korean Saju, Zi Wei and Thai each have their own way of counting the birth time. */
function ArtTimeChoices({
  value: at,
  bazi,
  onChange,
  notes,
}: {
  value: ArtTime
  bazi: { solar: boolean; zi: ZiHourRule }
  onChange: <K extends keyof ArtTime>(k: K, v: ArtTime[K]) => void
  notes?: TimeNotes
}) {
  const t = useT()
  const solarWord = (on: boolean) => (on ? t('sun time', 'เวลาตามดวงอาทิตย์') : t('clock time', 'เวลานาฬิกา'))
  const ziWord = (z: ZiHourRule) => (z === 'next-day' ? t('the next day', 'วันถัดไป') : t('the same day', 'วันเดียวกัน'))
  // What each art's own books usually do, so the list says which choice is the art's usual one.
  const usual: Record<'saju' | 'ziwei', { solar: 'on' | 'off'; zi: ZiHourRule; solarWhy: string; ziWhy: string }> = {
    saju: {
      solar: 'on',
      zi: 'same-day',
      solarWhy: t('usual in Korea', 'แบบที่เกาหลีใช้กันมาก'),
      ziWhy: t('야자시, usual in Korea', '야자시 แบบที่เกาหลีใช้กันมาก'),
    },
    ziwei: {
      solar: 'off',
      zi: 'next-day',
      solarWhy: t('used by many Zi Wei teachers', 'อาจารย์จื่อเวยหลายท่านใช้'),
      ziWhy: t('classical rule', 'ตามตำราดั้งเดิม'),
    },
  }
  const sameAs = (art: 'saju' | 'ziwei', label: string, short: string, explain: string) => {
    const u = usual[art]
    const solarNow = at[`${art}Solar`] === 'bazi' ? bazi.solar : at[`${art}Solar`] === 'on'
    const ziNow = at[`${art}Zi`] === 'bazi' ? bazi.zi : (at[`${art}Zi`] as ZiHourRule)
    const mark = (isUsual: boolean, why: string) => (isUsual ? ` (${why})` : '')
    return (
      <div className="option-block">
        <b>{label}</b>
        <div className="art-time-row small">
          <label>
            {t('Birth time counted by', 'นับเวลาเกิดด้วย')}
            <select value={at[`${art}Solar`]} onChange={(e) => onChange(`${art}Solar`, e.target.value as ArtTime['sajuSolar'])}>
              <option value="on">
                {t('sun time', 'เวลาตามดวงอาทิตย์')}
                {mark(u.solar === 'on', u.solarWhy)}
              </option>
              <option value="off">
                {t('clock time', 'เวลานาฬิกา')}
                {mark(u.solar === 'off', u.solarWhy)}
              </option>
              <option value="bazi">{t(`as set for Bazi above (${solarWord(bazi.solar)})`, `ตามที่ตั้งไว้ให้ดวงจีนด้านบน (${solarWord(bazi.solar)})`)}</option>
            </select>
          </label>
          <label>
            {t('A birth from 23:00 to midnight counts as', 'คนที่เกิด 23:00 ถึงเที่ยงคืนนับเป็น')}
            <select value={at[`${art}Zi`]} onChange={(e) => onChange(`${art}Zi`, e.target.value as ArtTime['sajuZi'])}>
              <option value="next-day">
                {t('the next day', 'วันถัดไป')}
                {mark(u.zi === 'next-day', u.ziWhy)}
              </option>
              <option value="same-day">
                {t('the same day', 'วันเดียวกัน')}
                {mark(u.zi === 'same-day', u.ziWhy)}
              </option>
              <option value="bazi">{t(`as set for Bazi above (${ziWord(bazi.zi)})`, `ตามที่ตั้งไว้ให้ดวงจีนด้านบน (${ziWord(bazi.zi)})`)}</option>
            </select>
          </label>
        </div>
        <p className="art-time-now small">
          {t(
            `${short} now uses ${solarWord(solarNow)}, and a birth from 23:00 to midnight counts as ${ziWord(ziNow)}.`,
            `ตอนนี้${short}ใช้${solarWord(solarNow)} และคนที่เกิด 23:00 ถึงเที่ยงคืนนับเป็น${ziWord(ziNow)}`,
          )}
          {(solarNow !== (u.solar === 'on') || ziNow !== u.zi) &&
            t(
              ` The common way in this art is ${solarWord(u.solar === 'on')}, with a 23:00 birth counted as ${ziWord(u.zi)}.`,
              ` แบบที่ศาสตร์นี้ใช้กันมากคือ${solarWord(u.solar === 'on')} และนับคนที่เกิดหลัง 23:00 เป็น${ziWord(u.zi)}`,
            )}
        </p>
        <details className="explain small">
          <summary>{t('Why do the arts differ?', 'ทำไมแต่ละศาสตร์นับไม่เหมือนกัน')}</summary>
          <p>{explain}</p>
        </details>
        {notes?.[art] && <div className="time-note small">{notes[art]}</div>}
      </div>
    )
  }
  return (
    <fieldset className="art-time">
      <legend>{t('Each art’s own way', 'วิธีของแต่ละศาสตร์')}</legend>
      {sameAs(
        'saju',
        t('Korean Saju 사주', 'ดวงซาจูเกาหลี 사주'),
        t('Korean Saju', 'ดวงซาจูเกาหลี'),
        t(
          'Most Korean 만세력 apps use sun time: Korea’s clocks follow 135°E while Seoul lies near 127°E, so the hours start about 30 minutes late (23:30, 01:30 and so on). Korean schools also split on 야자시 (night 子 hour): some keep a birth between 23:00 and midnight on the same day, others move it to the next.',
          'แอป 만세력 ของเกาหลีส่วนใหญ่ใช้เวลาตามดวงอาทิตย์ นาฬิกาเกาหลีตั้งตามเส้นแวง 135°E แต่โซลอยู่ราว 127°E ยามจึงเริ่มช้ากว่านาฬิการาว 30 นาที (23:30, 01:30 ไปเรื่อย ๆ) สำนักเกาหลียังเห็นต่างกันเรื่อง 야자시 (ยาม 子 ช่วงกลางคืน) บางสำนักนับคนที่เกิดระหว่าง 23:00 ถึงเที่ยงคืนเป็นวันเดิม บางสำนักนับเป็นวันถัดไป',
        ),
      )}
      {sameAs(
        'ziwei',
        t('Zi Wei 紫微斗數', 'จื่อเวย 紫微斗數'),
        t('Zi Wei', 'จื่อเวย'),
        t(
          'Zi Wei uses only the lunar date and the two-hour period of birth. Some Zi Wei teachers read clock time where Bazi masters use sun time, and books disagree on whether a birth after 23:00 belongs to the next lunar day (早子 and 晚子).',
          'จื่อเวยใช้แค่วันตามจันทรคติกับยามเกิด (ช่วงละสองชั่วโมง) อาจารย์จื่อเวยบางท่านอ่านจากเวลานาฬิกา ขณะที่ซินแสดวงจีนใช้เวลาตามดวงอาทิตย์ และตำราก็เห็นไม่ตรงกันว่าคนที่เกิดหลัง 23:00 อยู่ในวันจันทรคติถัดไปหรือไม่ (早子 และ 晚子)',
        ),
      )}
      <div className="option-block">
        <label className="small">
          <b>{t('Thai ไทย:', 'ดวงไทย:')}</b> {t('the birth day starts at', 'วันเกิดเริ่มนับที่')}
          <select value={at.thaiDayStart} onChange={(e) => onChange('thaiDayStart', e.target.value as ArtTime['thaiDayStart'])}>
            <option value="six">{t('06:00 (the textbook rule)', '06:00 (ตามตำรา)')}</option>
            <option value="sunrise">{t('sunrise at the birth place', 'เวลาดวงอาทิตย์ขึ้นที่สถานที่เกิด')}</option>
            <option value="midnight">{t('midnight (the calendar date)', 'เที่ยงคืน (ตามวันที่ในปฏิทิน)')}</option>
          </select>
        </label>
        <details className="explain small">
          <summary>{t('Why does this matter?', 'ทำไมเรื่องนี้สำคัญ')}</summary>
          <p>
            {t(
              'Thai astrology reads your birth day for วันเกิด and ทักษา. The textbook starts the day at 06:00, so a birth at 03:00 on a Friday counts as Thursday. Some astrologers start it at the real sunrise, and many apps simply use the calendar date. Wednesday after 18:00 is ราหู under every rule.',
              'โหราศาสตร์ไทยใช้วันเกิดดูนิสัยตามวันเกิดและทักษา ตำราเริ่มวันใหม่ที่ 06:00 คนที่เกิดตีสามวันศุกร์จึงนับเป็นคนเกิดวันพฤหัสบดี โหรบางท่านเริ่มวันที่เวลาดวงอาทิตย์ขึ้นจริง และแอปจำนวนมากก็ใช้วันที่ในปฏิทินไปเลย ส่วนวันพุธหลัง 18:00 เป็นราหูไม่ว่าจะใช้แบบไหน',
            )}
          </p>
        </details>
        {notes?.thai && <div className="time-note small">{notes.thai}</div>}
      </div>
      <p className="small muted">
        {t(
          'Nothing to choose for the others: Western, Hindu and Nine Star Ki read the exact moment of birth, the Hindu day already starts at sunrise as the tradition sets it, and feng shui and numerology use only the date.',
          'ศาสตร์อื่นไม่ต้องเลือก โหราศาสตร์ตะวันตก ดวงฮินดู และดาวเก้าดวงอ่านจากเวลาเกิดจริง วันของดวงฮินดูเริ่มที่ดวงอาทิตย์ขึ้นตามตำราอยู่แล้ว ส่วนฮวงจุ้ยและเลขศาสตร์ใช้แค่วันที่',
        )}
      </p>
    </fieldset>
  )
}
