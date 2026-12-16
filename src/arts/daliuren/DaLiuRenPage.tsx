// The 大六壬 page: the board for the moment of the question, with its lessons, transmissions and a first reading.
import { useState } from 'react'
import CopyText from '../../systems/CopyText'
import { BRANCH_INFO, type Branch } from '../../core/ganzhi'
import { Note } from '../../systems/PlainTerm'
import { ANIMAL_TH } from '../../fortune/terms.th'
import { LIUREN_PLAIN, LIUREN_VIEW } from './plainWords'
import { pick, tr, useLang } from '../../i18n/lang'
import { castLiuren, GENERAL_NAME, leaning, type LiurenChart, type Moment } from './daliuren'
import { liurenText } from './text'
import { LIUREN_WORDS } from './words'
import '../plum/plum.css'
import './daliuren.css'
import { pad2 } from '../../core/time'

function nowMoment(): Moment {
  const d = new Date()
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() }
}
const toLocal = (m: Moment) => `${m.year}-${pad2(m.month)}-${pad2(m.day)}T${pad2(m.hour)}:${pad2(m.minute)}`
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
    <div className="lr-plate" role="table" aria-label={tr({ en: 'Heaven plate over earth plate', th: 'จานฟ้าซ้อนบนจานดิน' })}>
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

/** The answer, the four lessons and the board for one cast. Exported for the plain-words test. */
export function LiurenResult({ c, question }: { c: LiurenChart; question: string }) {
  const [lang] = useLang()
  const w = pick(LIUREN_WORDS, lang)
  const v = LIUREN_VIEW[lang]
  const lean = leaning(c, lang, pick(LIUREN_PLAIN, lang))
  const animal = (b: Branch) => (lang === 'th' ? ANIMAL_TH[b] : BRANCH_INFO[b].animal)
  return (
    <>
      <section className={`card lr-verdict ${lean.tone}`}>
        <h3>
          {v.title}: <span className={`lr-tone ${lean.tone}`}>{w.tone[lean.tone]}</span>
        </h3>
        <p>{v.advice[lean.tone]}</p>
        <h4>{v.storyTitle}</h4>
        <ol className="lr-trans">
          {c.transmissions.map((t, i) => (
            <li key={i}>
              <b>{v.stage[i]}:</b> {v.step(w.general[t.general].means, w.kin[t.kin])}
              {t.void && <span className="muted"> {v.empty}</span>}
              <Note>
                {['初傳', '中傳', '末傳'][i]} {t.stem ?? ''}
                {t.branch} {t.general} {w.general[t.general].en} · {t.kin}
              </Note>
            </li>
          ))}
        </ol>
        {lean.points.some((p) => p.stage === undefined) && (
          <>
            <p className="small muted">{v.pointsLead}</p>
            <ul className="small">
              {lean.points
                .filter((p) => p.stage === undefined)
                .map((p, k) => (
                  <li key={k}>
                    <b>{p.weight > 0 ? '+' : p.weight < 0 ? '−' : '·'}</b> {p.text}
                  </li>
                ))}
            </ul>
          </>
        )}
        <p className="small muted">{v.caution}</p>
      </section>

      <section className="card">
        <h3>
          {v.lessonsTitle}
          <Note>四課</Note>
        </h3>
        <div className="lr-lessons">
          {c.lessons.map((l) => (
            <div key={l.n} className="lr-lesson">
              <span className="small muted">{v.lessonLabel(l.n)}</span>
              <b>{animal(l.upper)}</b>
              <span className="small lr-rel">{v.rel[l.rel]}</span>
              <Note>
                {l.upper}/{l.lower} {l.rel}
              </Note>
            </div>
          ))}
        </div>
        <p className="small muted">{v.lessonsNote}</p>
        <details className="tech small">
          <summary>{v.details}</summary>
          <p>
            {lang === 'th'
              ? `${w.label(c)} · ผู้ใหญ่อุปถัมภ์${c.daytime ? 'กลางวัน' : 'กลางคืน'} · ว่างในรอบสิบวันนี้: ${c.voids.join(' ')}`
              : `${c.label} · ${c.daytime ? 'daytime' : 'night-time'} noble · void this week: ${c.voids.join(' ')}`}
          </p>
          <Plate c={c} />
          <p>
            {tr({
              en: 'Each square shows the general on top, the heaven branch in the middle and the earth branch below it. Highlighted squares hold the three transmissions (三傳). The four lessons above run left to right from lesson 1; the manuals write them right to left.',
              th: 'แต่ละช่องมีเทพอยู่บนสุด กิ่งจานฟ้าอยู่กลาง และกิ่งจานดินอยู่ล่าง ช่องที่ไฮไลต์คือสามทอด (三傳) สี่บทด้านบนเรียงจากบทที่ 1 ทางซ้ายไปขวา ส่วนในตำราเขียนจากขวาไปซ้าย',
            })}
          </p>
          {lang === 'th' ? (
            <p>
              <b>วิธีเลือก: {c.method}</b>
              {c.also.length > 0 && <> (เข้าแบบ {c.also.join(', ')} ด้วย)</>} {w.method[c.method]}
            </p>
          ) : (
            <p>
              <b>Method: {c.method}</b>
              {c.also.length > 0 && <> (also {c.also.join(', ')})</>}. {w.method[c.method]}
            </p>
          )}
        </details>
      </section>
      <CopyText text={liurenText(c, question || undefined)} label={tr({ en: 'Copy the board', th: 'คัดลอกกระดาน' })} />
    </>
  )
}

