// The 大六壬 page: the board for the moment of the question, with its lessons, transmissions and a first reading.
import { useMemo, useState } from 'react'
import CopyText from '../../systems/CopyText'
import type { Branch } from '../../shared/ganzhi'
import { pick, tr, useLang } from '../../i18n/lang'
import { castLiuren, GENERAL_NAME, leaning, type LiurenChart, type Moment } from './daliuren'
import { liurenText } from './text'
import { LIUREN_WORDS } from './words'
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

export default function DaLiuRenPage() {
  const [lang] = useLang()
  const w = pick(LIUREN_WORDS, lang)
  const [question, setQuestion] = useState('')
  const [when, setWhen] = useState(() => toLocal(nowMoment()))
  const [cast, setCast] = useState<{ c: LiurenChart; question: string } | null>(null)
  const [error, setError] = useState('')
  const lean = useMemo(() => (cast ? leaning(cast.c, lang) : null), [cast, lang])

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
        <h2>{tr({ en: '大六壬 · Great Six Ren', th: '大六壬 · ต้าลิ่วเหริน' })}</h2>
        <p>
          {tr({
            en: 'One of the three great Chinese oracles (三式), with 太乙 and 奇門遁甲. The monthly general is placed over the hour, which turns the heaven plate above the earth plate. Four lessons drawn from the day, and three transmissions chosen from them, tell how the matter starts, turns and ends.',
            th: 'หนึ่งในสามศาสตร์พยากรณ์ใหญ่ของจีน (三式) คู่กับ 太乙 และ 奇門遁甲 วางแม่ทัพเดือนไว้บนยามที่ถาม จานฟ้าจึงหมุนไปบนจานดิน จากนั้นดึงสี่บทออกมาจากวัน แล้วเลือกสามทอดจากสี่บทนั้น เพื่อบอกว่าเรื่องจะเริ่ม เปลี่ยน และจบอย่างไร',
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
              {tr({ en: 'Set the board 起課', th: 'ตั้งกระดาน 起課' })}
            </button>
          </div>
        </div>
      </section>

      {c && lean && cast && (
        <>
          <section className="card">
            <p className="small muted">
              {lang === 'th'
                ? `${w.label(c)} · ผู้ใหญ่อุปถัมภ์${c.daytime ? 'กลางวัน' : 'กลางคืน'} · ว่างในรอบสิบวันนี้: ${c.voids.join(' ')}`
                : `${c.label} · ${c.daytime ? 'daytime' : 'night-time'} noble · void this week: ${c.voids.join(' ')}`}
            </p>
            <Plate c={c} />
            <p className="small muted">
              {tr({
                en: 'Each square shows the general on top, the heaven branch in the middle and the earth branch below it. Highlighted squares hold the three transmissions.',
                th: 'แต่ละช่องมีเทพอยู่บนสุด กิ่งจานฟ้าอยู่กลาง และกิ่งจานดินอยู่ล่าง ช่องที่ไฮไลต์คือสามทอด',
              })}
            </p>
          </section>

          <section className="card">
            <h3>{tr({ en: 'Four lessons 四課', th: 'สี่บท 四課' })}</h3>
            <div className="lr-lessons">
              {[...c.lessons].reverse().map((l) => (
                <div key={l.n} className="lr-lesson">
                  <span className="small muted">{tr({ en: `Lesson ${l.n}`, th: `บทที่ ${l.n}` })}</span>
                  <b>{l.upper}</b>
                  <span>{l.lower}</span>
                  <span className="small muted">{w.rel[l.rel]}</span>
                </div>
              ))}
            </div>
            <p className="small muted">
              {tr({
                en: 'Written right to left as in the manuals: lessons 1 and 2 come from the day stem (you), 3 and 4 from the day branch (the matter).',
                th: 'เรียงจากขวาไปซ้ายตามตำรา บทที่ 1 และ 2 มาจากก้านของวัน (ตัวคุณ) บทที่ 3 และ 4 มาจากกิ่งของวัน (ตัวเรื่อง)',
              })}
            </p>
            {lang === 'th' ? (
              <p className="small">
                <b>วิธีเลือก: {c.method}</b>
                {c.also.length > 0 && <> (เข้าแบบ {c.also.join(', ')} ด้วย)</>} {w.method[c.method]}
              </p>
            ) : (
              <p className="small">
                <b>Method: {c.method}</b>
                {c.also.length > 0 && <> (also {c.also.join(', ')})</>}. {w.method[c.method]}
              </p>
            )}
          </section>

          <section className={`card lr-verdict ${lean.tone}`}>
            <h3>
              {tr({ en: 'Three transmissions 三傳', th: 'สามทอด 三傳' })}: <span className={`lr-tone ${lean.tone}`}>{w.tone[lean.tone]}</span>
            </h3>
            <ol className="lr-trans">
              {c.transmissions.map((t, i) => (
                <li key={i}>
                  <b>
                    {lang === 'th' ? ['ทอดแรก 初傳', 'ทอดกลาง 中傳', 'ทอดท้าย 末傳'][i] : ['Start 初傳', 'Middle 中傳', 'End 末傳'][i]}: {t.stem ?? ''}
                    {t.branch}
                  </b>{' '}
                  {t.general} <span className="small muted">{w.general[t.general].en}</span> · {w.kinName[t.kin]}
                  {t.void && <span className="muted"> · {tr({ en: 'void', th: 'ว่าง' })}</span>}
                  <div className="small muted">
                    {lang === 'th' ? `${w.general[t.general].means} · ${t.kin}: ${w.kin[t.kin]}` : `${w.general[t.general].means}; ${t.kin}: ${w.kin[t.kin]}.`}
                  </div>
                </li>
              ))}
            </ol>
            <ul className="small">
              {lean.points.filter((p) => p.stage === undefined).map((p, k) => (
                <li key={k}>
                  <b>{p.weight > 0 ? '+' : p.weight < 0 ? '−' : '·'}</b> {p.text}
                </li>
              ))}
            </ul>
            <p className="small muted">
              {tr({
                en: 'This is a first reading from the generals, the void and how the end meets the day stem. A 六壬 reader weighs far more (the 課體 patterns, the year and month spirits, the person’s birth year), so treat it as a start.',
                th: 'นี่เป็นการอ่านเบื้องต้นจากเทพประจำทอด ความว่าง และการที่ทอดท้ายพบกับก้านของวัน หมอ六壬ตัวจริงยังชั่งอีกหลายอย่าง (รูปแบบ 課體 เทพประจำปีและเดือน และปีเกิดของผู้ถาม) ให้ถือว่านี่เป็นจุดเริ่มต้น',
              })}
            </p>
          </section>
          <CopyText text={liurenText(c, cast.question || undefined)} label={tr({ en: 'Copy the board', th: 'คัดลอกกระดาน' })} />
        </>
      )}

      <details className="card small yao-how">
        <summary>{tr({ en: 'How the board is set', th: 'ตั้งกระดานอย่างไร' })}</summary>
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
