// The 小六壬 page: count the lunar month, day and hour round six places on the hand.
import { useState } from 'react'
import CopyText from '../../systems/CopyText.tsx'
import { pick, useLang } from '../../i18n/lang.ts'
import { Note } from '../../systems/PlainTerm.tsx'
import { castByTime, countPalaces, PALACES, XLR_TOPICS, type Moment, type XlrResult, type XlrTopic } from './xiaoliuren.ts'
import { EN, XLR_WORDS } from './words.ts'
import '../plum/plum.css'
import '../../people/people.css'
import './xiaoliuren.css'
import { pad2 } from '../../core/time/index.ts'
import { XIAOLIUREN_PAGE_WORDS as W } from './pageWords.ts'

function nowMoment(): Moment {
  const d = new Date()
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() }
}
const toLocal = (m: Moment) => `${m.year}-${pad2(m.month)}-${pad2(m.day)}T${pad2(m.hour)}:${pad2(m.minute)}`
function fromLocal(s: string): Moment | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s)
  return m ? { year: +m[1], month: +m[2], day: +m[3], hour: +m[4], minute: +m[5] } : null
}
const TONE = EN.tone

/**
 * The six places as they sit on the left hand: 大安 at the base of the index finger, 留連 its tip,
 * 速喜 the tip of the middle finger, 赤口 the tip of the ring finger, 小吉 the base of the ring
 * finger, 空亡 the base of the middle finger. Counting runs clockwise round them.
 */
const SPOTS: [number, number][] = [
  [52, 150],
  [52, 95],
  [100, 45],
  [148, 95],
  [148, 150],
  [100, 175],
]

