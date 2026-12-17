// The Year ahead page: twelve months for the person marked "me", read by every art with a monthly
// cycle, with the dates in the window when something bigger turns over.
import { useMemo, useState } from 'react'
import type { ArtId } from '../../arts/types.ts'
import '../../calendar/calendar.css'
import './yearahead.css'
import { usePerson } from '../../people/usePerson.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { filterYear, fmtYmd, yearAhead, yearArts, type YaMonth } from '../../yearahead/yearAhead.ts'
import { YA_WORDS } from '../../yearahead/words.ts'
import { pick, tr, useLang, type Lang } from '../../i18n/lang.ts'
import { dateAtOffset } from '../../core/time/index.ts'
import { KEYS, readJson, writeJson } from '../../core/store/index.ts'
import { YEAR_TONE_WORD, type Tone } from '../../core/tone/index.ts'
import { Head } from '../../systems/PlainTerm.tsx'
import { YEARAHEAD_PAGE_WORDS as W } from './words.ts'
import { AGREE_WORDS, allAgree, DAY_TOPICS, type DayTopic } from '../../core/agree/index.ts'
import { AgreeHeadline, AgreeRows, TraditionPicker, type FindNearest } from '../../shared/agree/AgreeBlock.tsx'
import { monthRows, overallSentence } from '../../shared/agree/rows.ts'
import { useTradition } from '../../shared/tradition.ts'
import PrintYear from './PrintYear.tsx'
import { PLANNER_WORDS } from '../../planner/words.ts'

const toneWord = (t: Tone) => tr(YEAR_TONE_WORD[t])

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
    return { year, month, key: `${year}-${month}`, name, label: `${name}${k === 0 ? pick(W, lang).thisMonth : ''}` }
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

/** The first later month in view where every tradition agrees on a topic (or on the month as a whole). */
function nearestMonth(months: YaMonth[], from: YaMonth, lang: Lang): FindNearest {
  return (key) => {
    const w = pick(AGREE_WORDS, lang)
    const after = months.slice(months.indexOf(from) + 1)
    const found = after.find((m) => {
      const r = DAY_TOPICS.includes(key as DayTopic) ? m.together.topics[key as DayTopic] : m.together.overall.result
      return !!r && allAgree(r)
    })
    return found ? w.nearestMonth(found.label) : w.noNearestMonth
  }
}

/** Each split topic of a month, unless the user's tradition settled it: which side sees a good month and which a hard one. */
function SplitSides({ m, lang }: { m: YaMonth; lang: Lang }) {
  const w = pick(AGREE_WORDS, lang)
  const lines = DAY_TOPICS.flatMap((t) => {
    const r = m.together.topics[t]
    if (!r || r.verdict !== 'split' || !r.sides) return []
    const names = (vs: typeof r.sides.yes) => vs.map((v) => w.tradition[v.tradition])
    return [w.monthSides(w.topic[t], names(r.sides.yes), names(r.sides.no))]
  })
  if (!lines.length) return null
  return (
    <ul className="agree-sides small">
      {lines.map((l) => (
        <li key={l}>{l}</li>
      ))}
    </ul>
  )
}

function MonthCard({ m, months, lang }: { m: YaMonth; months: YaMonth[]; lang: Lang }) {
  const w = pick(YA_WORDS, lang)
  const rated = m.arts.filter((a) => a.tone !== 'neutral').length
  const nearest = nearestMonth(months, m, lang)
  return (
    <div className={`card ya-month ya-${m.tone}`}>
      <h3>
        {m.label} <span className={`ya-tone ${m.tone}`}>{toneWord(m.tone)}</span>
        {m.tone !== 'neutral' && (
          <span className="small muted">
            {' '}
            {pick(W).ofSayGood(m.good, rated, m.hard ? `, ${m.hard} hard` : '', m.hard ? ` หนัก ${m.hard}` : '')}
          </span>
        )}
      </h3>
      <AgreeHeadline r={m.together.overall.result} sentence={overallSentence(m.together.overall, lang)} lang={lang} nearest={nearest} rowKey="overall" />
      <SplitSides m={m} lang={lang} />
      <AgreeRows rows={monthRows(m.together.topics, lang)} lang={lang} nearest={nearest} />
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
        <b>{pick(W).howToReadMarks}</b>{' '}
        {pick(W).eachArtGivesIts}
      </p>
      <ul>
        <li>
          <span className="ya-tone good">{toneWord('good')}</span> {pick(W).favourMeaning}
        </li>
        <li>
          <span className="ya-tone mixed">{toneWord('mixed')}</span>{' '}
          {pick(W).theArtSeesHelp}
        </li>
        <li>
          <span className="ya-tone hard">{toneWord('hard')}</span> {pick(W).warnMeaning}
        </li>
        <li>
          <span className="ya-tone neutral">{toneWord('neutral')}</span>{' '}
          {pick(W).theArtSaysWhat}
        </li>
      </ul>
      <p>
        {pick(W).marksHelp}
      </p>
    </div>
  )
}

