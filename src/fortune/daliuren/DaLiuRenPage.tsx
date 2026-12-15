// The 大六壬 page: the board for the moment of the question, with its lessons, transmissions and a first reading.
import { useMemo, useState } from 'react'
import CopyText from '../../systems/CopyText'
import type { Branch } from '../../shared/ganzhi'
import { castLiuren, GENERAL_EN, GENERAL_NAME, KIN_EN, leaning, METHOD_EN, type LiurenChart, type Moment } from './daliuren'
import { LR_TONE, liurenText } from './text'
import '../../iching/plum.css'
import './daliuren.css'

const pad = (n: number) => String(n).padStart(2, '0')
function nowMoment(): Moment {
  const d = new Date()
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() }
}
const toLocal = (m: Moment) => `${m.year}-${pad(m.month)}-${pad(m.day)}T${pad(m.hour)}:${pad(m.minute)}`
function fromLocal(s: string): Moment | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s)
  return m ? { year: +m[1], month: +m[2], day: +m[3], hour: +m[4], minute: +m[5] } : null
}

/** The earth plate laid out as a square, as printed in the manuals: 巳午未申 along the top, 亥戌酉 down the right ... */
const RING: [Branch, number, number][] = [
  ['巳', 1, 1], ['午', 1, 2], ['未', 1, 3], ['申', 1, 4],
  ['辰', 2, 1], ['酉', 2, 4],
  ['卯', 3, 1], ['戌', 3, 4],
  ['寅', 4, 1], ['丑', 4, 2], ['子', 4, 3], ['亥', 4, 4],
]

function Plate({ c }: { c: LiurenChart }) {
  const used = new Set(c.transmissions.map((t) => t.branch))
  return (
    <div className="lr-plate" role="table" aria-label="Heaven plate over earth plate">
      {RING.map(([earth, row, col]) => {
        const h = c.plate[earth]
        return (
          <div key={earth} className={`lr-cell${used.has(h) ? ' used' : ''}`} style={{ gridRow: row, gridColumn: col }}>
            <span className="lr-gen">{c.generals[h]}</span>
            <b className="lr-heaven">{h}</b>
            <span className="lr-earth">{earth}</span>
          </div>
        )
      })}
      <div className="lr-centre small">
        {c.day.stem}
        {c.day.branch}日 {c.hour}時
        <br />
        {GENERAL_NAME[c.general]} {c.general}
      </div>
    </div>
  )
}

