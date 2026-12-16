import { useMemo, useState } from 'react'
import ReadingView from '../../reading/ReadingView.tsx'
import CopyText from '../../systems/CopyText.tsx'
import HexagramFigure from './HexagramFigure.tsx'
import { readPlumBlossom, type CastInput, type CastMethod, type Moment, type PlumReading } from './cast.ts'
import { Head, Note } from '../../systems/PlainTerm.tsx'
import { DIRECTIONS, SIGN_GROUPS, splitWords } from './signs.ts'
import { plumReading, plumText } from './reading.ts'
import { TOPICS, type Topic } from './texts.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { PLUM_WORDS } from './words.ts'
import './plum.css'
import '../../people/people.css'
import { pad2 } from '../../core/time/index.ts'
import { KEYS, readJson, remove, writeJson } from '../../core/store/index.ts'
import { PLUM_PAGE_WORDS as W } from './pageWords.ts'

type Method = CastMethod
interface Saved {
  at: string
  question: string
  topic: Topic
  input: CastInput
  when: Moment
}

function nowMoment(): Moment {
  const d = new Date()
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() }
}
const toLocal = (m: Moment) => `${m.year}-${pad2(m.month)}-${pad2(m.day)}T${pad2(m.hour)}:${pad2(m.minute)}`
function fromLocal(s: string): Moment | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s)
  return m ? { year: +m[1], month: +m[2], day: +m[3], hour: +m[4], minute: +m[5] } : null
}
function loadHistory(): Saved[] {
  const v = readJson<unknown>(KEYS.plumHistory, [])
  return Array.isArray(v) ? v : []
}

/** The three pictures, the reading and the copy button for one cast. Exported for the plain-words test. */
export function PlumResult({ result, topic, question }: { result: PlumReading; topic: Topic; question: string }) {
  const [lang] = useLang()
  const reading = useMemo(() => plumReading(result, topic, question || undefined, lang), [result, topic, question, lang])
  return (
    <>
      <section className="card">
        <div className="hex-row">
          <HexagramFigure hex={result.main} title={<Head l={[pick(W).situation, '本卦']} />} moving={result.movingLine} bodyPosition={result.bodyPosition} />
          <span className="hex-arrow">→</span>
          <HexagramFigure hex={result.mutual} title={<Head l={[pick(W).unfolding, '互卦']} />} />
          <span className="hex-arrow">→</span>
          <HexagramFigure hex={result.changed} title={<Head l={[pick(W).outcome, '變卦']} />} />
        </div>
        <p className="small muted" style={{ textAlign: 'center' }}>
          {pick(W).theColouredLinesAre}
        </p>
      </section>
      <ReadingView reading={reading} title={pick(W).reading} />
      <CopyText text={plumText(result, topic, question || undefined)} label={pick(W).copyReadingData} />
    </>
  )
}

