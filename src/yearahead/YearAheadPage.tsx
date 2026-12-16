// The Year ahead page: twelve months for the person marked "me", read by every art with a monthly
// cycle, with the dates in the window when something bigger turns over.
import { useMemo, useState } from 'react'
import '../calendar/calendar.css'
import './yearahead.css'
import { useGdPerson } from '../calendar/gooddays/useGdPerson'
import { usePageArt } from '../systems/pageTheme'
import { filterYear, fmtYmd, yearAhead, yearArts, type Tone, type YaMonth } from './yearAhead'
import type { ArtId } from '../calendar/gooddays/types'
import { YA_WORDS } from './words'
import { pick, tr, useLang, type Lang, type Tr } from '../i18n/lang'
import { dateAtOffset } from '../core/time'
import { KEYS, readJson, writeJson } from '../core/store'
import { Head } from '../systems/PlainTerm'

const TONE: Record<Tone, Tr> = {
  good: { en: 'Good', th: 'ดี' },
  mixed: { en: 'Mixed', th: 'กลาง ๆ' },
  hard: { en: 'Hard', th: 'หนัก' },
  neutral: { en: 'Not rated', th: 'ไม่ให้คะแนน' },
}
const toneWord = (t: Tone) => tr(TONE[t])

/** Arts switched off with the filter, kept between visits. */
function loadHidden(): ArtId[] {
  try {
    const v = readJson<{ hidden?: unknown }>(KEYS.yearAhead, {})
    return Array.isArray(v.hidden) ? v.hidden.filter((a): a is ArtId => typeof a === 'string') : []
  } catch {
    return []
  }
}
function saveHidden(hidden: ArtId[]) {
  writeJson(KEYS.yearAhead, { hidden }) // storage full or blocked: skipped
}
/** Short month names for the strip. */
const STRIP: Record<Lang, string[]> = {
  en: YA_WORDS.en.months.map((m) => m.slice(0, 3)),
  th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
}

/** This month in Bangkok, and the twelve after it, as start choices. */
function startChoices(lang: Lang, now = new Date()) {
  const w = pick(YA_WORDS, lang)
  const d = dateAtOffset(now.getTime(), 7)
  const y = d.getUTCFullYear()
  const m = d.getUTCMonth() + 1
  return Array.from({ length: 13 }, (_, k) => {
    const year = y + Math.floor((m - 1 + k) / 12)
    const month = ((m - 1 + k) % 12) + 1
    const name = w.monthLabel(year, month)
    return { year, month, key: `${year}-${month}`, name, label: `${name}${k === 0 ? tr({ en: ' (this month)', th: ' (เดือนนี้)' }, lang) : ''}` }
  })
}

/** What an art says: the everyday words first, the art's own term after them in small grey type. */
function Said({ title, text, term, lang }: { title: string; text: string; term: string; lang: Lang }) {
  return (
    <span className="small">
      <b>
        {title}
        {lang === 'th' ? '' : '.'}
      </b>
      {text ? ` ${text}` : ''}
      {term ? <span className="muted ya-term">{term}</span> : null}
    </span>
  )
}

function MonthCard({ m, lang }: { m: YaMonth; lang: Lang }) {
  const w = pick(YA_WORDS, lang)
  const rated = m.arts.filter((a) => a.tone !== 'neutral').length
  return (
    <div className={`card ya-month ya-${m.tone}`}>
      <h3>
        {m.label} <span className={`ya-tone ${m.tone}`}>{toneWord(m.tone)}</span>
        {m.tone !== 'neutral' && (
          <span className="small muted">
            {' '}
            {tr({
              en: `${m.good} of ${rated} say good${m.hard ? `, ${m.hard} hard` : ''}`,
              th: `ดี ${m.good} จาก ${rated} ศาสตร์${m.hard ? ` หนัก ${m.hard}` : ''}`,
            })}
          </span>
        )}
      </h3>
      <ul className="ya-arts">
        {m.arts.map((a) => (
          <li key={a.art}>
            <span className="ya-art-name">{w.art[a.art]?.name ?? a.art}</span>
            <span className={`ya-tone ${a.tone}`}>{toneWord(a.tone)}</span>
            <Said title={a.title} text={a.text} term={a.term} lang={lang} />
          </li>
        ))}
      </ul>
    </div>
  )
}

