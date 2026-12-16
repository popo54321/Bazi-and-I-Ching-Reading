// The 六爻 page: throw three coins six times (or let the app throw), then read the chart by 納甲.
import { useMemo, useState } from 'react'
import CopyText from '../../systems/CopyText'
import { HEX_TEXT } from '../../iching/texts'
import { pick, tr, useLang } from '../../i18n/lang'
import { Note } from '../../systems/PlainTerm'
import { PLUM_WORDS } from '../../iching/words'
import { castYao, judge, throwValue, tossCoins, YAO_TOPICS, type Moment, type Throw, type YaoCast, type YaoJudgement, type YaoTopic } from './liuyao'
import { yaoText } from './text'
import { LIUYAO_WORDS, type LiuyaoWords } from './words'
import { LIUYAO_PLAIN, YAO_VIEW, cap, type YaoView } from './plainWords'
import '../../iching/plum.css'
import '../../people/people.css'
import './liuyao.css'
import { pad2 } from '../../core/time'
import { KEYS, readJson, remove, writeJson } from '../../core/store'

interface Saved {
  at: string
  question: string
  topic: YaoTopic
  throws: Throw[]
  when: Moment
}
const HEADS = [
  { en: 'no heads', th: 'ไม่มีหัว' },
  { en: '1 head', th: 'หัว 1 เหรียญ' },
  { en: '2 heads', th: 'หัว 2 เหรียญ' },
  { en: '3 heads', th: 'หัว 3 เหรียญ' },
]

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
  const v = readJson<unknown>(KEYS.liuyaoHistory, [])
  return Array.isArray(v) ? v : []
}

function Chart({ c, j, v, sw }: { c: YaoCast; j: YaoJudgement; v: YaoView; sw: LiuyaoWords }) {
  const usePos = j.use && !j.use.hidden ? j.use.line.pos : 0
  return (
    <div className="yao-chart" role="table" aria-label={tr({ en: 'The six lines, top first', th: 'หกเส้น เรียงจากบนลงล่าง' })}>
      <div className="yao-row yao-headrow" role="row">
        <span role="columnheader">{v.head.line}</span>
        <span role="columnheader">{v.head.stands}</span>
        <span role="columnheader">{v.head.marks}</span>
      </div>
      {[...c.lines].reverse().map((l) => (
        <div key={l.pos} className={`yao-row${l.pos === usePos ? ' yao-use' : ''}`} role="row">
          <span className={`yao-line ${l.yang ? 'yang' : 'yin'}`} role="cell" aria-label={l.yang ? tr({ en: 'solid line', th: 'เส้นเต็ม' }) : tr({ en: 'broken line', th: 'เส้นขาด' })}>
            <i />
            {!l.yang && <i />}
          </span>
          <span role="cell" className="yao-what">
            <b title={sw.relative[l.relative].means}>{cap(v.rel[l.relative])}</b>
            <Note>
              {l.relative} {l.stem}
              {l.branch}
            </Note>
            <span className="small yao-mood" title={sw.spirit[l.spirit]}>
              {cap(v.spirit[l.spirit])}
              <Note>{l.spirit}</Note>
            </span>
            {l.changed && (
              <span className="small yao-mood">
                → {v.becomes} {v.rel[l.changed.relative]}
                <Note>{l.changed.relative}</Note>
              </span>
            )}
          </span>
          <span role="cell" className="yao-marks small">
            {l.pos === usePos && <b className="yao-key">{v.mark.key}</b>}
            {l.world && <b>{v.mark.you}</b>}
            {l.response && <b>{v.mark.them}</b>}
            {l.moving && <b className="yao-moving">{v.mark.moving} {l.yang ? '○' : '×'}</b>}
            {l.void && <span className="muted">{v.mark.empty}</span>}
          </span>
        </div>
      ))}
    </div>
  )
}

