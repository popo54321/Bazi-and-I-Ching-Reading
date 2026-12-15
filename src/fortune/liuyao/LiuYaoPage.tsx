// The 六爻 page: throw three coins six times (or let the app throw), then read the chart by 納甲.
import { useMemo, useState } from 'react'
import CopyText from '../../systems/CopyText'
import { HEX_TEXT } from '../../iching/texts'
import { castYao, judge, RELATIVE_EN, SPIRIT_EN, throwValue, tossCoins, YAO_TOPICS, type Moment, type Throw, type YaoCast, type YaoJudgement, type YaoTopic } from './liuyao'
import { TONE_WORD, yaoText } from './text'
import '../../iching/plum.css'
import '../../people/people.css'
import './liuyao.css'

interface Saved {
  at: string
  question: string
  topic: YaoTopic
  throws: Throw[]
  when: Moment
}
const KEY = 'bazi.liuyao.history.v1'
const HEADS = ['no heads', '1 head', '2 heads', '3 heads']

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

function Chart({ c, j }: { c: YaoCast; j: YaoJudgement }) {
  const usePos = j.use && !j.use.hidden ? j.use.line.pos : 0
  return (
    <div className="yao-chart" role="table" aria-label="The six lines, top first">
      <div className="yao-row yao-headrow" role="row">
        <span>Spirit</span>
        <span>Relative</span>
        <span>Line</span>
        <span />
        <span>Turns into</span>
      </div>
      {[...c.lines].reverse().map((l) => (
        <div key={l.pos} className={`yao-row${l.pos === usePos ? ' yao-use' : ''}`} role="row">
          <span className="small" title={SPIRIT_EN[l.spirit]}>
            {l.spirit}
          </span>
          <span title={`${RELATIVE_EN[l.relative].en}: ${RELATIVE_EN[l.relative].means}`}>
            {l.relative} <span className="small">{l.stem}{l.branch} {l.element}</span>
          </span>
          <span className={`yao-line ${l.yang ? 'yang' : 'yin'}`} aria-label={l.yang ? 'yang line' : 'yin line'}>
            <i />
            {!l.yang && <i />}
          </span>
          <span className="yao-marks">
            {l.moving && <b className="yao-moving">{l.yang ? '○' : '×'}</b>}
            {l.world && <b>世</b>}
            {l.response && <b>應</b>}
            {l.void && <span className="muted">空</span>}
          </span>
          <span className="small">{l.changed ? `${l.changed.relative} ${l.changed.stem}${l.changed.branch}` : ''}</span>
        </div>
      ))}
    </div>
  )
}