/** What the four marks mean, shown above the months so nobody has to guess. */
function ToneKey() {
  return (
    <div className="card ya-key small">
      <p>
        <b>{tr({ en: 'How to read the marks.', th: 'วิธีอ่านเครื่องหมาย' })}</b>{' '}
        {tr({ en: 'Each art gives its own mark for the month:', th: 'แต่ละศาสตร์ให้เครื่องหมายของเดือนตามแบบของตัวเอง' })}
      </p>
      <ul>
        <li>
          <span className="ya-tone good">{toneWord('good')}</span> {tr({ en: 'the art says the month works in your favour.', th: 'ศาสตร์นั้นบอกว่าเดือนนี้เป็นใจให้คุณ' })}
        </li>
        <li>
          <span className="ya-tone mixed">{toneWord('mixed')}</span>{' '}
          {tr({
            en: 'the art sees help and trouble in about equal measure, or nothing strong either way.',
            th: 'ศาสตร์นั้นเห็นทั้งเรื่องดีและเรื่องยุ่งพอ ๆ กัน หรือไม่มีอะไรเด่นไปทางไหน',
          })}
        </li>
        <li>
          <span className="ya-tone hard">{toneWord('hard')}</span> {tr({ en: 'the art warns of trouble, so take more care.', th: 'ศาสตร์นั้นเตือนว่ามีเรื่องยุ่ง ควรระวังมากขึ้น' })}
        </li>
        <li>
          <span className="ya-tone neutral">{toneWord('neutral')}</span>{' '}
          {tr({
            en: 'the art says what the month is about but does not call it good or bad. Numerology and Thai work this way, so they are left out of the count.',
            th: 'ศาสตร์นั้นบอกว่าเดือนนี้เป็นเรื่องอะไร แต่ไม่ได้บอกว่าดีหรือไม่ดี เลขศาสตร์และโหราศาสตร์ไทยดูแบบนี้ จึงไม่ได้นับรวม',
          })}
        </li>
      </ul>
      <p>
        {tr({
          en: 'The mark beside each month comes from counting the arts that rate it. It is Good when the arts saying good outnumber those saying hard by at least a third of the arts that rate the month, Hard the other way round, and Mixed otherwise. With five arts rating, that means a lead of two.',
          th: 'เครื่องหมายข้างชื่อเดือนมาจากการนับศาสตร์ที่ให้คะแนน ถ้าศาสตร์ที่บอกว่าดีมีมากกว่าศาสตร์ที่บอกว่าหนักอย่างน้อยหนึ่งในสามของศาสตร์ที่ให้คะแนน เดือนนั้นได้ “ดี” ถ้ากลับกันได้ “หนัก” นอกนั้นได้ “กลาง ๆ” เช่น ถ้ามีห้าศาสตร์ให้คะแนน ฝั่งหนึ่งต้องนำอีกฝั่งสองศาสตร์',
        })}
      </p>
    </div>
  )
}