export default function DaLiuRenPage() {
  const [lang] = useLang()
  const [question, setQuestion] = useState('')
  const [when, setWhen] = useState(() => toLocal(nowMoment()))
  const [cast, setCast] = useState<{ c: LiurenChart; question: string } | null>(null)
  const [error, setError] = useState('')

  const doCast = () => {
    setError('')
    const m = fromLocal(when)
    if (!m) return setError(tr({ en: 'Pick a date and time.', th: 'เลือกวันและเวลาก่อน' }))
    setCast({ c: castLiuren(m), question: question.trim() })
  }
  const c = cast?.c

  return (
    <div className="plum-page">
      <section className="card">
        <h2>
          {tr({ en: 'Great Six Ren: how a matter will start, turn and end', th: 'ต้าลิ่วเหริน: เรื่องจะเริ่ม เปลี่ยน และจบอย่างไร' })}
          <Note>大六壬</Note>
        </h2>
        <p>
          {tr({
            en: 'Ask about one matter. From the moment you ask, the app sets up the board and reads three steps: how the matter starts, how it turns and how it ends, with a leaning for the whole.',
            th: 'ถามเรื่องเดียว แอปจะตั้งกระดานจากเวลาที่คุณถาม แล้วอ่านออกมาสามช่วง คือ เรื่องเริ่มอย่างไร ระหว่างทางเป็นอย่างไร และจบอย่างไร พร้อมบอกว่าโดยรวมเอนไปทางไหน',
          })}
        </p>
        <p className="small muted">
          {tr({
            en: 'One of the three great Chinese oracles (三式), with 太乙 and 奇門遁甲.',
            th: 'หนึ่งในสามศาสตร์พยากรณ์ใหญ่ของจีน (三式) คู่กับ 太乙 และ 奇門遁甲',
          })}
        </p>
        <div className="plum-form">
          <label>
            {tr({ en: 'Your question (optional, not saved)', th: 'คำถามของคุณ (ไม่ใส่ก็ได้ ไม่มีการบันทึก)' })}
            <input type="text" className="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={tr({ en: 'How will the meeting go?', th: 'การประชุมจะออกมาเป็นอย่างไร' })} />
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
          {error && <p className="error">{error}</p>}
          <div>
            <button className="btn" onClick={doCast}>
              {tr({ en: 'Set up the board', th: 'ตั้งกระดาน' })}
            </button>
          </div>
        </div>
      </section>

      {c && cast && <LiurenResult c={c} question={cast.question} />}

      <details className="card small yao-how">
        <summary>{tr({ en: 'How the board is set', th: 'ตั้งกระดานอย่างไร' })}</summary>
        <p>
          {tr({
            en: 'In short: the time you ask turns one ring of the twelve animal signs over another. Four pairs are drawn from the day, and the three steps are picked from them by fixed rules. The rest is for readers who know the art.',
            th: 'สรุปสั้น ๆ: เวลาที่ถามจะหมุนวงสิบสองนักษัตรวงหนึ่งไปซ้อนบนอีกวง จากนั้นดึงสี่คู่ออกมาจากวัน แล้วเลือกสามช่วงจากสี่คู่นั้นตามกฎที่ตายตัว ส่วนที่เหลือสำหรับคนที่รู้ศาสตร์นี้',
          })}
        </p>
        {lang === 'th' ? (
          <ul>
            <li>แม่ทัพเดือน (月將) เปลี่ยนทุกครั้งที่ถึงสารทกลางเดือน (中氣) 亥 หลัง 雨水 戌 หลัง 春分 ไล่ไปจนถึง 子 หลัง 大寒 นำไปวางบนยามที่ถาม แล้วจานฟ้าทั้งจานจะหมุนตาม</li>
            <li>บทที่ 1 คือกิ่งจานฟ้าที่อยู่บนที่พักของก้านวัน (寄宮: 甲 寅, 乙 辰, 丙戊 巳, 丁己 未, 庚 申, 辛 戌, 壬 亥, 癸 丑) บทที่ 2 คือกิ่งจานฟ้าที่อยู่บนกิ่งของบทที่ 1 บทที่ 3 และ 4 ทำแบบเดียวกันโดยเริ่มจากกิ่งของวัน</li>
            <li>ทอดแรก (初傳) เลือกด้วยเก้าวิธี (九宗門) ดูการทำร้ายในบทก่อน แล้วจึงเทียบพวก ลุยผ่านความร้าย ทำร้ายจากไกล มองขึ้นมองลง ยืมหน้าที่ แปดรวมหนึ่ง และครวญทั้งสองแบบ ทอดกลางและทอดท้ายคือกิ่งจานฟ้าที่อยู่บนทอดก่อนหน้า 涉害 ใช้กฎย่อ (孟 ก่อน 仲 ก่อน 季)</li>
            <li>ผู้ใหญ่อุปถัมภ์ (貴人) ตั้งตามก้านของวัน แยกกลางวัน (ยาม 卯 ถึง 申) กับกลางคืน เทพอีกสิบเอ็ดองค์เรียงตามไปทางตามเข็มหรือทวนเข็มนาฬิกา ขึ้นกับว่าผู้ใหญ่อุปถัมภ์ยืนอยู่ตรงไหน</li>
          </ul>
        ) : (
        <ul>
          <li>The monthly general (月將) changes at each 中氣 solar term: 亥 after 雨水, 戌 after 春分, and so on back to 子 after 大寒. It is placed over the hour of the question, and the whole heaven plate turns with it.</li>
          <li>Lesson 1 is the heaven branch over the day stem’s lodging (寄宮: 甲 寅, 乙 辰, 丙戊 巳, 丁己 未, 庚 申, 辛 戌, 壬 亥, 癸 丑); lesson 2 is the heaven branch over lesson 1’s. Lessons 3 and 4 do the same from the day branch.</li>
          <li>The start (初傳) is chosen by the nine methods (九宗門): harm within a lesson first, then kinship, wading through harm, harm at a distance, looking up and down, borrowed charge, eight in one, and the two groans. The middle and end are the heaven branches over the one before. 涉害 is settled by the short rule (孟 before 仲 before 季).</li>
          <li>The noble (貴人) is set by the day stem, by day (卯 to 申 hours) or by night, and the other eleven generals follow it clockwise or anticlockwise depending on where it stands.</li>
        </ul>
        )}
      </details>
    </div>
  )
}