export default function LiuYaoPage() {
  const [question, setQuestion] = useState('')
  const [topic, setTopic] = useState<YaoTopic>('general')
  const [when, setWhen] = useState(() => toLocal(nowMoment()))
  const [throws, setThrows] = useState<(Throw | null)[]>([null, null, null, null, null, null])
  const [cast, setCast] = useState<Saved | null>(null)
  const [history, setHistory] = useState<Saved[]>(loadHistory)
  const [error, setError] = useState('')

  const chart = useMemo(() => (cast ? castYao(cast.throws.map(throwValue), cast.when) : null), [cast])
  const verdict = useMemo(() => (chart && cast ? judge(chart, cast.topic) : null), [chart, cast])

  const doCast = (t: (Throw | null)[]) => {
    setError('')
    const m = fromLocal(when)
    if (!m) return setError('Pick a date and time.')
    if (t.some((x) => x === null)) return setError('Enter all six throws, or let the app throw.')
    const s: Saved = { at: new Date().toISOString(), question: question.trim(), topic, throws: t as Throw[], when: m }
    setCast(s)
    const h = [s, ...history].slice(0, 20)
    setHistory(h)
    try {
      localStorage.setItem(KEY, JSON.stringify(h))
    } catch {
      // storage full or blocked: the cast still shows
    }
  }
  const tossForMe = () => {
    const t = tossCoins()
    setThrows(t)
    doCast(t)
  }
  const topicInfo = YAO_TOPICS.find((x) => x.id === topic)!
  const main = chart ? HEX_TEXT[chart.main.num] : null
  const after = chart?.changed ? HEX_TEXT[chart.changed.num] : null

  return (
    <div className="plum-page">
      <section className="card">
        <h2>六爻 · Six Lines (three coins)</h2>
        <p>
          The I Ching cast with three coins, read the way Chinese diviners have read it since the Han dynasty: each line gets a stem and branch (納甲), a role
          in your life (六親) and a spirit (六神), and the line that stands for your question is weighed against the month and the day.
        </p>
        <div className="plum-form">
          <label>
            Your question (optional, kept only in this browser)
            <input type="text" className="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Will I get this job?" />
          </label>
          <div className="row">
            <label>
              Kind of question
              <select value={topic} onChange={(e) => setTopic(e.target.value as YaoTopic)}>
                {YAO_TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.en}
                  </option>
                ))}
              </select>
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
          </div>
          <p className="small muted">The key line for this question is {topicInfo.use}: {topicInfo.why}.</p>
          <div>
            <button className="btn" onClick={tossForMe}>
              Throw the coins for me
            </button>
          </div>
          <details className="yao-own">
            <summary>I threw real coins</summary>
            <p className="small muted">
              Hold three coins, think of the question and throw them six times. The first throw is the bottom line. Heads count 3 and tails 2 (some
              teachers count the other way; pick one way and keep to it). Tap how many came up heads each time.
            </p>
            <div className="yao-throws">
              {[5, 4, 3, 2, 1, 0].map((i) => (
                <div key={i} className="yao-throw">
                  <span className="small">
                    Throw {i + 1}
                    {i === 0 ? ' (bottom)' : i === 5 ? ' (top)' : ''}
                  </span>
                  {[0, 1, 2, 3].map((h) => (
                    <button
                      key={h}
                      className={`person-chip${throws[i] === h ? ' active' : ''}`}
                      onClick={() => setThrows(throws.map((x, k) => (k === i ? (h as Throw) : x)))}
                      aria-label={`Throw ${i + 1}: ${HEADS[h]}`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <p className="small muted">0 heads: old yin, moving (×) · 1 head: yang · 2 heads: yin · 3 heads: old yang, moving (○)</p>
            <button className="btn secondary" onClick={() => doCast(throws)}>
              Read my throws
            </button>
          </details>
          {error && <p className="error">{error}</p>}
        </div>
      </section>

      {chart && verdict && cast && (
        <>
          <section className="card">
            <h3>
              {chart.main.fullZh} <span className="small muted">{chart.main.en}</span>
              {chart.changed && (
                <>
                  {' '}
                  → {chart.changed.fullZh} <span className="small muted">{chart.changed.en}</span>
                </>
              )}
            </h3>
            <p className="small muted">
              {chart.label} · {chart.palace.zh} palace ({chart.palace.element}), {chart.stage} · void this week: {chart.voids.join(' ')}
            </p>
            <Chart c={chart} j={verdict} />
            <p className="small muted">
              Top line first. ○ and × mark moving lines; 世 is you, 應 the other side or the matter; 空 is void. The highlighted line is the key line.
            </p>
          </section>
          <section className={`card yao-verdict ${verdict.tone}`}>
            <h3>
              {verdict.topic.en}: <span className={`yao-tone ${verdict.tone}`}>{TONE_WORD[verdict.tone]}</span>
            </h3>
            {verdict.use ? (
              <ul className="small">
                {verdict.points.map((p, k) => (
                  <li key={k}>
                    <b>{p.weight > 0 ? '+' : p.weight < 0 ? '−' : '·'}</b> {p.text}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="small">The key line is missing from the cast and from its palace, so this cast says nothing clear about the question.</p>
            )}
            {main && (
              <p className="small">
                <b>{chart.main.fullZh}:</b> {main.ci} {main.gist} {main.advice}
              </p>
            )}
            {after && chart.changed && (
              <p className="small">
                <b>Where it leads, {chart.changed.fullZh}:</b> {after.gist}
              </p>
            )}
          </section>
          <CopyText text={yaoText(chart, verdict, cast.question || undefined)} label="Copy the cast" />
        </>
      )}

      <details className="card small yao-how">
        <summary>How the reading works</summary>
        <ul>
          <li>Each line takes a stem and branch from its trigram (納甲, credited to Jing Fang 京房 of the Han dynasty), so each line has an element.</li>
          <li>Every hexagram belongs to one of eight palaces (八宮). The palace’s element sets each line’s relative (六親): what feeds the palace is 父母, what it feeds is 子孫, what it controls is 妻財, what controls it is 官鬼, and the same element is 兄弟.</li>
          <li>The world line 世 is you and the response line 應 the other side. The spirits (六神) run up from line 1, starting from the day stem.</li>
          <li>The key line (用神) depends on the question. It is strong when the month and day feed it, broken when they clash it, and empty when it is void (旬空). Moving lines that feed it help; moving lines that control it work against it. If it is missing, the reading looks for it hidden (伏神) in the palace’s first hexagram.</li>
          <li>The verdict adds these up. Manuals such as 增刪卜易 go much further, so treat this as a first reading, not the last word.</li>
        </ul>
      </details>

      {history.length > 0 && (
        <section className="card plum-history">
          <h3>Past casts in this browser</h3>
          <ul className="small">
            {history.map((h) => {
              const c = castYao(h.throws.map(throwValue), h.when)
              return (
                <li key={h.at}>
                  <button className="link" onClick={() => setCast(h)}>
                    {new Date(h.at).toLocaleString()}: {h.question || YAO_TOPICS.find((t) => t.id === h.topic)?.en}, {c.main.fullZh}
                    {c.changed ? ` → ${c.changed.fullZh}` : ''}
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
