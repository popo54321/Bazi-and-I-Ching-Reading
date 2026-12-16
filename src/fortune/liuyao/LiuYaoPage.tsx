// The 六爻 page: throw three coins six times (or let the app throw), then read the chart by 納甲.
import { useMemo, useState } from 'react'
import CopyText from '../../systems/CopyText'
import { HEX_TEXT } from '../../iching/texts'
import { pick, tr, useLang } from '../../i18n/lang'
import { castYao, judge, throwValue, tossCoins, YAO_TOPICS, type Moment, type Throw, type YaoCast, type YaoJudgement, type YaoTopic } from './liuyao'
import { yaoText } from './text'
import { LIUYAO_WORDS, type LiuyaoWords } from './words'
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

function Chart({ c, j, w }: { c: YaoCast; j: YaoJudgement; w: LiuyaoWords }) {
  const usePos = j.use && !j.use.hidden ? j.use.line.pos : 0
  return (
    <div className="yao-chart" role="table" aria-label={tr({ en: 'The six lines, top first', th: 'หกเส้น เรียงจากบนลงล่าง' })}>
      <div className="yao-row yao-headrow" role="row">
        <span>{tr({ en: 'Spirit', th: 'เทพ' })}</span>
        <span>{tr({ en: 'Relative', th: 'ญาติ' })}</span>
        <span>{tr({ en: 'Line', th: 'เส้น' })}</span>
        <span />
        <span>{tr({ en: 'Turns into', th: 'กลายเป็น' })}</span>
      </div>
      {[...c.lines].reverse().map((l) => (
        <div key={l.pos} className={`yao-row${l.pos === usePos ? ' yao-use' : ''}`} role="row">
          <span className="small" title={w.spirit[l.spirit]}>
            {l.spirit}
          </span>
          <span title={`${w.relative[l.relative].en}: ${w.relative[l.relative].means}`}>
            {l.relative} <span className="small">{l.stem}{l.branch} {w.element[l.element]}</span>
          </span>
          <span className={`yao-line ${l.yang ? 'yang' : 'yin'}`} aria-label={l.yang ? tr({ en: 'yang line', th: 'เส้นหยาง' }) : tr({ en: 'yin line', th: 'เส้นหยิน' })}>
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
  const verdict = useMemo(() => (chart && cast ? judge(chart, cast.topic, lang) : null), [chart, cast, lang])
  // The copied text is for an AI chat and stays in English.
  const copy = useMemo(() => (chart && cast ? yaoText(chart, judge(chart, cast.topic), cast.question || undefined) : ''), [chart, cast])

  const doCast = (t: (Throw | null)[]) => {
    setError('')
    const m = fromLocal(when)
    if (!m) return setError(tr({ en: 'Pick a date and time.', th: 'เลือกวันและเวลาก่อน' }))
    if (t.some((x) => x === null)) return setError(tr({ en: 'Enter all six throws, or let the app throw.', th: 'ใส่ผลให้ครบทั้งหกครั้ง หรือให้แอปโยนให้' }))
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
        <h2>{tr({ en: '六爻 · Six Lines (three coins)', th: '六爻 · ลิ่วเหยา (เสี่ยงทายหกเส้น)' })}</h2>
        <p>
          {tr({
            en: 'The I Ching cast with three coins, read the way Chinese diviners have read it since the Han dynasty: each line gets a stem and branch (納甲), a role in your life (六親) and a spirit (六神), and the line that stands for your question is weighed against the month and the day.',
            th: 'เสี่ยงทายอี้จิงด้วยเหรียญสามเหรียญ แล้วอ่านแบบที่หมอดูจีนอ่านกันมาตั้งแต่ราชวงศ์ฮั่น แต่ละเส้นได้ก้านและกิ่ง (納甲) ได้บทบาทในชีวิต (六親) และได้เทพประจำ (六神) จากนั้นนำเส้นที่แทนคำถามของคุณมาชั่งกับเดือนและวัน',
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
            {lang === 'th'
              ? `เส้นหลักของคำถามนี้คือ ${topicInfo.use} เพราะ${w.topic[topic].why}`
              : `The key line for this question is ${topicInfo.use}: ${topicInfo.why}.`}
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
                en: '0 heads: old yin, moving (×) · 1 head: yang · 2 heads: yin · 3 heads: old yang, moving (○)',
                th: 'ไม่มีหัว: หยินแก่ เส้นเคลื่อน (×) · หัว 1: หยาง · หัว 2: หยิน · หัว 3: หยางแก่ เส้นเคลื่อน (○)',
              })}
            </p>
            <button className="btn secondary" onClick={() => doCast(throws)}>
              {tr({ en: 'Read my throws', th: 'อ่านผลที่โยน' })}
            </button>
          </details>
          {error && <p className="error">{error}</p>}
        </div>
      </section>

      {chart && verdict && cast && (
        <>
          <section className="card">
            <h3>
              {chart.main.fullZh} {lang === 'en' && <span className="small muted">{chart.main.en}</span>}
              {chart.changed && (
                <>
                  {' '}
                  → {chart.changed.fullZh} {lang === 'en' && <span className="small muted">{chart.changed.en}</span>}
                </>
              )}
            </h3>
            <p className="small muted">
              {lang === 'th'
                ? `${chart.label} · เรือน ${chart.palace.zh} (${w.element[chart.palace.element]}) ${chart.stage} · ว่างในรอบสิบวันนี้: ${chart.voids.join(' ')}`
                : `${chart.label} · ${chart.palace.zh} palace (${chart.palace.element}), ${chart.stage} · void this week: ${chart.voids.join(' ')}`}
            </p>
            <Chart c={chart} j={verdict} w={w} />
            <p className="small muted">
              {tr({
                en: 'Top line first. ○ and × mark moving lines; 世 is you, 應 the other side or the matter; 空 is void. The highlighted line is the key line.',
                th: 'เส้นบนสุดอยู่แถวแรก ○ และ × คือเส้นเคลื่อน 世 คือตัวคุณ 應 คืออีกฝ่ายหรือตัวเรื่อง 空 คือว่าง เส้นที่ไฮไลต์คือเส้นหลัก',
              })}
            </p>
          </section>
          <section className={`card yao-verdict ${verdict.tone}`}>
            <h3>
              {w.topic[verdict.topic.id].label}: <span className={`yao-tone ${verdict.tone}`}>{w.tone[verdict.tone]}</span>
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
              <p className="small">
                {tr({
                  en: 'The key line is missing from the cast and from its palace, so this cast says nothing clear about the question.',
                  th: 'ไม่พบเส้นหลักทั้งในผลเสี่ยงทายและในเรือนของมัน ครั้งนี้จึงยังตอบคำถามไม่ได้ชัด',
                })}
              </p>
            )}
            {/* The hexagram summaries (HEX_TEXT) have no Thai yet, so Thai shows only the classic judgement. */}
            {main && (
              <p className="small">
                <b>{chart.main.fullZh}:</b> {main.ci}
                {lang === 'en' && ` ${main.gist} ${main.advice}`}
              </p>
            )}
            {after && chart.changed && lang === 'en' && (
              <p className="small">
                <b>Where it leads, {chart.changed.fullZh}:</b> {after.gist}
              </p>
            )}
            {chart.changed && lang === 'th' && (
              <p className="small">
                <b>เรื่องจะไปจบที่ {chart.changed.fullZh}</b>
              </p>
            )}
          </section>
          <CopyText text={copy} label={tr({ en: 'Copy the cast', th: 'คัดลอกผลเสี่ยงทาย' })} />
        </>
      )}

      <details className="card small yao-how">
        <summary>{tr({ en: 'How the reading works', th: 'อ่านอย่างไร' })}</summary>
        {lang === 'th' ? (
          <ul>
            <li>แต่ละเส้นรับก้านและกิ่งจากลักษณ์ของมัน (納甲 ตำราว่าเป็นของจิงฟาง 京房 สมัยราชวงศ์ฮั่น) ทุกเส้นจึงมีธาตุประจำ</li>
            <li>卦 ทุกตัวอยู่ในเรือนใดเรือนหนึ่งจากแปดเรือน (八宮) ธาตุของเรือนกำหนดญาติ (六親) ของแต่ละเส้น ธาตุที่หนุนเรือนคือ 父母 (ธาตุอุปถัมภ์) ธาตุที่เรือนหนุนคือ 子孫 (ธาตุแสดงออก) ธาตุที่เรือนข่มคือ 妻財 (ธาตุทรัพย์) ธาตุที่ข่มเรือนคือ 官鬼 (ธาตุอำนาจ) และธาตุเดียวกันคือ 兄弟 (ธาตุเพื่อน)</li>
            <li>เส้นเจ้าตัว 世 คือคุณ เส้นอีกฝ่าย 應 คือฝั่งตรงข้าม หกเทพ (六神) ไล่ขึ้นจากเส้นที่ 1 โดยเริ่มตามก้านของวัน</li>
            <li>เส้นหลัก (用神) ขึ้นกับเรื่องที่ถาม ถ้าเดือนและวันหนุนก็มีกำลัง ถ้าปะทะก็แตก ถ้าตกว่าง (旬空) ก็ยังว่างเปล่า เส้นเคลื่อนที่หนุนเป็นตัวช่วย เส้นเคลื่อนที่ข่มเป็นตัวขวาง ถ้าไม่มีเส้นหลักเลย จะไปหาเส้นซ่อน (伏神) ใน卦ต้นของเรือน</li>
            <li>ผลสรุปได้จากการรวมแต้มเหล่านี้ ตำราอย่าง 增刪卜易 ลงลึกกว่านี้มาก ให้ถือว่านี่เป็นการอ่านเบื้องต้น ยังไม่ใช่คำตัดสิน</li>
          </ul>
        ) : (
          <ul>
            <li>Each line takes a stem and branch from its trigram (納甲, credited to Jing Fang 京房 of the Han dynasty), so each line has an element.</li>
            <li>Every hexagram belongs to one of eight palaces (八宮). The palace’s element sets each line’s relative (六親): what feeds the palace is 父母, what it feeds is 子孫, what it controls is 妻財, what controls it is 官鬼, and the same element is 兄弟.</li>
            <li>The world line 世 is you and the response line 應 the other side. The spirits (六神) run up from line 1, starting from the day stem.</li>
            <li>The key line (用神) depends on the question. It is strong when the month and day feed it, broken when they clash it, and empty when it is void (旬空). Moving lines that feed it help; moving lines that control it work against it. If it is missing, the reading looks for it hidden (伏神) in the palace’s first hexagram.</li>
            <li>The verdict adds these up. Manuals such as 增刪卜易 go much further, so treat this as a first reading, not the last word.</li>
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
                    {new Date(h.at).toLocaleString(lang === 'th' ? 'th-TH-u-ca-gregory' : undefined)}: {h.question || (w.topic[h.topic]?.label ?? '')}, {c.main.fullZh}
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
            {tr({ en: 'Clear history', th: 'ล้างประวัติ' })}
          </button>
        </section>
      )}
    </div>
  )
}