export default function PlumPage() {
  const [question, setQuestion] = useState('')
  const [topic, setTopic] = useState<Topic>('general')
  const [method, setMethod] = useState<Method>('time')
  const [when, setWhen] = useState(() => toLocal(nowMoment()))
  const [nums, setNums] = useState({ a: '', b: '', c: '' })
  const [count, setCount] = useState('')
  const [sign, setSign] = useState('person:0')
  const [direction, setDirection] = useState('n')
  const [word, setWord] = useState('')
  const [cast, setCast] = useState<Saved | null>(null)
  const [history, setHistory] = useState<Saved[]>(loadHistory)
  const [error, setError] = useState('')
  const [lang] = useLang()
  const w = pick(PLUM_WORDS, lang)

  const result = useMemo(() => (cast ? readPlumBlossom(cast.input, cast.when) : null), [cast])

  const doCast = () => {
    setError('')
    const m = fromLocal(when)
    if (!m) return setError(pick(W).pickADateAnd)
    let input: CastInput
    const n = (x: string) => Math.trunc(Number(x))
    if (method === 'time') input = { method: 'time', ...m }
    else if (method === 'numbers') {
      if (!(n(nums.a) > 0 && n(nums.b) > 0)) return setError(pick(W).enterTwoWholeNumbers)
      input = { method: 'numbers', a: n(nums.a), b: n(nums.b), addHour: m }
    } else if (method === 'three-numbers') {
      if (!(n(nums.a) > 0 && n(nums.b) > 0 && n(nums.c) > 0)) return setError(pick(W).enterThreeWholeNumbers)
      input = { method: 'three-numbers', a: n(nums.a), b: n(nums.b), c: n(nums.c) }
    } else if (method === 'count') {
      if (!(n(count) > 0)) return setError(pick(W).enterHowManyYou)
      input = { method: 'count', n: n(count), addHour: m }
    } else if (method === 'sign') {
      input = { method: 'sign', sign, direction, addHour: m }
    } else {
      if (!splitWords(word)) return setError(pick(W).enterAWordOr)
      input = { method: 'word', text: word.trim() }
    }
    const s: Saved = { at: new Date().toISOString(), question: question.trim(), topic, input, when: m }
    setCast(s)
    const h = [s, ...history].slice(0, 20)
    setHistory(h)
    writeJson(KEYS.plumHistory, h)
  }

  return (
    <div className="plum-page">
      <section className="card">
        <h2>
          {pick(W).plumBlossomOneQuestion}
          <Note>梅花易數</Note>
        </h2>
        <p>
          {pick(W).holdOneClearQuestion}
        </p>
        <p className="small muted">
          {pick(W).goodAtQuickSpecific}
        </p>
        <div className="plum-form">
          <label>
            {pick(W).yourQuestionOptionalKept}
            <input type="text" className="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={pick(W).willTheNewJob} />
          </label>
          <div className="row">
            <label>
              {pick(W).kindOfQuestion}
              <select value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>
                {TOPICS.map((t) => (
                  <option key={t} value={t}>{w.topic[t]}</option>
                ))}
              </select>
            </label>
            <label>
              {pick(W).timeYouAsk}
              <span>
                <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />{' '}
                <button className="link" onClick={() => setWhen(toLocal(nowMoment()))}>{pick(W).now}</button>
              </span>
            </label>
          </div>
          <div className="methods">
            <span className="small muted">{pick(W).castBy}</span>
            {(
              [
                ['time', pick(W).theTimeYouAsk],
                ['sign', pick(W).aSignYouNotice],
                ['count', pick(W).aCountOfThings],
                ['word', pick(W).aWordOrName],
                ['numbers', pick(W).twoNumbers],
                ['three-numbers', pick(W).threeNumbers],
              ] as [Method, string][]
            ).map(([m, l]) => (
              <button key={m} className={`person-chip${method === m ? ' active' : ''}`} onClick={() => setMethod(m)}>
                {l}
              </button>
            ))}
          </div>
          {method === 'count' && (
            <div className="row">
              <label>
                {pick(W).howMany}
                <input type="text" inputMode="numeric" size={6} value={count} onChange={(e) => setCount(e.target.value.replace(/\D/g, ''))} />
              </label>
            </div>
          )}
          {method === 'sign' && (
            <div className="row">
              <label>
                {pick(W).whatYouNoticed}
                <select value={sign} onChange={(e) => setSign(e.target.value)}>
                  {SIGN_GROUPS.map((g) => (
                    <optgroup key={g.id} label={w.signGroup[g.id]}>
                      {g.signs.map((x, i) => (
                        <option key={i} value={`${g.id}:${i}`}>
                          {w.sign[g.id][i]} {x.zh}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <label>
                {pick(W).whereItWasOr}
                <select value={direction} onChange={(e) => setDirection(e.target.value)}>
                  {DIRECTIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {w.direction[d.id]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {method === 'word' && (
            <div className="row">
              <label>
                {pick(W).wordNameOrPhrase}
                <input type="text" className="question" value={word} onChange={(e) => setWord(e.target.value)} placeholder={pick(W).theFirstWordsYou} />
              </label>
            </div>
          )}
          {(method === 'numbers' || method === 'three-numbers') && (
            <div className="row">
              <label>
                {pick(W).firstNumber}
                <input type="text" inputMode="numeric" size={6} value={nums.a} onChange={(e) => setNums({ ...nums, a: e.target.value.replace(/\D/g, '') })} />
              </label>
              <label>
                {pick(W).secondNumber}
                <input type="text" inputMode="numeric" size={6} value={nums.b} onChange={(e) => setNums({ ...nums, b: e.target.value.replace(/\D/g, '') })} />
              </label>
              {method === 'three-numbers' && (
                <label>
                  {pick(W).thirdNumber}
                  <input type="text" inputMode="numeric" size={6} value={nums.c} onChange={(e) => setNums({ ...nums, c: e.target.value.replace(/\D/g, '') })} />
                </label>
              )}
            </div>
          )}
          <p className="small muted">
            {method === 'time' && pick(W).theTraditionalWayThe}
            {method === 'numbers' && pick(W).thinkOfTwoNumbers}
            {method === 'three-numbers' && pick(W).threeNumbersTheTop}
            {method === 'count' &&
              pick(W).countSomethingThatCatches}
            {method === 'sign' &&
              pick(W).pickWhatCaughtYour}
            {method === 'word' &&
              pick(W).typeAWordA}
          </p>
          {error && <p className="error">{error}</p>}
          <div>
            <button className="btn" onClick={doCast}>
              {pick(W).getMyAnswer}
              <Note>起卦</Note>
            </button>
          </div>
        </div>
      </section>

      {result && cast && <PlumResult result={result} topic={cast.topic} question={cast.question} />}

      {history.length > 0 && (
        <section className="card plum-history">
          <h3>{pick(W).pastCastsInThis}</h3>
          <ul className="small">
            {history.map((h) => {
              const r = readPlumBlossom(h.input, h.when)
              return (
                <li key={h.at}>
                  <button className="link" onClick={() => setCast(h)}>
                    {new Date(h.at).toLocaleString()}: {h.question || w.topic[h.topic]}, {w.hexName(r.main)} {r.main.fullZh} → {w.hexName(r.changed)} {r.changed.fullZh}
                  </button>
                </li>
              )
            })}
          </ul>
          <button
            className="link"
            onClick={() => {
              setHistory([])
              remove(KEYS.plumHistory)
            }}
          >
            {pick(W).clearHistory}
          </button>
        </section>
      )}
    </div>
  )
}