/** The answer, the six lines and the copy button for one cast. Exported for the plain-words test. */
export function YaoResult({ chart, topic, question }: { chart: YaoCast; topic: YaoTopic; question: string }) {
  const [lang] = useLang()
  const w = pick(LIUYAO_WORDS, lang)
  const v = YAO_VIEW[lang]
  const pw = pick(PLUM_WORDS, lang)
  const verdict = useMemo(() => judge(chart, topic, lang, pick(LIUYAO_PLAIN, lang)), [chart, topic, lang])
  // The copied text is for an AI chat and stays in the classic English.
  const copy = useMemo(() => yaoText(chart, judge(chart, topic), question || undefined), [chart, topic, question])
  const main = pw.hexText[chart.main.num]
  const after = chart.changed ? pw.hexText[chart.changed.num] : null
  return (
    <>
      <section className={`card yao-verdict ${verdict.tone}`}>
        <h3>
          {w.topic[verdict.topic.id].label}: <span className={`yao-tone ${verdict.tone}`}>{w.tone[verdict.tone]}</span>
        </h3>
        <p>{verdict.use ? v.advice[verdict.tone] : v.noKey}</p>
        {verdict.use && verdict.points.length > 0 && (
          <>
            <p className="small muted">{v.pointsLead}</p>
            <ul className="small">
              {verdict.points.map((p, k) => (
                <li key={k}>
                  <b>{p.weight > 0 ? '+' : p.weight < 0 ? '−' : '·'}</b> {p.text}
                </li>
              ))}
            </ul>
          </>
        )}
        {main && (
          <p className="small">
            <b>
              {v.now} {pw.hexName(chart.main)}
            </b>
            <Note>{chart.main.fullZh}</Note> {main.gist} {main.advice}
          </p>
        )}
        {after && chart.changed && (
          <p className="small">
            <b>
              {v.leads} {pw.hexName(chart.changed)}
            </b>
            <Note>{chart.changed.fullZh}</Note> {after.gist}
          </p>
        )}
        <p className="small muted">
          {v.classic} <span className="yao-classic">{chart.main.fullZh}: {HEX_TEXT[chart.main.num].ci}</span>
        </p>
      </section>
      <section className="card">
        <h3>
          {v.chartTitle}: {pw.hexName(chart.main)}
          <Note>{chart.main.fullZh}</Note>
          {chart.changed && (
            <>
              {' '}
              → {pw.hexName(chart.changed)}
              <Note>{chart.changed.fullZh}</Note>
            </>
          )}
        </h3>
        <Chart c={chart} j={verdict} v={v} sw={w} />
        <p className="small muted">{v.chartNote}</p>
        <details className="tech small">
          <summary>{v.details}</summary>
          <p>{v.summary({ label: chart.label, palace: chart.palace.zh, element: w.element[chart.palace.element], stage: chart.stage, voids: chart.voids.join(' ') })}</p>
          <p>{v.marksKey}</p>
          <ul className="yao-tech-lines">
            {[...chart.lines].reverse().map((l) => (
              <li key={l.pos}>
                {l.pos}. {l.spirit} {l.relative} {l.stem}
                {l.branch} {w.element[l.element]}
                {l.moving ? (l.yang ? ' ○' : ' ×') : ''}
                {l.world ? ' 世' : ''}
                {l.response ? ' 應' : ''}
                {l.void ? ' 空' : ''}
                {l.changed ? ` → ${l.changed.relative} ${l.changed.stem}${l.changed.branch}` : ''}
              </li>
            ))}
          </ul>
        </details>
      </section>
      <CopyText text={copy} label={tr({ en: 'Copy the cast', th: 'คัดลอกผลเสี่ยงทาย' })} />
    </>
  )
}

