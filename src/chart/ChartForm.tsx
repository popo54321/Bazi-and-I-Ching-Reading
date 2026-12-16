import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Gender, ZiHourRule } from './engine/chart'
import { BUILT_IN_PLACES, searchPlaces, type Place } from './engine/places'
import type { FormState } from './formState'
import { artTimeOf, type ArtTime } from './engine/artTime'
import { useT } from '../core/text'

/** One line on what a choice does to this birth: plain words, and the art's own terms for the small grey note. */
export interface TimeNote {
  text: string
  term?: string
}

export interface TimeNotes {
  solar?: TimeNote
  zi?: TimeNote
  saju?: TimeNote
  ziwei?: TimeNote
  thai?: TimeNote
}

interface Props {
  value: FormState
  onChange: (f: FormState) => void
  /** What the time choices do to this particular birth. */
  timeNotes?: TimeNotes
  /** Show the details read-only (a locked person). */
  locked?: boolean
}

/** The art's own term after the plain words, in small grey type (Po's rule, ROADMAP 8e). */
function Term({ children }: { children: ReactNode }) {
  return <span className="small muted form-term">{children}</span>
}

function NoteLine({ note }: { note?: TimeNote }) {
  if (!note) return null
  return (
    <div className="time-note small">
      {note.text}
      {note.term && <Term>{note.term}</Term>}
    </div>
  )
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
  const lon = f.place?.longitude ?? 0
  const lonText = f.place ? t(`${Math.abs(lon).toFixed(2)}° ${lon < 0 ? 'west' : 'east'}`, `${Math.abs(lon).toFixed(2)}° ${lon < 0 ? 'ตะวันตก' : 'ตะวันออก'}`) : ''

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
        <fieldset className="gender">
          <legend>{t('Gender', 'เพศ')}</legend>
          {(['male', 'female'] as Gender[]).map((g) => (
            <span key={g} className="check">
              <input type="radio" name="gender" checked={f.gender === g} onChange={() => set('gender', g)} />{' '}
              {g === 'male' ? t('Male', 'ชาย') : t('Female', 'หญิง')}
            </span>
          ))}
          <details className="explain small">
            <summary>{t('Why do we ask?', 'ทำไมต้องถามเพศ')}</summary>
            <p>
              {t(
                'A few arts count in opposite directions for men and women. In Chinese and Korean astrology it decides which way your ten-year stretches of life run, so they start at a different age and each one brings something different. Zi Wei lays out its twelve boxes the other way round. Feng shui uses it to work out your personal number, which gives your best and worst directions for a bed or a desk. Most other arts read the same for everyone.',
                'บางศาสตร์นับคนละทางสำหรับผู้ชายกับผู้หญิง ดวงจีนและซาจูเกาหลีใช้เพศดูว่าช่วงชีวิตทีละสิบปีเดินไปทางไหน จึงเริ่มคนละอายุและแต่ละช่วงให้ผลต่างกัน จื่อเวยวางสิบสองช่องสลับทางกัน ฮวงจุ้ยใช้เพศหาเลขประจำตัว ซึ่งบอกทิศดีและทิศร้ายสำหรับวางเตียงหรือโต๊ะทำงาน ศาสตร์อื่นส่วนใหญ่อ่านเหมือนกันทุกคน',
              )}
              <Term>{t('ten-year luck 大運 · Zi Wei palaces 命宮 · kua number 命卦', 'วัยจร 大運 · ช่องในผังจื่อเวย 命宮 · เลขกว้า 命卦')}</Term>
            </p>
          </details>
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
              placeholder={f.place ? `${f.place.name}, ${f.place.country}` : t('Type a town or city', 'พิมพ์ชื่อเมือง')}
            />
          </label>
          <div className="small muted">
            {t(
              'Type two or more letters, then pick from the list. The place sets the time zone and how far east or west you were born, which counting by the sun needs. With no internet, only a short list of cities built into the app comes up.',
              'พิมพ์ชื่อเมืองอย่างน้อยสองตัวอักษร แล้วเลือกจากรายการ สถานที่เกิดบอกเขตเวลา และบอกว่าเกิดไปทางตะวันออกหรือตะวันตกแค่ไหน ซึ่งต้องใช้ตอนนับเวลาตามดวงอาทิตย์ ถ้าไม่มีอินเทอร์เน็ต จะค้นเจอแค่เมืองในรายการสั้นๆ ที่มีในแอป',
            )}
          </div>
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
                {t('Using', 'ใช้')} <b>{f.place.name}</b> · {t('time zone', 'เขตเวลา')} {f.place.timeZone} · {lonText} ·{' '}
                <button type="button" className="link" onClick={() => set('place', null)}>
                  {t('enter the time zone and map position by hand', 'ใส่เขตเวลาและพิกัดเอง')}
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
                {t('Time zone', 'เขตเวลา')}
                <Term>{t('written Region/City, e.g. Asia/Bangkok (IANA name)', 'เขียนแบบ ทวีป/เมือง เช่น Asia/Bangkok (ชื่อแบบ IANA)')}</Term>
                <input value={f.manualZone} onChange={(e) => set('manualZone', e.target.value)} placeholder="Asia/Bangkok" />
              </label>
              <label>
                {t('How far east or west', 'ไปทางตะวันออกหรือตะวันตกแค่ไหน')}
                <Term>{t('longitude: degrees east, with a minus for west', 'ลองจิจูด องศาตะวันออก ถ้าเป็นตะวันตกใส่ค่าลบ')}</Term>
                <input value={f.manualLongitude} onChange={(e) => set('manualLongitude', e.target.value)} placeholder="100.5" />
              </label>
              <label>
                {t('How far north or south', 'ไปทางเหนือหรือใต้แค่ไหน')}
                <Term>{t('latitude: degrees north, with a minus for south', 'ละติจูด องศาเหนือ ถ้าเป็นใต้ใส่ค่าลบ')}</Term>
                <input value={f.manualLatitude ?? ''} onChange={(e) => set('manualLatitude', e.target.value)} placeholder="13.75" />
              </label>
            </div>
          )}
          <div className="small muted">
            {t(
              'Summer time (daylight saving) and past changes to the clocks are worked out from the time zone, so type the birth time just as the clock showed it.',
              'แอปคิดเวลาออมแสงและการปรับเวลาในอดีตให้จากเขตเวลาเอง ใส่เวลาเกิดตามที่นาฬิกาบอกตอนนั้นได้เลย',
            )}
          </div>
        </div>
        <fieldset className="time-options">
          <legend>{t('How to count the birth time', 'วิธีนับเวลาเกิด')}</legend>
          <p className="small form-intro">
            {t(
              'These only change a reading when the birth is close to where one two-hour slot ends and the next begins, or late at night. If you are not sure, leave them as they are.',
              'ตัวเลือกพวกนี้มีผลก็ต่อเมื่อเกิดใกล้รอยต่อระหว่างยาม (ยามละสองชั่วโมง) หรือเกิดดึก ถ้าไม่แน่ใจก็ปล่อยไว้แบบเดิม',
            )}
          </p>
          <div className="option-block">
            <span className="check">
              <input type="checkbox" checked={f.useTrueSolarTime} onChange={(e) => set('useTrueSolarTime', e.target.checked)} />{' '}
              <b>{t('Count by the sun at the birth place, not the clock', 'นับตามดวงอาทิตย์ที่สถานที่เกิด ไม่ใช่ตามนาฬิกา')}</b>
            </span>
            <span className="small">
              {t(
                'Moves the birth time by a few minutes, or up to about half an hour in most places. Most traditional Chinese astrologers tick it.',
                'เวลาเกิดจะเลื่อนไปไม่กี่นาที จนถึงราวครึ่งชั่วโมงในที่ส่วนใหญ่ ซินแสสายดั้งเดิมส่วนใหญ่ติ๊กช่องนี้',
              )}
              <Term>{t('true solar time 真太陽時', 'เวลาสุริยะจริง 真太陽時')}</Term>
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
                  'Chinese astrology was built on sun time. Ticking this box moves your birth time to where the sun actually was. Most traditional masters tick it; many popular websites do not, which is why two sites can put you in different birth hours.',
                  'โหราศาสตร์จีนตั้งอยู่บนเวลาตามดวงอาทิตย์ ติ๊กช่องนี้แล้วเวลาเกิดจะเลื่อนไปตามตำแหน่งจริงของดวงอาทิตย์ ซินแสสายดั้งเดิมส่วนใหญ่ใช้แบบนี้ แต่เว็บดูดวงดังๆ หลายเว็บไม่ใช้ สองเว็บจึงอาจให้ยามเกิดไม่ตรงกัน',
                )}
              </p>
              <p>
                {t(
                  'It only matters when the birth time is close to the start of a two-hour slot (an odd hour such as 09:00 or 11:00). The line below tells you whether it changes anything for this birth. Korean Saju and Zi Wei follow this box unless you set them below. Thai, Western, Hindu and Nine Star Ki readings use the real sky, so it does not touch them.',
                  'จะมีผลก็ต่อเมื่อเวลาเกิดใกล้จุดเริ่มของยาม (ยามละสองชั่วโมง เริ่มที่ชั่วโมงคี่ เช่น 09:00 หรือ 11:00) บรรทัดด้านล่างบอกว่าดวงนี้เปลี่ยนไหม ดวงซาจูเกาหลีและจื่อเวยใช้ตามช่องนี้ เว้นแต่จะตั้งแยกไว้ด้านล่าง ส่วนดวงไทย โหราศาสตร์ตะวันตก ดวงฮินดู และดาวเก้าดวงอ่านจากท้องฟ้าจริง ช่องนี้จึงไม่มีผล',
                )}
              </p>
            </details>
            <NoteLine note={timeNotes?.solar} />
          </div>
          <div className="option-block">
            <label className="small">
              <span>
                <b>{t('Births between 23:00 and midnight', 'คนที่เกิดระหว่าง 23:00 ถึงเที่ยงคืน')}</b> {t('count as', 'นับเป็น')}
              </span>
              <select value={f.ziHourRule} onChange={(e) => set('ziHourRule', e.target.value as ZiHourRule)}>
                <option value="next-day">{t('the next day (the classical rule, usual)', 'วันถัดไป (ตามตำราดั้งเดิม ใช้กันมาก)')}</option>
                <option value="same-day">{t('the same day (a modern rule)', 'วันเดียวกัน (ตามบางสำนักสมัยใหม่)')}</option>
              </select>
            </label>
            <span className="small">
              {t(
                'Decides which day a late-night birth belongs to. In Chinese astrology that day stands for you, so it can change the whole reading.',
                'ใช้ตัดสินว่าคนที่เกิดดึกนับเป็นวันไหน ในดวงจีน วันเกิดคือตัวคุณ ตัวเลือกนี้จึงเปลี่ยนดวงได้ทั้งดวง',
              )}
              <Term>{t('Rat hour 子時 rule: early and late Rat hour 早子 / 晚子', 'กฎยามชวด 子時: ชวดต้น 早子 / ชวดปลาย 晚子')}</Term>
            </span>
            <details className="explain small">
              <summary>{t('Why is there a choice?', 'ทำไมต้องเลือก')}</summary>
              <p>
                {t(
                  'The Chinese day starts with the Rat hour (子), which runs from 23:00 to 01:00. The classical rule therefore starts the new day at 23:00. Some modern schools keep the calendar day until midnight. This is shared with the calendar, and Korean Saju and Zi Wei follow it unless you set them below.',
                  'วันของจีนเริ่มที่ยามชวด (子) ซึ่งกินเวลา 23:00 ถึง 01:00 ตำราดั้งเดิมจึงเริ่มวันใหม่ที่ 23:00 แต่บางสำนักสมัยใหม่ยังนับเป็นวันเดิมจนถึงเที่ยงคืน ค่านี้ใช้ร่วมกับปฏิทิน และดวงซาจูเกาหลีกับจื่อเวยจะใช้ตาม เว้นแต่จะตั้งแยกไว้ด้านล่าง',
                )}
              </p>
            </details>
            <NoteLine note={timeNotes?.zi} />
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
  const solarWord = (on: boolean) => (on ? t('the sun', 'ดวงอาทิตย์') : t('the clock', 'นาฬิกา'))
  const ziWord = (z: ZiHourRule) => (z === 'next-day' ? t('the next day', 'วันถัดไป') : t('the same day', 'วันเดียวกัน'))
  // What each art's own books usually do, so the list says which choice is the art's usual one.
  const usual: Record<'saju' | 'ziwei', { solar: 'on' | 'off'; zi: ZiHourRule; solarWhy: string; ziWhy: string }> = {
    saju: {
      solar: 'on',
      zi: 'same-day',
      solarWhy: t('usual in Korea', 'เกาหลีใช้กันมาก'),
      ziWhy: t('usual in Korea, the 야자시 rule', 'เกาหลีใช้กันมาก กฎ 야자시'),
    },
    ziwei: {
      solar: 'off',
      zi: 'next-day',
      solarWhy: t('usual for Zi Wei', 'จื่อเวยใช้กันมาก'),
      ziWhy: t('usual for Zi Wei, the classical rule', 'จื่อเวยใช้กันมาก ตามตำราดั้งเดิม'),
    },
  }
  const sameAs = (art: 'saju' | 'ziwei', label: string, term: string, short: string, explain: string) => {
    const u = usual[art]
    const solarNow = at[`${art}Solar`] === 'bazi' ? bazi.solar : at[`${art}Solar`] === 'on'
    const ziNow = at[`${art}Zi`] === 'bazi' ? bazi.zi : (at[`${art}Zi`] as ZiHourRule)
    const mark = (isUsual: boolean, why: string) => (isUsual ? ` (${why})` : '')
    return (
      <div className="option-block">
        <b>
          {label}
          <Term>{term}</Term>
        </b>
        <div className="art-time-row small">
          <label>
            {t('Count the birth time by', 'นับเวลาเกิดตาม')}
            <select value={at[`${art}Solar`]} onChange={(e) => onChange(`${art}Solar`, e.target.value as ArtTime['sajuSolar'])}>
              <option value="on">
                {t('the sun at the birth place', 'ดวงอาทิตย์ที่สถานที่เกิด')}
                {mark(u.solar === 'on', u.solarWhy)}
              </option>
              <option value="off">
                {t('the clock', 'นาฬิกา')}
                {mark(u.solar === 'off', u.solarWhy)}
              </option>
              <option value="bazi">{t(`the same as the box above (now ${solarWord(bazi.solar)})`, `ตามที่ตั้งไว้ด้านบน (ตอนนี้คือ${solarWord(bazi.solar)})`)}</option>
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
              <option value="bazi">{t(`the same as the choice above (now ${ziWord(bazi.zi)})`, `ตามที่ตั้งไว้ด้านบน (ตอนนี้คือ${ziWord(bazi.zi)})`)}</option>
            </select>
          </label>
        </div>
        <p className="art-time-now small">
          {t(
            `${short} now counts the birth time by ${solarWord(solarNow)}, and a birth from 23:00 to midnight counts as ${ziWord(ziNow)}.`,
            `ตอนนี้${short}นับเวลาเกิดตาม${solarWord(solarNow)} และคนที่เกิด 23:00 ถึงเที่ยงคืนนับเป็น${ziWord(ziNow)}`,
          )}
          {(solarNow !== (u.solar === 'on') || ziNow !== u.zi) &&
            t(
              ` The usual way in this art is by ${solarWord(u.solar === 'on')}, with a 23:00 birth counted as ${ziWord(u.zi)}.`,
              ` แบบที่ศาสตร์นี้ใช้กันมากคือนับตาม${solarWord(u.solar === 'on')} และนับคนที่เกิดหลัง 23:00 เป็น${ziWord(u.zi)}`,
            )}
        </p>
        <details className="explain small">
          <summary>{t('Why do the arts differ?', 'ทำไมแต่ละศาสตร์นับไม่เหมือนกัน')}</summary>
          <p>{explain}</p>
        </details>
        <NoteLine note={notes?.[art]} />
      </div>
    )
  }
  return (
    <fieldset className="art-time">
      <legend>{t('Each art’s own way', 'วิธีของแต่ละศาสตร์')}</legend>
      <p className="small form-intro">
        {t(
          'Korean Saju, Zi Wei and Thai astrology can each count the birth time their own way. The choice each art usually makes is marked “usual”.',
          'ดวงซาจูเกาหลี จื่อเวย และดวงไทย นับเวลาเกิดแบบของตัวเองได้ ตัวเลือกที่ศาสตร์นั้นใช้กันมากมีคำว่า “ใช้กันมาก” กำกับไว้',
        )}
      </p>
      {sameAs(
        'saju',
        t('Korean Saju', 'ดวงซาจูเกาหลี'),
        '사주',
        t('Korean Saju', 'ดวงซาจูเกาหลี'),
        t(
          'Most Korean calendar apps (만세력) count by the sun. Korea’s clocks are set for 135° east, but Seoul lies near 127° east, so each two-hour slot starts about 30 minutes late by the clock (23:30, 01:30 and so on). Korean schools also split on the late-night hour (야자시, the night 子 hour): some keep a birth between 23:00 and midnight on the same day, others move it to the next.',
          'แอปปฏิทินดวงของเกาหลี (만세력) ส่วนใหญ่นับตามดวงอาทิตย์ นาฬิกาเกาหลีตั้งตามเส้น 135° ตะวันออก แต่โซลอยู่ราว 127° ตะวันออก ยามจึงเริ่มช้ากว่านาฬิการาว 30 นาที (23:30, 01:30 ไปเรื่อยๆ) สำนักเกาหลียังเห็นต่างกันเรื่องยามดึก (야자시 ยาม 子 ช่วงกลางคืน) บางสำนักนับคนที่เกิดระหว่าง 23:00 ถึงเที่ยงคืนเป็นวันเดิม บางสำนักนับเป็นวันถัดไป',
        ),
      )}
      {sameAs(
        'ziwei',
        t('Zi Wei', 'จื่อเวย'),
        '紫微斗數',
        t('Zi Wei', 'จื่อเวย'),
        t(
          'Zi Wei uses only the lunar date and the two-hour slot of birth. Some Zi Wei teachers read clock time where Chinese astrologers use sun time, and books disagree on whether a birth after 23:00 belongs to the next lunar day (the early and late Rat hour, 早子 and 晚子).',
          'จื่อเวยใช้แค่วันตามจันทรคติกับยามเกิด (ช่วงละสองชั่วโมง) อาจารย์จื่อเวยบางท่านอ่านจากเวลานาฬิกา ขณะที่ซินแสดวงจีนใช้เวลาตามดวงอาทิตย์ และตำราก็เห็นไม่ตรงกันว่าคนที่เกิดหลัง 23:00 อยู่ในวันจันทรคติถัดไปหรือไม่ (ชวดต้นและชวดปลาย 早子 และ 晚子)',
        ),
      )}
      <div className="option-block">
        <label className="small">
          <span>
            <b>{t('Thai astrology:', 'ดวงไทย:')}</b> {t('a new day starts at', 'วันใหม่เริ่มที่')}
          </span>
          <select value={at.thaiDayStart} onChange={(e) => onChange('thaiDayStart', e.target.value as ArtTime['thaiDayStart'])}>
            <option value="six">{t('06:00 (the textbook rule, usual)', '06:00 (ตามตำรา ใช้กันมาก)')}</option>
            <option value="sunrise">{t('sunrise at the birth place', 'ตอนดวงอาทิตย์ขึ้นที่สถานที่เกิด')}</option>
            <option value="midnight">{t('midnight (the calendar date)', 'เที่ยงคืน (ตามวันที่ในปฏิทิน)')}</option>
          </select>
        </label>
        <span className="small">
          {t(
            'Decides which weekday you count as born on if you were born before dawn. Thai astrology reads a lot from your weekday of birth.',
            'ใช้ตัดสินว่าคนที่เกิดก่อนฟ้าสางนับเป็นคนเกิดวันไหน ดวงไทยอ่านหลายเรื่องจากวันเกิด',
          )}
          <Term>{t('birth weekday วันเกิด · ทักษา', 'วันเกิด · ทักษา')}</Term>
        </span>
        <details className="explain small">
          <summary>{t('Why does this matter?', 'ทำไมเรื่องนี้สำคัญ')}</summary>
          <p>
            {t(
              'Thai astrology reads your character, and which planets bring you luck or trouble, from your weekday of birth (วันเกิด, ทักษา). The textbook starts the day at 06:00, so a birth at 03:00 on a Friday counts as Thursday. Some astrologers start it at the real sunrise, and many apps simply use the calendar date. Wednesday after 18:00 counts as a day of its own (ราหู, Rahu) under every rule.',
              'โหราศาสตร์ไทยดูนิสัย และดูว่าดาวไหนให้คุณให้โทษ (ทักษา) จากวันเกิด ตำราเริ่มวันใหม่ที่ 06:00 คนที่เกิดตีสามวันศุกร์จึงนับเป็นคนเกิดวันพฤหัสบดี โหรบางท่านเริ่มวันที่เวลาดวงอาทิตย์ขึ้นจริง และแอปจำนวนมากก็ใช้วันที่ในปฏิทินไปเลย ส่วนวันพุธหลัง 18:00 นับเป็นวันพุธกลางคืน (ราหู) ไม่ว่าจะใช้แบบไหน',
            )}
          </p>
        </details>
        <NoteLine note={notes?.thai} />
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
