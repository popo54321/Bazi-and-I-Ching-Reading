import { useMemo, useState } from 'react'
import ReadingView from '../reading/ReadingView'
import CopyText from '../systems/CopyText'
import HexagramFigure from './HexagramFigure'
import { readPlumBlossom, type CastInput, type CastMethod, type Moment } from './cast'
import { DIRECTIONS, SIGN_GROUPS, splitWords } from './signs'
import { plumReading, plumText } from './reading'
import { TOPICS, TOPIC_EN, type Topic } from './texts'
import './plum.css'
import '../people/people.css'

type Method = CastMethod
interface Saved {
  at: string
  question: string
  topic: Topic
  input: CastInput
  when: Moment
}
const KEY = 'bazi.plum.history.v1'

function nowMoment(): Moment {
  const d = new Date()
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() }
}
const pad = (n: number) => String(n).padStart(2, '0')
const toLocal = (m: Moment) => `${m.year}-${pad(m.month)}-${pad(m.day)}T${pad(m.hour)}:${pad(m.minute)}`
function fromLocal(s: string): Moment | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s)
  return m ? { year: +m[1], month: +m[2], day: +m[3], hour: +m[4], minute: +m[5] } : null
}
function loadHistory(): Saved[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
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

  const result = useMemo(() => (cast ? readPlumBlossom(cast.input, cast.when) : null), [cast])
  const reading = useMemo(() => (result && cast ? plumReading(result, cast.topic, cast.question || undefined) : null), [result, cast])

  const doCast = () => {
    setError('')
    const m = fromLocal(when)
    if (!m) return setError('Pick a date and time.')
    let input: CastInput
    const n = (x: string) => Math.trunc(Number(x))
    if (method === 'time') input = { method: 'time', ...m }
    else if (method === 'numbers') {
      if (!(n(nums.a) > 0 && n(nums.b) > 0)) return setError('Enter two whole numbers above 0.')
      input = { method: 'numbers', a: n(nums.a), b: n(nums.b), addHour: m }
    } else if (method === 'three-numbers') {
      if (!(n(nums.a) > 0 && n(nums.b) > 0 && n(nums.c) > 0)) return setError('Enter three whole numbers above 0.')
      input = { method: 'three-numbers', a: n(nums.a), b: n(nums.b), c: n(nums.c) }
    } else if (method === 'count') {
      if (!(n(count) > 0)) return setError('Enter how many you counted, a whole number above 0.')
      input = { method: 'count', n: n(count), addHour: m }
    } else if (method === 'sign') {
      input = { method: 'sign', sign, direction, addHour: m }
    } else {
      if (!splitWords(word)) return setError('Enter a word or name with at least two letters.')
      input = { method: 'word', text: word.trim() }
    }
    const s: Saved = { at: new Date().toISOString(), question: question.trim(), topic, input, when: m }
    setCast(s)
    const h = [s, ...history].slice(0, 20)
    setHistory(h)
    localStorage.setItem(KEY, JSON.stringify(h))
  }

  return (
    <div className="plum-page">
      <section className="card">
        <h2>梅花易數 · Plum Blossom I Ching</h2>
        <p>
          Hold one clear question in mind, then cast. Plum Blossom I Ching was set down by the Song dynasty sage Shao Yong (邵雍). Instead of coins or yarrow stalks it uses the moment you ask, or numbers that come to you, to build a hexagram from the I Ching (易經), then reads it through the five elements.
        </p>
        <p className="small muted">
          Good at: quick, specific answers about one matter, with a likely outcome and timing. Limits: it answers the question asked, not your whole life; ask once and do not keep recasting the same question, as the classic itself warns.
        </p>
        <div className="plum-form">
          <label>
            Your question (optional, kept only in this browser)
            <input type="text" className="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Will the new job offer work out?" />
          </label>
          <div className="row">
            <label>
              Kind of question
              <select value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>
                {TOPICS.map((t) => (
                  <option key={t} value={t}>{TOPIC_EN[t]}</option>
                ))}
              </select>
            </label>
            <label>
              Time you ask
              <span>
                <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />{' '}
                <button className="link" onClick={() => setWhen(toLocal(nowMoment()))}>now</button>
              </span>
            </label>
          </div>
          <div className="methods">
            <span className="small muted">Cast by:</span>
            {(
              [
                ['time', 'the time you ask'],
                ['sign', 'a sign you notice'],
                ['count', 'a count of things or sounds'],
                ['word', 'a word or name'],
                ['numbers', 'two numbers'],
                ['three-numbers', 'three numbers'],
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
                How many
                <input type="text" inputMode="numeric" size={6} value={count} onChange={(e) => setCount(e.target.value.replace(/\D/g, ''))} />
              </label>
            </div>
          )}
          {method === 'sign' && (
            <div className="row">
              <label>
                What you noticed
                <select value={sign} onChange={(e) => setSign(e.target.value)}>
                  {SIGN_GROUPS.map((g) => (
                    <optgroup key={g.id} label={g.name}>
                      {g.signs.map((x, i) => (
                        <option key={i} value={`${g.id}:${i}`}>
                          {x.en} {x.zh}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <label>
                Where it was, or where it came from
                <select value={direction} onChange={(e) => setDirection(e.target.value)}>
                  {DIRECTIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.en}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {method === 'word' && (
            <div className="row">
              <label>
                Word, name or phrase
                <input type="text" className="question" value={word} onChange={(e) => setWord(e.target.value)} placeholder="The first words you hear or read" />
              </label>
            </div>
          )}
          {(method === 'numbers' || method === 'three-numbers') && (
            <div className="row">
              <label>
                First number
                <input type="text" inputMode="numeric" size={6} value={nums.a} onChange={(e) => setNums({ ...nums, a: e.target.value.replace(/\D/g, '') })} />
              </label>
              <label>
                Second number
                <input type="text" inputMode="numeric" size={6} value={nums.b} onChange={(e) => setNums({ ...nums, b: e.target.value.replace(/\D/g, '') })} />
              </label>
              {method === 'three-numbers' && (
                <label>
                  Third number
                  <input type="text" inputMode="numeric" size={6} value={nums.c} onChange={(e) => setNums({ ...nums, c: e.target.value.replace(/\D/g, '') })} />
                </label>
              )}
            </div>
          )}
          <p className="small muted">
            {method === 'time' && 'The traditional way: the year animal, lunar month, lunar day and two-hour period of the moment you ask make the hexagram.'}
            {method === 'numbers' && 'Think of two numbers, or use ones you notice (a house number, a count of things you see). The first makes the upper trigram, the second the lower, and the hour is added for the moving line.'}
            {method === 'three-numbers' && 'Three numbers: upper trigram, lower trigram and moving line, with nothing added.'}
            {method === 'count' &&
              'The classic counting method (物數占, 聲音占): count something that catches your attention as you think of the question, such as birds on a wire, knocks at the door or a bell’s strokes. The count makes the upper trigram; the count plus the hour makes the lower trigram and the moving line.'}
            {method === 'sign' &&
              'Reading the signs around you (外應): Shao Yong cast from what happened in front of him, such as two sparrows fighting on a plum branch. Pick what caught your eye and where it was. The thing gives the upper trigram, by the images of the 說卦傳; the direction gives the lower trigram, by the Later Heaven (後天) compass; the hour joins the moving-line sum.'}
            {method === 'word' &&
              'The word method (字占): the classic splits a phrase in two, the smaller part on top, and counts the strokes of the Chinese characters. For other scripts this counts letters instead: the words are split in two (fewer words on top), or a single word down the middle. For Chinese, you can count the strokes yourself and use “two numbers”.'}
          </p>
          {error && <p className="error">{error}</p>}
          <div>
            <button className="btn" onClick={doCast}>Cast the hexagram 起卦</button>
          </div>
        </div>
      </section>

      {result && reading && cast && (
        <>
          <section className="card">
            <div className="hex-row">
              <HexagramFigure hex={result.main} title="Situation 本卦" moving={result.movingLine} bodyPosition={result.bodyPosition} />
              <span className="hex-arrow">→</span>
              <HexagramFigure hex={result.mutual} title="Unfolding 互卦" />
              <span className="hex-arrow">→</span>
              <HexagramFigure hex={result.changed} title="Outcome 變卦" />
            </div>
            <p className="small muted" style={{ textAlign: 'center' }}>
              Red lines are the body (you); the mark beside a line shows the moving line.
            </p>
          </section>
          <ReadingView reading={reading} title="Reading" />
          <CopyText text={plumText(result, cast.topic, cast.question || undefined)} label="Copy reading data" />
        </>
      )}

      {history.length > 0 && (
        <section className="card plum-history">
          <h3>Past casts in this browser</h3>
          <ul className="small">
            {history.map((h) => {
              const r = readPlumBlossom(h.input, h.when)
              return (
                <li key={h.at}>
                  <button className="link" onClick={() => setCast(h)}>
                    {new Date(h.at).toLocaleString()}: {h.question || TOPIC_EN[h.topic]}, {r.main.fullZh} → {r.changed.fullZh}
                  </button>
                </li>
              )
            })}
          </ul>
          <button
            className="link"
            onClick={() => {
              setHistory([])
              localStorage.removeItem(KEY)
            }}
          >
            Clear history
          </button>
        </section>
      )}
    </div>
  )
}