export default function DaLiuRenPage() {
  const [question, setQuestion] = useState('')
  const [when, setWhen] = useState(() => toLocal(nowMoment()))
  const [cast, setCast] = useState<{ c: LiurenChart; question: string } | null>(null)
  const [error, setError] = useState('')
  const lean = useMemo(() => (cast ? leaning(cast.c) : null), [cast])

  const doCast = () => {
    setError('')
    const m = fromLocal(when)
    if (!m) return setError('Pick a date and time.')
    setCast({ c: castLiuren(m), question: question.trim() })
  }
  const c = cast?.c

  return (
    <div className="plum-page">
      <section className="card">
        <h2>大六壬 · Great Six Ren</h2>
        <p>
          One of the three great Chinese oracles (三式), with 太乙 and 奇門遁甲. The monthly general is placed over the hour, which turns the heaven plate
          above the earth plate. Four lessons drawn from the day, and three transmissions chosen from them, tell how the matter starts, turns and ends.
        </p>
        <div className="plum-form">
          <label>
            Your question (optional, not saved)
            <input type="text" className="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="How will the meeting go?" />
          </label>
          <label>
            Time you ask
            <span>
              <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />{' '}
              <button className="link" onClick={() => setWhen(toLocal(nowMoment()))}>
                now
              </button>
            </span>
          </label>
          {error && <p className="error">{error}</p>}
          <div>
            <button className="btn" onClick={doCast}>
              Set the board 起課
            </button>
          </div>
        </div>
      </section>

      {c && lean && cast && (
        <>
          <section className="card">
            <p className="small muted">
              {c.label} · {c.daytime ? 'daytime' : 'night-time'} noble · void this week: {c.voids.join(' ')}
            </p>
            <Plate c={c} />
            <p className="small muted">
              Each square shows the general on top, the heaven branch in the middle and the earth branch below it. Highlighted squares hold the three
              transmissions.
            </p>
          </section>

          <section className="card">
            <h3>Four lessons 四課</h3>
            <div className="lr-lessons">
              {[...c.lessons].reverse().map((l) => (
                <div key={l.n} className="lr-lesson">
                  <span className="small muted">Lesson {l.n}</span>
                  <b>{l.upper}</b>
                  <span>{l.lower}</span>
                  <span className="small muted">{l.rel}</span>
                </div>
              ))}
            </div>
            <p className="small muted">Written right to left as in the manuals: lessons 1 and 2 come from the day stem (you), 3 and 4 from the day branch (the matter).</p>
            <p className="small">
              <b>Method: {c.method}</b>
              {c.also.length > 0 && <> (also {c.also.join(', ')})</>}. {METHOD_EN[c.method]}
            </p>
          </section>

          <section className={`card lr-verdict ${lean.tone}`}>
            <h3>
              Three transmissions 三傳: <span className={`lr-tone ${lean.tone}`}>{LR_TONE[lean.tone]}</span>
            </h3>
            <ol className="lr-trans">
              {c.transmissions.map((t, i) => (
                <li key={i}>
                  <b>
                    {['Start 初傳', 'Middle 中傳', 'End 末傳'][i]}: {t.stem ?? ''}
                    {t.branch}
                  </b>{' '}
                  {t.general} <span className="small muted">{GENERAL_EN[t.general].en}</span> · {t.kin}
                  {t.void && <span className="muted"> · void</span>}
                  <div className="small muted">
                    {GENERAL_EN[t.general].means}; {t.kin}: {KIN_EN[t.kin]}.
                  </div>
                </li>
              ))}
            </ol>
            <ul className="small">
              {lean.points.filter((p) => !/^The (start|middle|end),/.test(p.text)).map((p, k) => (
                <li key={k}>
                  <b>{p.weight > 0 ? '+' : p.weight < 0 ? '−' : '·'}</b> {p.text}
                </li>
              ))}
            </ul>
            <p className="small muted">
              This is a first reading from the generals, the void and how the end meets the day stem. A 六壬 reader weighs far more (the 課體 patterns, the
              year and month spirits, the person’s birth year), so treat it as a start.
            </p>
          </section>
          <CopyText text={liurenText(c, cast.question || undefined)} label="Copy the board" />
        </>
      )}

      <details className="card small yao-how">
        <summary>How the board is set</summary>
        <ul>
          <li>The monthly general (月將) changes at each 中氣 solar term: 亥 after 雨水, 戌 after 春分, and so on back to 子 after 大寒. It is placed over the hour of the question, and the whole heaven plate turns with it.</li>
          <li>Lesson 1 is the heaven branch over the day stem’s lodging (寄宮: 甲 寅, 乙 辰, 丙戊 巳, 丁己 未, 庚 申, 辛 戌, 壬 亥, 癸 丑); lesson 2 is the heaven branch over lesson 1’s. Lessons 3 and 4 do the same from the day branch.</li>
          <li>The start (初傳) is chosen by the nine methods (九宗門): harm within a lesson first, then kinship, wading through harm, harm at a distance, looking up and down, borrowed charge, eight in one, and the two groans. The middle and end are the heaven branches over the one before. 涉害 is settled by the short rule (孟 before 仲 before 季).</li>
          <li>The noble (貴人) is set by the day stem, by day (卯 to 申 hours) or by night, and the other eleven generals follow it clockwise or anticlockwise depending on where it stands.</li>
        </ul>
      </details>
    </div>
  )
}