export default function YearAheadPage() {
  usePageArt(null)
  const who = usePerson()
  const [lang] = useLang()
  const w = pick(YA_WORDS, lang)
  const choices = useMemo(() => startChoices(lang), [lang])
  const [startKey, setStartKey] = useState(choices[0].key)
  const start = choices.find((c) => c.key === startKey) ?? choices[0]
  const person = who?.views ?? null
  const [own] = useTradition()
  // About half a second of sums, so only when the person, the start month or the tradition changes.
  const full = useMemo(() => (person ? yearAhead(person, { year: start.year, month: start.month }, 12, lang, own) : null), [person, start.year, start.month, lang, own])
  const [hidden, setHidden] = useState<ArtId[]>(loadHidden)
  const setHide = (next: ArtId[]) => {
    setHidden(next)
    saveHidden(next)
  }
  const ya = useMemo(() => (full ? filterYear(full, hidden) : null), [full, hidden])
  const allArts = full ? yearArts(full) : []
  const artName = (a: ArtId) => w.art[a]?.name ?? a
  const title = <Head l={[pick(W).yearAhead, '流年']} />
  const [printing, setPrinting] = useState(false)

  if (!who || !person || !ya) {
    return (
      <div className="calendar year-ahead">
        <h2>{title}</h2>
        <p className="card">
          {pick(W).needsChart}
        </p>
      </div>
    )
  }

  if (printing) return <PrintYear who={who} ya={ya} lang={lang} onBack={() => setPrinting(false)} />

  const shown = Object.entries(w.art).filter(([id]) => id !== 'ziwei' || (person.timeKnown && person.ziwei))
  return (
    <div className="calendar year-ahead">
      <h2>{title}</h2>
      <p className="muted">
        {pick(W).intro(who.name, start.name)}
      </p>
      <div className="controls">
        <label>
          {pick(W).starting}
          <select value={startKey} onChange={(e) => setStartKey(e.target.value)}>
            {choices.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <TraditionPicker lang={lang} compact />
      </div>
      <div className="print-offer">
        <button className="btn" onClick={() => setPrinting(true)}>
          {pick(PLANNER_WORDS, lang).printButton}
        </button>
        <span className="small muted">{pick(PLANNER_WORDS, lang).printHelp}</span>
      </div>

      <div className="ya-filter" role="group" aria-label={pick(W).artsToShow}>
        <span className="small muted">{pick(W).show}</span>
        {allArts.map((a) => (
          <button key={a} className={`person-chip${hidden.includes(a) ? '' : ' active'}`} aria-pressed={!hidden.includes(a)} onClick={() => setHide(hidden.includes(a) ? hidden.filter((x) => x !== a) : [...hidden, a])}>
            {artName(a)}
          </button>
        ))}
        {hidden.some((a) => allArts.includes(a)) ? (
          <button className="link-btn small" onClick={() => setHide([])}>
            {pick(W).showAll}
          </button>
        ) : (
          <button className="link-btn small" onClick={() => setHide([...allArts])}>
            {pick(W).clearAll}
          </button>
        )}
      </div>
      {allArts.every((a) => hidden.includes(a)) && <p className="card small">{pick(W).noArtIsChosen}</p>}

      <div className="card ya-summary">
        <p>
          <b>{pick(W).bestMonths}</b>{' '}
          {tr({
            en: `${ya.best.length ? ya.best.map((m) => m.label).join(', ') : 'no month stands out as clearly good'}.`,
            th: ya.best.length ? ya.best.map((m) => m.label).join(' ') : 'ไม่มีเดือนไหนที่ดีเด่นชัด',
          })}
        </p>
        <p>
          <b>{pick(W).hardestMonths}</b>{' '}
          {tr({
            en: `${ya.hardest.length ? ya.hardest.map((m) => m.label).join(', ') : 'no month stands out as clearly hard'}.`,
            th: ya.hardest.length ? ya.hardest.map((m) => m.label).join(' ') : 'ไม่มีเดือนไหนที่หนักเด่นชัด',
          })}
        </p>
        <div className="ya-strip" aria-label={pick(W).monthByMonth}>
          {ya.months.map((m) => (
            <span key={m.label} className={`ya-cell ${m.tone}`} title={`${m.label}: ${toneWord(m.tone)}`}>
              {STRIP[lang][m.month - 1]}
            </span>
          ))}
        </div>
      </div>

      {ya.events.length > 0 && (
        <>
          <h3>{pick(W).datesToNote}</h3>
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

      <h3>{pick(W).monthByMonth}</h3>
      <ToneKey />
      {ya.months.map((m) => (
        <MonthCard key={m.label} m={m} months={ya.months} lang={lang} />
      ))}

      <details className="small muted ya-how">
        <summary>{pick(W).howEachArtReads}</summary>
        <ul>
          {shown.map(([id, a]) => (
            <li key={id}>
              <b>{a!.name}:</b> {a!.how}
              {lang === 'th' ? '' : '.'}
            </li>
          ))}
          <li>
            <b>{pick(W).fengShui}</b>{' '}
            {pick(W).isLeftOutIts}
          </li>
          {!person.timeKnown && (
            <li>
              <b>{pick(W).ziWei}</b> {pick(W).isLeftOutBecause}
            </li>
          )}
          <li>
            {pick(W).numerologyAndThaiSay}
          </li>
        </ul>
      </details>
    </div>
  )
}