function Hand({ r }: { r: XlrResult }) {
  return (
    <svg viewBox="0 0 200 210" className="xlr-hand" role="img" aria-label={pick(W).countedTo(r.palace.name)}>
      {SPOTS.map(([x, y], i) => {
        const p = PALACES[i]
        const stop = r.steps.indexOf(p.name)
        const last = p.name === r.palace.name
        return (
          <g key={p.name}>
            <circle cx={x} cy={y} r={24} className={`xlr-spot ${p.tone}${last ? ' last' : ''}`} />
            <text x={x} y={y + 5} textAnchor="middle" className="xlr-spot-name">
              {p.name}
            </text>
            {stop >= 0 && (
              <text x={x + 19} y={y - 17} textAnchor="middle" className="xlr-step">
                {r.steps.map((s, k) => (s === p.name ? k + 1 : null)).filter(Boolean).join(',')}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function resultText(r: XlrResult, topic: XlrTopic, question: string): string {
  const p = r.palace
  return [
    `小六壬${question ? `: ${question}` : ''}`,
    r.label ? `Time: ${r.label}` : `Numbers: ${r.month}, ${r.day}, ${r.hour}`,
    `Counting: month ${r.month} → ${r.steps[0]}, day ${r.day} → ${r.steps[1]}, hour ${r.hour} → ${r.steps[2]}`,
    `Answer: ${p.name} ${p.en} (${TONE[p.tone]}). ${p.plain}`,
    `${XLR_TOPICS.find((t) => t.id === topic)?.en}: ${p.answers[topic]}`,
    `Verse: ${p.verse}`,
  ].join('\n')
}

/** The answer, the hand and the verse for one count. Exported for the plain-words test. */
export function XlrAnswer({ r, topic, question }: { r: XlrResult; topic: XlrTopic; question: string }) {
  const [lang] = useLang()
  const w = pick(XLR_WORDS, lang)
  const pw = w.palace[r.palace.name]
  return (
    <>
      <section className={`card xlr-result ${r.palace.tone}`}>
        <div className="xlr-top">
          <div className="xlr-handbox">
            <Hand r={r} />
            <ul className="xlr-legend small">
              {PALACES.map((p) => (
                <li key={p.name} className={p.name === r.palace.name ? 'on' : ''}>
                  <span className="xlr-cjk">{p.name}</span> {w.palace[p.name].en}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>
              {pw.en}
              <Note>
                {r.palace.name} {pw.sound}
              </Note>{' '}
              <span className={`xlr-tone ${r.palace.tone}`}>{w.tone[r.palace.tone]}</span>
            </h3>
            <p>{pw.plain}</p>
            <p>
              <b>{w.topic[topic]}:</b> {pw.answers[topic]}
            </p>
          </div>
        </div>
        <p className="small muted">
          {r.label ? `${w.timeLabel(r)}${lang === 'th' ? ' · ' : '. '}` : ''}
          {w.steps(r)}
        </p>
        <p className="small muted">{pick(W).theOldVerseAs}</p>
        <p className="small xlr-verse">{r.palace.verse}</p>
      </section>
      <CopyText text={resultText(r, topic, question)} label={pick(W).copyTheAnswer} />
    </>
  )
}

export default function XiaoLiuRenPage() {
  const [lang] = useLang()
  const w = pick(XLR_WORDS, lang)
  const [question, setQuestion] = useState('')
  const [topic, setTopic] = useState<XlrTopic>('general')
  const [method, setMethod] = useState<'time' | 'numbers'>('time')
  const [when, setWhen] = useState(() => toLocal(nowMoment()))
  const [nums, setNums] = useState({ a: '', b: '', c: '' })
  const [shown, setShown] = useState<{ r: XlrResult; topic: XlrTopic; question: string } | null>(null)
  const [error, setError] = useState('')

  const cast = () => {
    setError('')
    if (method === 'time') {
      const m = fromLocal(when)
      if (!m) return setError(pick(W).pickADateAnd)
      return setShown({ r: castByTime(m), topic, question: question.trim() })
    }
    const n = [nums.a, nums.b, nums.c].map((x) => Math.trunc(Number(x)))
    if (!n.every((x) => x > 0)) return setError(pick(W).enterThreeWholeNumbers)
    setShown({ r: countPalaces(n[0], n[1], n[2]), topic, question: question.trim() })
  }
  const r = shown?.r

  return (
    <div className="plum-page">
      <section className="card">
        <h2>
          {pick(W).fingerCountingAQuick}
          <Note>小六壬</Note>
        </h2>
        <p>
          {pick(W).aQuickAnswerCounted}
        </p>
        <p className="small muted">
          {pick(W).traditionCreditsItTo}
        </p>
        <div className="plum-form">
          <label>
            {pick(W).yourQuestionOptionalNot}
            <input type="text" className="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={pick(W).willTheParcelArrive} />
          </label>
          <div className="row">
            <label>
              {pick(W).kindOfQuestion}
              <select value={topic} onChange={(e) => setTopic(e.target.value as XlrTopic)}>
                {XLR_TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {w.topic[t.id]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="methods">
            <span className="small muted">{pick(W).countBy}</span>
            <button className={`person-chip${method === 'time' ? ' active' : ''}`} onClick={() => setMethod('time')}>
              {pick(W).theTimeYouAsk}
            </button>
            <button className={`person-chip${method === 'numbers' ? ' active' : ''}`} onClick={() => setMethod('numbers')}>
              {pick(W).threeNumbers}
            </button>
          </div>
          {method === 'time' ? (
            <label>
              {pick(W).timeYouAsk}
              <span>
                <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />{' '}
                <button className="link" onClick={() => setWhen(toLocal(nowMoment()))}>
                  {pick(W).now}
                </button>
              </span>
            </label>
          ) : (
            <div className="row">
              {(['a', 'b', 'c'] as const).map((k, i) => (
                <label key={k}>
                  {pick(W).number(['First', 'Second', 'Third'][i], i + 1)}
                  <input type="text" inputMode="numeric" size={6} value={nums[k]} onChange={(e) => setNums({ ...nums, [k]: e.target.value.replace(/\D/g, '') })} />
                </label>
              ))}
            </div>
          )}
          <p className="small muted">
            {method === 'time'
              ? pick(W).theFirstLunarMonth
              : pick(W).threeNumbersThatCome}
          </p>
          {error && <p className="error">{error}</p>}
          <div>
            <button className="btn" onClick={cast}>
              {pick(W).count}
            </button>
          </div>
        </div>
      </section>

      {r && shown && <XlrAnswer r={r} topic={shown.topic} question={shown.question} />}
    </div>
  )
}