export default function YearAheadPage() {
  usePageArt(null)
  const who = useGdPerson()
  const [lang] = useLang()
  const w = pick(YA_WORDS, lang)
  const choices = useMemo(() => startChoices(lang), [lang])
  const [startKey, setStartKey] = useState(choices[0].key)
  const start = choices.find((c) => c.key === startKey) ?? choices[0]
  const person = who?.person ?? null
  // About half a second of sums, so only when the person or the start month changes.
  const full = useMemo(() => (person ? yearAhead(person, { year: start.year, month: start.month }, 12, lang) : null), [person, start.year, start.month, lang])
  const [hidden, setHidden] = useState<ArtId[]>(loadHidden)
  const setHide = (next: ArtId[]) => {
    setHidden(next)
    saveHidden(next)
  }
  const ya = useMemo(() => (full ? filterYear(full, hidden) : null), [full, hidden])
  const allArts = full ? yearArts(full) : []
  const artName = (a: ArtId) => w.art[a]?.name ?? a
  const title = <Head l={[tr({ en: 'Year ahead', th: 'ปีข้างหน้า' }), '流年']} />

  if (!who || !person || !ya) {
    return (
      <div className="calendar year-ahead">
        <h2>{title}</h2>
        <p className="card">
          {tr({
            en: 'The year ahead is read from a birth chart. Enter birth details on the Birth details tab, then come back here.',
            th: 'ปีข้างหน้าอ่านจากดวงกำเนิด กรอกข้อมูลเกิดที่แท็บข้อมูลเกิดก่อน แล้วกลับมาที่หน้านี้',
          })}
        </p>
      </div>
    )
  }

  const shown = Object.entries(w.art).filter(([id]) => id !== 'ziwei' || (person.timeKnown && person.ziwei))
  return (
    <div className="calendar year-ahead">
      <h2>{title}</h2>
      <p className="muted">
        {tr({
          en: `Twelve months for ${who.name}, from ${start.name}. Each art reads the months its own way; a month is marked good or hard when clearly more of them lean that way.`,
          th: `สิบสองเดือนของ${who.name} เริ่มตั้งแต่${start.name} แต่ละศาสตร์อ่านเดือนตามแบบของตัวเอง เดือนไหนที่ศาสตร์ส่วนใหญ่เอนไปทางดีหรือหนักอย่างชัดเจน จะได้เครื่องหมายนั้น`,
        })}
      </p>
      <div className="controls">
        <label>
          {tr({ en: 'Starting', th: 'เริ่มเดือน' })}
          <select value={startKey} onChange={(e) => setStartKey(e.target.value)}>
            {choices.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="ya-filter" role="group" aria-label={tr({ en: 'Arts to show', th: 'ศาสตร์ที่จะแสดง' })}>
        <span className="small muted">{tr({ en: 'Show:', th: 'แสดง:' })}</span>
        {allArts.map((a) => (
          <button key={a} className={`person-chip${hidden.includes(a) ? '' : ' active'}`} aria-pressed={!hidden.includes(a)} onClick={() => setHide(hidden.includes(a) ? hidden.filter((x) => x !== a) : [...hidden, a])}>
            {artName(a)}
          </button>
        ))}
        {hidden.some((a) => allArts.includes(a)) ? (
          <button className="link-btn small" onClick={() => setHide([])}>
            {tr({ en: 'Show all', th: 'แสดงทั้งหมด' })}
          </button>
        ) : (
          <button className="link-btn small" onClick={() => setHide([...allArts])}>
            {tr({ en: 'Clear all', th: 'ไม่เลือกเลย' })}
          </button>
        )}
      </div>
      {allArts.every((a) => hidden.includes(a)) && <p className="card small">{tr({ en: 'No art is chosen. Tap an art above to show it.', th: 'ยังไม่ได้เลือกศาสตร์ แตะชื่อศาสตร์ด้านบนเพื่อแสดง' })}</p>}

      <div className="card ya-summary">
        <p>
          <b>{tr({ en: 'Best months:', th: 'เดือนที่ดีที่สุด:' })}</b>{' '}
          {tr({
            en: `${ya.best.length ? ya.best.map((m) => m.label).join(', ') : 'no month stands out as clearly good'}.`,
            th: ya.best.length ? ya.best.map((m) => m.label).join(' ') : 'ไม่มีเดือนไหนที่ดีเด่นชัด',
          })}
        </p>
        <p>
          <b>{tr({ en: 'Hardest months:', th: 'เดือนที่หนักที่สุด:' })}</b>{' '}
          {tr({
            en: `${ya.hardest.length ? ya.hardest.map((m) => m.label).join(', ') : 'no month stands out as clearly hard'}.`,
            th: ya.hardest.length ? ya.hardest.map((m) => m.label).join(' ') : 'ไม่มีเดือนไหนที่หนักเด่นชัด',
          })}
        </p>
        <div className="ya-strip" aria-label={tr({ en: 'Month by month', th: 'ทีละเดือน' })}>
          {ya.months.map((m) => (
            <span key={m.label} className={`ya-cell ${m.tone}`} title={`${m.label}: ${toneWord(m.tone)}`}>
              {STRIP[lang][m.month - 1]}
            </span>
          ))}
        </div>
      </div>

      {ya.events.length > 0 && (
        <>
          <h3>{tr({ en: 'Dates to note', th: 'วันที่ควรจำ' })}</h3>
          <ul className="ya-events">
            {ya.events.map((e, k) => (
              <li key={k}>
                <span className="ya-date">{fmtYmd(e.date, lang)}</span>
                <span className="ya-art-name">{w.art[e.art]?.name ?? e.art}</span>
                <Said title={e.title} text={e.text} term={e.term} lang={lang} />
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>{tr({ en: 'Month by month', th: 'ทีละเดือน' })}</h3>
      <ToneKey />
      {ya.months.map((m) => (
        <MonthCard key={m.label} m={m} lang={lang} />
      ))}

      <details className="small muted ya-how">
        <summary>{tr({ en: 'How each art reads the year', th: 'แต่ละศาสตร์อ่านปีอย่างไร' })}</summary>
        <ul>
          {shown.map(([id, a]) => (
            <li key={id}>
              <b>{a!.name}:</b> {a!.how}
              {lang === 'th' ? '' : '.'}
            </li>
          ))}
          <li>
            <b>{tr({ en: 'Feng shui', th: 'ฮวงจุ้ย' })}</b>{' '}
            {tr({ en: 'is left out: its Flying Stars read a home, not a person.', th: 'ไม่ได้นำมาคิด เพราะดาวเหินอ่านบ้าน ไม่ได้อ่านคน' })}
          </li>
          {!person.timeKnown && (
            <li>
              <b>{tr({ en: 'Zi Wei', th: 'จื่อเวย' })}</b> {tr({ en: 'is left out because the birth time is not known.', th: 'ไม่ได้นำมาคิด เพราะไม่รู้เวลาเกิด' })}
            </li>
          )}
          <li>
            {tr({
              en: 'Numerology and Thai say what the month is about without calling it good or hard, so they show as “Not rated” and do not count towards the month’s mark.',
              th: 'เลขศาสตร์และโหราศาสตร์ไทยบอกว่าเดือนนี้เป็นเรื่องอะไร โดยไม่ได้บอกว่าดีหรือหนัก จึงขึ้นว่า “ไม่ให้คะแนน” และไม่ได้นับรวมในเครื่องหมายของเดือน',
            })}
          </li>
        </ul>
      </details>
    </div>
  )
}