export default function LiuYaoPage() {
  const [lang] = useLang()
  const w = pick(LIUYAO_WORDS, lang)
  const [question, setQuestion] = useState('')
  const [topic, setTopic] = useState<YaoTopic>('general')
  const [when, setWhen] = useState(() => toLocal(nowMoment()))
  const [throws, setThrows] = useState<(Throw | null)[]>([null, null, null, null, null, null])
  const [cast, setCast] = useState<Saved | null>(null)
  const [history, setHistory] = useState<Saved[]>(loadHistory)
  const [error, setError] = useState('')

  const chart = useMemo(() => (cast ? castYao(cast.throws.map(throwValue), cast.when) : null), [cast])

  const doCast = (t: (Throw | null)[]) => {
    setError('')
    const m = fromLocal(when)
    if (!m) return setError(tr({ en: 'Pick a date and time.', th: 'เลือกวันและเวลาก่อน' }))
    if (t.some((x) => x === null)) return setError(tr({ en: 'Enter all six throws, or let the app throw.', th: 'ใส่ผลให้ครบทั้งหกครั้ง หรือให้แอปโยนให้' }))
    const s: Saved = { at: new Date().toISOString(), question: question.trim(), topic, throws: t as Throw[], when: m }
    setCast(s)
    const h = [s, ...history].slice(0, 20)
    setHistory(h)
    writeJson(KEYS.liuyaoHistory, h) // storage full or blocked: the cast still shows
  }
  const tossForMe = () => {
    const t = tossCoins()
    setThrows(t)
    doCast(t)
  }
  const topicInfo = YAO_TOPICS.find((x) => x.id === topic)!
  const v = YAO_VIEW[lang]
  const pw = pick(PLUM_WORDS, lang)

  return (
    <div className="plum-page">
      <section className="card">
        <h2>
          {tr({ en: 'Three coins: a yes-or-no leaning for one question', th: 'โยนเหรียญ: ถามหนึ่งข้อ ดูว่าเอนไปทางดีหรือร้าย' })}
          <Note>六爻</Note>
        </h2>
        <p>
          {tr({
            en: 'Ask one question, then throw three coins six times, or let the app throw them. The six throws make six lines, and the app reads the line that stands for your question to see whether things lean your way.',
            th: 'ตั้งคำถามหนึ่งข้อ แล้วโยนเหรียญสามเหรียญหกครั้ง หรือให้แอปโยนให้ ผลทั้งหกครั้งกลายเป็นหกเส้น แอปจะดูเส้นที่หมายถึงคำถามของคุณ ว่าเรื่องเอนไปทางดีหรือร้าย',
          })}
        </p>
        <p className="small muted">
          {tr({
            en: 'This is the I Ching read by the 納甲 method, the way Chinese diviners have read it since the Han dynasty.',
            th: 'เป็นการอ่านอี้จิงแบบ 納甲 ที่หมอดูจีนใช้กันมาตั้งแต่ราชวงศ์ฮั่น',
          })}
        </p>
        <div className="plum-form">
          <label>
            {tr({ en: 'Your question (optional, kept only in this browser)', th: 'คำถามของคุณ (ไม่ใส่ก็ได้ เก็บไว้ในเบราว์เซอร์นี้เท่านั้น)' })}
            <input type="text" className="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={tr({ en: 'Will I get this job?', th: 'จะได้งานนี้ไหม' })} />
          </label>
          <div className="row">
            <label>
              {tr({ en: 'Kind of question', th: 'เรื่องที่ถาม' })}
              <select value={topic} onChange={(e) => setTopic(e.target.value as YaoTopic)}>
                {YAO_TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {w.topic[t.id].label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {tr({ en: 'Time you ask', th: 'เวลาที่ถาม' })}
              <span>
                <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />{' '}
                <button className="link" onClick={() => setWhen(toLocal(nowMoment()))}>
                  {tr({ en: 'now', th: 'ตอนนี้' })}
                </button>
              </span>
            </label>
          </div>
          <p className="small muted">
            {v.useHint(topicInfo.use, topic === 'dispute')}
          </p>
          <div>
            <button className="btn" onClick={tossForMe}>
              {tr({ en: 'Throw the coins for me', th: 'โยนเหรียญให้หน่อย' })}
            </button>
          </div>
          <details className="yao-own">
            <summary>{tr({ en: 'I threw real coins', th: 'ฉันโยนเหรียญจริงเอง' })}</summary>
            <p className="small muted">
              {tr({
                en: 'Hold three coins, think of the question and throw them six times. The first throw is the bottom line. Heads count 3 and tails 2 (some teachers count the other way; pick one way and keep to it). Tap how many came up heads each time.',
                th: 'ถือเหรียญสามเหรียญ ตั้งจิตถึงคำถาม แล้วโยนหกครั้ง ครั้งแรกคือเส้นล่างสุด หัวนับ 3 ก้อยนับ 2 (บางสำนักนับกลับกัน เลือกแบบเดียวแล้วใช้แบบนั้นตลอด) แตะว่าแต่ละครั้งออกหัวกี่เหรียญ',
              })}
            </p>
            <div className="yao-throws">
              {[5, 4, 3, 2, 1, 0].map((i) => (
                <div key={i} className="yao-throw">
                  <span className="small">
                    {tr({ en: `Throw ${i + 1}`, th: `ครั้งที่ ${i + 1}` })}
                    {i === 0 ? tr({ en: ' (bottom)', th: ' (ล่างสุด)' }) : i === 5 ? tr({ en: ' (top)', th: ' (บนสุด)' }) : ''}
                  </span>
                  {[0, 1, 2, 3].map((h) => (
                    <button
                      key={h}
                      className={`person-chip${throws[i] === h ? ' active' : ''}`}
                      onClick={() => setThrows(throws.map((x, k) => (k === i ? (h as Throw) : x)))}
                      aria-label={tr({ en: `Throw ${i + 1}: ${HEADS[h].en}`, th: `ครั้งที่ ${i + 1}: ${HEADS[h].th}` })}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <p className="small muted">
              {tr({
                en: 'No heads: a broken line that is changing (×) · 1 head: a solid line · 2 heads: a broken line · 3 heads: a solid line that is changing (○)',
                th: 'ไม่มีหัว: เส้นขาดที่กำลังเปลี่ยน (×) · หัว 1: เส้นเต็ม · หัว 2: เส้นขาด · หัว 3: เส้นเต็มที่กำลังเปลี่ยน (○)',
              })}
            </p>
            <button className="btn secondary" onClick={() => doCast(throws)}>
              {tr({ en: 'Read my throws', th: 'อ่านผลที่โยน' })}
            </button>
          </details>
          {error && <p className="error">{error}</p>}
        </div>
      </section>

      {chart && cast && <YaoResult chart={chart} topic={cast.topic} question={cast.question} />}

      <details className="card small yao-how">
        <summary>{tr({ en: 'How the reading works', th: 'อ่านผลอย่างไร' })}</summary>
        {lang === 'th' ? (
          <ul>
            <li>โยนแต่ละครั้งได้หนึ่งเส้น เรียงจากล่างขึ้นบน เส้นที่ “กำลังเปลี่ยน” จะพลิกเป็นตรงข้าม จึงได้ภาพที่สองซึ่งบอกว่าเรื่องจะไปทางไหน</li>
            <li>แต่ละเส้นหมายถึงเรื่องหนึ่งในชีวิต คือ เงินและข้าวของ งานและเรื่องกังวล เอกสารและบ้าน ลูกและความสุข หรือเพื่อนและคู่แข่ง (六親 คิดจากธาตุตามหลัก 納甲 และ 八宮)</li>
            <li>มีเส้นหนึ่งเป็นตัวคุณ (世) และอีกเส้นเป็นอีกฝ่าย (應) แต่ละเส้นยังมีอารมณ์ประจำ เช่น ข่าวดีหรือความล่าช้า (六神 ตั้งตามวัน)</li>
            <li>แอปเลือกเส้นของคำถาม แล้วดูว่าเดือนและวันที่ถามเติมแรงหรือกดเส้นนั้น เส้นนั้นยังว่างอยู่ไหม (旬空) และเส้นที่กำลังเปลี่ยนมาช่วยหรือมาขวาง ถ้าไม่มีเส้นนั้นเลย แอปจะไปหาจากเบื้องหลัง (伏神)</li>
            <li>คำตอบได้จากการรวมแต้มเหล่านี้ ตำราอย่าง 增刪卜易 ลงลึกกว่านี้มาก ให้ถือว่านี่เป็นการอ่านเบื้องต้น ยังไม่ใช่คำตัดสิน</li>
          </ul>
        ) : (
          <ul>
            <li>Each throw gives one line, from the bottom up. A line that is “changing” flips to its opposite, which gives a second figure: where things are heading.</li>
            <li>Each line stands for a part of life: money and things, work and worries, papers and home, children and joy, or friends and rivals (the 六親, worked out from the elements by the 納甲 and 八宮 rules).</li>
            <li>One line is you (世) and one is the other side (應). Each line also carries a mood, such as good news or delays (the 六神, set by the day).</li>
            <li>The app picks the line for your question and checks whether the month and the day you asked give it strength or hold it down, whether it is still empty (旬空), and whether changing lines help it or work against it. If the line does not show at all, the app looks for it in the background (伏神).</li>
            <li>The answer adds these up. Manuals such as 增刪卜易 go much further, so take this as a first reading, not the last word.</li>
          </ul>
        )}
      </details>

      {history.length > 0 && (
        <section className="card plum-history">
          <h3>{tr({ en: 'Past casts in this browser', th: 'ผลเสี่ยงทายครั้งก่อนในเบราว์เซอร์นี้' })}</h3>
          <ul className="small">
            {history.map((h) => {
              const c = castYao(h.throws.map(throwValue), h.when)
              return (
                <li key={h.at}>
                  <button className="link" onClick={() => setCast(h)}>
                    {new Date(h.at).toLocaleString(lang === 'th' ? 'th-TH-u-ca-gregory' : undefined)}: {h.question || (w.topic[h.topic]?.label ?? '')}, {pw.hexName(c.main)} {c.main.fullZh}
                    {c.changed ? ` → ${pw.hexName(c.changed)} ${c.changed.fullZh}` : ''}
                  </button>
                </li>
              )
            })}
          </ul>
          <button
            className="link"
            onClick={() => {
              setHistory([])
              remove(KEYS.liuyaoHistory)
            }}
          >
            {tr({ en: 'Clear history', th: 'ล้างประวัติ' })}
          </button>
        </section>
      )}
    </div>
  )
}
