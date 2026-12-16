import { useMemo, useState } from 'react'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../../systems/CopyText'
import HexagramFigure from './HexagramFigure'
import { readPlumBlossom, type CastInput, type CastMethod, type Moment, type PlumReading } from './cast'
import { Head, Note } from '../../systems/PlainTerm'
import { DIRECTIONS, SIGN_GROUPS, splitWords } from './signs'
import { plumReading, plumText } from './reading'
import { TOPICS, type Topic } from './texts'
import { pick, tr, useLang } from '../../i18n/lang'
import { PLUM_WORDS } from './words'
import './plum.css'
import '../../people/people.css'
import { pad2 } from '../../core/time'
import { KEYS, readJson, remove, writeJson } from '../../core/store'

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
          <HexagramFigure hex={result.main} title={<Head l={[tr({ en: 'Situation', th: 'สถานการณ์' }), '本卦']} />} moving={result.movingLine} bodyPosition={result.bodyPosition} />
          <span className="hex-arrow">→</span>
          <HexagramFigure hex={result.mutual} title={<Head l={[tr({ en: 'Unfolding', th: 'ระหว่างทาง' }), '互卦']} />} />
          <span className="hex-arrow">→</span>
          <HexagramFigure hex={result.changed} title={<Head l={[tr({ en: 'Outcome', th: 'ผลลัพธ์' }), '變卦']} />} />
        </div>
        <p className="small muted" style={{ textAlign: 'center' }}>
          {tr({ en: 'The coloured lines are you. The mark beside a line shows the line that is changing.', th: 'เส้นสีคือตัวคุณ เครื่องหมายข้างเส้นบอกว่าเส้นไหนกำลังเปลี่ยน' })}
        </p>
      </section>
      <ReadingView reading={reading} title={tr({ en: 'Reading', th: 'คำทำนาย' })} />
      <CopyText text={plumText(result, topic, question || undefined)} label={tr({ en: 'Copy reading data', th: 'คัดลอกข้อมูลคำทำนาย' })} />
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
    if (!m) return setError(tr({ en: 'Pick a date and time.', th: 'เลือกวันและเวลา' }))
    let input: CastInput
    const n = (x: string) => Math.trunc(Number(x))
    if (method === 'time') input = { method: 'time', ...m }
    else if (method === 'numbers') {
      if (!(n(nums.a) > 0 && n(nums.b) > 0)) return setError(tr({ en: 'Enter two whole numbers above 0.', th: 'ใส่จำนวนเต็มที่มากกว่า 0 สองตัว' }))
      input = { method: 'numbers', a: n(nums.a), b: n(nums.b), addHour: m }
    } else if (method === 'three-numbers') {
      if (!(n(nums.a) > 0 && n(nums.b) > 0 && n(nums.c) > 0)) return setError(tr({ en: 'Enter three whole numbers above 0.', th: 'ใส่จำนวนเต็มที่มากกว่า 0 สามตัว' }))
      input = { method: 'three-numbers', a: n(nums.a), b: n(nums.b), c: n(nums.c) }
    } else if (method === 'count') {
      if (!(n(count) > 0)) return setError(tr({ en: 'Enter how many you counted, a whole number above 0.', th: 'ใส่จำนวนที่นับได้ เป็นจำนวนเต็มที่มากกว่า 0' }))
      input = { method: 'count', n: n(count), addHour: m }
    } else if (method === 'sign') {
      input = { method: 'sign', sign, direction, addHour: m }
    } else {
      if (!splitWords(word)) return setError(tr({ en: 'Enter a word or name with at least two letters.', th: 'ใส่คำหรือชื่อที่มีอย่างน้อยสองตัวอักษร' }))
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
          {tr({ en: 'Plum Blossom: one question for the I Ching', th: 'ดอกเหมย: ถามอี้จิงหนึ่งข้อ' })}
          <Note>梅花易數</Note>
        </h2>
        <p>
          {tr({
            en: 'Hold one clear question in mind, then cast. Instead of coins, this uses the moment you ask, or numbers that come to you, to pick one of the 64 pictures of the I Ching (易經), the old Chinese book of changes, and reads it through the five elements. The Song dynasty sage Shao Yong (邵雍) set it down.',
            th: 'ตั้งคำถามให้ชัดไว้ในใจหนึ่งข้อ แล้วกดเสี่ยงทาย วิชานี้ไม่ใช้เหรียญ แต่ใช้เวลาที่คุณถาม หรือตัวเลขที่ผุดขึ้นมา เลือกหนึ่งใน 64 ภาพของคัมภีร์อี้จิง (易經) ตำราจีนโบราณว่าด้วยความเปลี่ยนแปลง แล้วอ่านผ่านธาตุทั้งห้า เซ่าหยง (邵雍) ปราชญ์สมัยราชวงศ์ซ่งเป็นผู้วางวิชานี้ไว้',
          })}
        </p>
        <p className="small muted">
          {tr({
            en: 'Good at: quick, specific answers about one matter, with a likely outcome and timing. Limits: it answers the question asked, not your whole life; ask once and do not keep recasting the same question, as the classic itself warns.',
            th: 'เก่งเรื่อง: ตอบเรื่องใดเรื่องหนึ่งได้เร็วและตรงจุด บอกผลที่น่าจะเกิดและช่วงเวลา ข้อจำกัด: ตอบเฉพาะคำถามที่ถาม ไม่ใช่ทั้งชีวิต ถามครั้งเดียวพอ อย่าเสี่ยงซ้ำในคำถามเดิม ตำราเองก็เตือนไว้อย่างนั้น',
          })}
        </p>
        <div className="plum-form">
          <label>
            {tr({ en: 'Your question (optional, kept only in this browser)', th: 'คำถามของคุณ (ไม่ใส่ก็ได้ เก็บไว้ในเบราว์เซอร์นี้เท่านั้น)' })}
            <input type="text" className="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={tr({ en: 'Will the new job offer work out?', th: 'งานใหม่ที่เขาเสนอมาจะไปได้ดีไหม' })} />
          </label>
          <div className="row">
            <label>
              {tr({ en: 'Kind of question', th: 'หมวดคำถาม' })}
              <select value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>
                {TOPICS.map((t) => (
                  <option key={t} value={t}>{w.topic[t]}</option>
                ))}
              </select>
            </label>
            <label>
              {tr({ en: 'Time you ask', th: 'เวลาที่ถาม' })}
              <span>
                <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />{' '}
                <button className="link" onClick={() => setWhen(toLocal(nowMoment()))}>{tr({ en: 'now', th: 'ตอนนี้' })}</button>
              </span>
            </label>
          </div>
          <div className="methods">
            <span className="small muted">{tr({ en: 'Cast by:', th: 'เสี่ยงจาก:' })}</span>
            {(
              [
                ['time', tr({ en: 'the time you ask', th: 'เวลาที่ถาม' })],
                ['sign', tr({ en: 'a sign you notice', th: 'สิ่งที่สังเกตเห็น' })],
                ['count', tr({ en: 'a count of things or sounds', th: 'นับสิ่งของหรือเสียง' })],
                ['word', tr({ en: 'a word or name', th: 'คำหรือชื่อ' })],
                ['numbers', tr({ en: 'two numbers', th: 'ตัวเลขสองตัว' })],
                ['three-numbers', tr({ en: 'three numbers', th: 'ตัวเลขสามตัว' })],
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
                {tr({ en: 'How many', th: 'นับได้เท่าไร' })}
                <input type="text" inputMode="numeric" size={6} value={count} onChange={(e) => setCount(e.target.value.replace(/\D/g, ''))} />
              </label>
            </div>
          )}
          {method === 'sign' && (
            <div className="row">
              <label>
                {tr({ en: 'What you noticed', th: 'สิ่งที่เห็น' })}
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
                {tr({ en: 'Where it was, or where it came from', th: 'เห็นที่ทิศไหน หรือมาจากทิศไหน' })}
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
                {tr({ en: 'Word, name or phrase', th: 'คำ ชื่อ หรือวลี' })}
                <input type="text" className="question" value={word} onChange={(e) => setWord(e.target.value)} placeholder={tr({ en: 'The first words you hear or read', th: 'คำแรกที่ได้ยินหรือได้อ่าน' })} />
              </label>
            </div>
          )}
          {(method === 'numbers' || method === 'three-numbers') && (
            <div className="row">
              <label>
                {tr({ en: 'First number', th: 'ตัวเลขตัวที่หนึ่ง' })}
                <input type="text" inputMode="numeric" size={6} value={nums.a} onChange={(e) => setNums({ ...nums, a: e.target.value.replace(/\D/g, '') })} />
              </label>
              <label>
                {tr({ en: 'Second number', th: 'ตัวเลขตัวที่สอง' })}
                <input type="text" inputMode="numeric" size={6} value={nums.b} onChange={(e) => setNums({ ...nums, b: e.target.value.replace(/\D/g, '') })} />
              </label>
              {method === 'three-numbers' && (
                <label>
                  {tr({ en: 'Third number', th: 'ตัวเลขตัวที่สาม' })}
                  <input type="text" inputMode="numeric" size={6} value={nums.c} onChange={(e) => setNums({ ...nums, c: e.target.value.replace(/\D/g, '') })} />
                </label>
              )}
            </div>
          )}
          <p className="small muted">
            {method === 'time' && tr({ en: 'The traditional way: the year animal, lunar month, lunar day and two-hour period of the moment you ask make your answer.', th: 'วิธีดั้งเดิม: นักษัตรของปี เดือนจันทรคติ วันจันทรคติ และยาม (ช่วงสองชั่วโมง) ของเวลาที่คุณถาม รวมกันเป็นคำตอบ' })}
            {method === 'numbers' && tr({ en: 'Think of two numbers, or use ones you notice, such as a house number or a count of things you see. The first number picks the top picture, the second the bottom one, and the hour is added to find the changing line.', th: 'นึกตัวเลขสองตัว หรือใช้ตัวเลขที่เห็นรอบตัว เช่น บ้านเลขที่ หรือจำนวนของที่เห็น ตัวแรกเลือกภาพบน ตัวที่สองเลือกภาพล่าง แล้วบวกยามเข้าไปเพื่อหาเส้นที่กำลังเปลี่ยน' })}
            {method === 'three-numbers' && tr({ en: 'Three numbers: the top picture, the bottom picture and the changing line, with nothing added.', th: 'ตัวเลขสามตัว: ภาพบน ภาพล่าง และเส้นที่กำลังเปลี่ยน ไม่บวกอะไรเพิ่ม' })}
            {method === 'count' &&
              tr({
                en: 'Count something that catches your attention as you think of the question, such as birds on a wire, knocks at the door or a bell’s strokes. The count picks the top picture, and the count plus the hour picks the bottom picture and the changing line. This is the classic counting method (物數占, 聲音占).',
                th: 'ระหว่างนึกถึงคำถาม ให้นับสิ่งที่สะดุดตาหรือสะดุดหู เช่น นกที่เกาะสายไฟ เสียงเคาะประตู หรือเสียงระฆัง จำนวนที่นับได้เลือกภาพบน จำนวนนั้นบวกยามเลือกภาพล่างและเส้นที่กำลังเปลี่ยน เป็นวิธีนับแบบในตำรา (物數占, 聲音占)',
              })}
            {method === 'sign' &&
              tr({
                en: 'Pick what caught your eye and where it was. Shao Yong cast from what happened in front of him, such as two sparrows fighting on a plum branch. What you saw picks the top picture, the direction picks the bottom one, and the hour helps find the changing line (外應, by the images of the 說卦傳 and the Later Heaven 後天 compass).',
                th: 'เลือกสิ่งที่สะดุดตาและทิศที่เห็น เซ่าหยงตั้งคำถามจากสิ่งที่เกิดตรงหน้า เช่น นกกระจอกสองตัวตีกันบนกิ่งเหมย สิ่งที่เห็นเลือกภาพบน ทิศเลือกภาพล่าง และยามช่วยหาเส้นที่กำลังเปลี่ยน (外應 ตามภาพใน 說卦傳 และผังฟ้าหลัง 後天)',
              })}
            {method === 'word' &&
              tr({
                en: 'Type a word, a name or the first words you hear. The classic splits a phrase in two, the smaller part on top, and counts the strokes of the Chinese characters (字占). For other scripts the app counts letters instead: the words are split in two, fewer words on top, or a single word down the middle. For Chinese, count the strokes yourself and use “two numbers”.',
                th: 'พิมพ์คำ ชื่อ หรือคำแรกที่ได้ยิน ตำราแบ่งวลีเป็นสองส่วน ส่วนที่น้อยกว่าอยู่บน แล้วนับขีดของตัวอักษรจีน (字占) สำหรับภาษาอื่น แอปนับตัวอักษรแทน ถ้ามีหลายคำจะแบ่งคำเป็นสองกลุ่ม กลุ่มที่น้อยกว่าอยู่บน ถ้ามีคำเดียวจะผ่ากลางคำ ถ้าเป็นภาษาจีน นับขีดเองแล้วใช้ “ตัวเลขสองตัว” ได้',
              })}
          </p>
          {error && <p className="error">{error}</p>}
          <div>
            <button className="btn" onClick={doCast}>
              {tr({ en: 'Get my answer', th: 'ดูคำตอบ' })}
              <Note>起卦</Note>
            </button>
          </div>
        </div>
      </section>

      {result && cast && <PlumResult result={result} topic={cast.topic} question={cast.question} />}

      {history.length > 0 && (
        <section className="card plum-history">
          <h3>{tr({ en: 'Past casts in this browser', th: 'ที่เคยเสี่ยงไว้ในเบราว์เซอร์นี้' })}</h3>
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
            {tr({ en: 'Clear history', th: 'ล้างประวัติ' })}
          </button>
        </section>
      )}
    </div>
  )
}
