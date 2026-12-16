import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import { setNameEntry, useNameEntry } from './names'
import { cycleLabel, isVowelAt, label, nameParts, personalYear, pythValue, type Reduced, type YRule } from './numerology'
import { essenceRuns, numerologyChart, numerologyReading, numerologyText } from './reading'
import { THAI_TABLE, pairKey, phoneCheck, plateCheck } from './thaiNumbers'
import { pick, tr, useLang } from '../../i18n/lang'
import { NUMEROLOGY_WORDS, type NumerologyWords } from './words'
import './numerology.css'

const GRID = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
]

function Tile({ title, r, sub, w }: { title: string; r: Reduced; sub: string; w: NumerologyWords }) {
  return (
    <div className={`nu-tile${r.master ? ' master' : ''}`}>
      <span className="nu-tile-title">{title}</span>
      <span className="nu-tile-num">{label(r)}</span>
      <span className="nu-tile-name">{w.bare(r.value)}</span>
      <span className="small muted">{sub}</span>
      {r.master && <span className="nu-badge gold">{tr({ en: 'master', th: 'มาสเตอร์' })}</span>}
      {r.karmic && (
        <span className="nu-badge red">
          {tr({ en: 'karmic', th: 'หนี้กรรม' })} {r.karmic}
        </span>
      )}
    </div>
  )
}

export default function NumerologyView({ chart: base, name, personId }: { chart: ChartResult; name?: string; personId?: string }) {
  const id = personId ?? 'default'
  const entry = useNameEntry(id)
  const birthField = entry.birth ?? name ?? ''
  const save = (p: Partial<typeof entry>) => setNameEntry(id, { ...entry, birth: birthField, ...p })
  const [nowMs] = useState(() => Date.now())
  const names = useMemo(() => ({ ...entry, birth: birthField }), [entry, birthField])
  const [lang] = useLang()
  const w = pick(NUMEROLOGY_WORDS, lang)
  const c = useMemo(() => numerologyChart(base, names, new Date(nowMs)), [base, names, nowMs])
  const reading = useMemo(() => numerologyReading(c, lang), [c, lang])
  const f = c.full
  const usingStored = entry.birth === undefined && !!name

  return (
    <>
      <section className="card nu-names">
        <h2>{tr({ en: 'Numerology', th: 'เลขศาสตร์' })}</h2>
        <p className="small muted">
          {tr({
            en: 'Numerology needs the full name on your birth certificate: every given name and the family name, spelled as it was then. Names are kept in this browser for each person.',
            th: 'เลขศาสตร์ต้องใช้ชื่อเต็มตามสูติบัตร ทั้งชื่อตัวทุกชื่อและนามสกุล สะกดแบบตอนนั้น ชื่อจะเก็บไว้ในเบราว์เซอร์นี้แยกตามแต่ละคน',
          })}
        </p>
        <div className="nu-fields">
          <label>
            {tr({ en: 'Full name at birth', th: 'ชื่อเต็มตอนเกิด (ตัวอักษรอังกฤษ)' })}
            <input value={birthField} placeholder={tr({ en: 'e.g. Somchai David Jaidee', th: 'เช่น Somchai David Jaidee' })} onChange={(e) => save({ birth: e.target.value })} />
          </label>
          <label>
            {tr({ en: 'Name you use now', th: 'ชื่อที่ใช้อยู่ตอนนี้' })} <span className="muted">{tr({ en: '(optional)', th: '(ไม่ใส่ก็ได้)' })}</span>
            <input value={entry.current ?? ''} placeholder={tr({ en: 'nickname or married name', th: 'ชื่อเล่น หรือชื่อหลังแต่งงาน' })} onChange={(e) => save({ current: e.target.value })} />
          </label>
          <label>
            {tr({ en: 'Thai name ชื่อภาษาไทย', th: 'ชื่อภาษาไทย' })} <span className="muted">{tr({ en: '(optional)', th: '(ไม่ใส่ก็ได้)' })}</span>
            <input value={entry.thai ?? ''} placeholder="ชื่อ นามสกุล" lang="th" onChange={(e) => save({ thai: e.target.value })} />
          </label>
          <label>
            {tr({ en: 'Letter Y', th: 'ตัวอักษร Y' })}
            <select value={entry.y ?? 'auto'} onChange={(e) => save({ y: e.target.value as YRule })}>
              <option value="auto">{tr({ en: 'by the usual rule', th: 'ตามหลักทั่วไป' })}</option>
              <option value="vowel">{tr({ en: 'always a vowel', th: 'นับเป็นสระเสมอ' })}</option>
              <option value="consonant">{tr({ en: 'always a consonant', th: 'นับเป็นพยัญชนะเสมอ' })}</option>
            </select>
          </label>
        </div>
        {usingStored && <p className="small nu-note">{tr({ en: 'This is the name saved for this person. If it is a nickname, replace it with the full name at birth.', th: 'นี่คือชื่อที่บันทึกไว้ของคนนี้ ถ้าเป็นชื่อเล่น ให้เปลี่ยนเป็นชื่อเต็มตอนเกิด' })}</p>}
        {!f && birthField.trim() && (
          <p className="small nu-note">
            {nameParts(birthField).length
              ? tr({ en: 'The name numbers need at least one vowel and one consonant. Keep typing the full name at birth.', th: 'เลขจากชื่อต้องมีทั้งสระและพยัญชนะอย่างน้อยอย่างละตัว พิมพ์ชื่อเต็มตอนเกิดต่อได้เลย' })
              : tr({ en: 'The Pythagorean numbers need Latin letters. Enter the romanised spelling here and the Thai script in the Thai name box.', th: 'เลขแบบพีทาโกรัสต้องใช้ตัวอักษรอังกฤษ ใส่ตัวสะกดภาษาอังกฤษที่นี่ และใส่ชื่อภาษาไทยในช่องชื่อภาษาไทย' })}
          </p>
        )}
      </section>

      <section className="card nu-chart">
        <h3>{tr({ en: 'Core numbers', th: 'เลขหลัก' })}</h3>
        <div className="nu-tiles">
          <Tile w={w} title={w.pos.lifePath} r={c.date.lifePath} sub={tr({ en: 'birth date', th: 'วันเดือนปีเกิด' })} />
          {f && (
            <>
              <Tile w={w} title={w.pos.expression} r={f.expression} sub={tr({ en: 'all letters', th: 'ทุกตัวอักษร' })} />
              <Tile w={w} title={w.pos.soul} r={f.soul} sub={tr({ en: 'vowels', th: 'สระ' })} />
              <Tile w={w} title={w.pos.personality} r={f.personality} sub={tr({ en: 'consonants', th: 'พยัญชนะ' })} />
              <Tile w={w} title={tr({ en: 'Maturity', th: 'เลขวุฒิภาวะ' })} r={c.maturity!} sub={tr({ en: 'Life Path + Expression', th: 'เส้นทางชีวิต + แสดงออก' })} />
            </>
          )}
          <Tile w={w} title={w.pos.birthday} r={c.date.birthday} sub={tr({ en: `day ${c.birth.day}`, th: `วันที่ ${c.birth.day}` })} />
          <Tile w={w} title={tr({ en: 'Attitude', th: 'เลขทัศนคติ' })} r={c.date.attitude} sub={tr({ en: 'month + day', th: 'เดือน + วัน' })} />
          {f && <Tile w={w} title={tr({ en: 'Balance', th: 'เลขสมดุล' })} r={f.balance} sub={tr({ en: 'initials', th: 'อักษรตัวแรกของแต่ละชื่อ' })} />}
        </div>
        <p className="small muted">
          {tr({
            en: 'Master numbers 11, 22 and 33 are kept unreduced (gold). A red mark shows a karmic debt number (13, 14, 16, 19) met on the way down. Month, day and year are reduced separately before adding, and each name is reduced on its own, as Hans Decoz teaches.',
            th: 'เลขมาสเตอร์ 11, 22 และ 33 เก็บไว้โดยไม่ลดทอน (สีทอง) ป้ายสีแดงคือเลขหนี้กรรม (13, 14, 16, 19) ที่เจอระหว่างลดเลข เดือน วัน และปีลดแยกกันก่อนบวก และแต่ละชื่อลดแยกกัน ตามที่ฮันส์ เดโคซสอน',
          })}
        </p>

        {f && (
          <>
            <h3>{tr({ en: 'Your name in numbers', th: 'ชื่อของคุณเป็นตัวเลข' })}</h3>
            <div className="nu-letters">
              {f.parts.map((p, pi) => (
                <div key={pi} className="nu-word">
                  <div className="nu-word-row">
                    {[...p.part].map((ch, i) => (
                      <span key={i} className={`nu-letter${isVowelAt(p.part, i, c.y) ? ' vowel' : ''}`}>
                        <b>{ch}</b>
                        <span>{pythValue(ch)}</span>
                      </span>
                    ))}
                  </div>
                  <span className="small muted">
                    {tr({ en: 'all', th: 'ทั้งหมด' })} {p.all} → {label(p.allR)} · {tr({ en: 'vowels', th: 'สระ' })} {p.vowels} → {label(p.vowelsR)} · {tr({ en: 'consonants', th: 'พยัญชนะ' })} {p.consonants} → {label(p.consonantsR)}
                  </span>
                </div>
              ))}
            </div>
            <p className="small muted">
              {tr({
                en: 'Shaded letters are counted as vowels. Y follows the usual rule: a vowel when it carries the vowel sound (Lynn, Mary), a consonant after a vowel (Murray) or before one at the start (Yolanda).',
                th: 'ตัวที่แรเงานับเป็นสระ ตัว Y ใช้หลักทั่วไป นับเป็นสระเมื่อเป็นเสียงสระ (Lynn, Mary) นับเป็นพยัญชนะเมื่ออยู่หลังสระ (Murray) หรือขึ้นต้นหน้าสระ (Yolanda)',
              })}
            </p>

            <div className="nu-row">
              <div>
                <h3>{tr({ en: 'Inclusion grid', th: 'ตารางนับเลขในชื่อ' })}</h3>
                <div className="nu-grid">
                  {GRID.flat().map((n) => (
                    <div key={n} className={`nu-cell${f.counts[n] === 0 ? ' empty' : ''}${f.hiddenPassion.includes(n) ? ' passion' : ''}`}>
                      <span className="nu-cell-n">{n}</span>
                      <span className="nu-cell-c">{f.counts[n] || '–'}</span>
                    </div>
                  ))}
                </div>
                <p className="small muted">
                  {tr({
                    en: 'How many letters of each number your name holds. Empty squares are Karmic Lessons; the outlined square is your Hidden Passion.',
                    th: 'ชื่อของคุณมีตัวอักษรของแต่ละเลขกี่ตัว ช่องว่างคือบทเรียนกรรม ช่องที่มีกรอบคือเลขความหลงใหลซ่อนเร้น',
                  })}
                </p>
              </div>
              <div className="nu-facts small">
                <p>
                  {tr({ en: 'Karmic Lessons', th: 'บทเรียนกรรม' })}: <b>{f.karmicLessons.join(', ') || tr({ en: 'none', th: 'ไม่มี' })}</b>
                </p>
                <p>
                  {tr({ en: 'Hidden Passion', th: 'เลขความหลงใหลซ่อนเร้น' })}: <b>{f.hiddenPassion.join(', ')}</b>
                </p>
                <p>
                  {tr({ en: 'Subconscious Self', th: 'เลขจิตใต้สำนึก' })}: <b>{f.subconscious}</b>
                </p>
                <p>
                  {tr({ en: 'Cornerstone', th: 'อักษรเปิด' })} <b>{f.cornerstone.letter}</b> · {tr({ en: 'Capstone', th: 'อักษรปิด' })} <b>{f.capstone.letter}</b> · {tr({ en: 'First vowel', th: 'สระตัวแรก' })} <b>{f.firstVowel?.letter ?? '–'}</b>
                </p>
                {c.minor && (
                  <p>
                    {tr({ en: 'Name you use now', th: 'ชื่อที่ใช้อยู่' })}: {w.pos.expression} <b>{label(c.minor.expression)}</b>, {w.pos.soul} <b>{label(c.minor.soul)}</b>, {w.pos.personality} <b>{label(c.minor.personality)}</b>
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        <h3>{tr({ en: 'Life chapters: Pinnacles and Challenges', th: 'บทชีวิต: ช่วงรุ่งและบททดสอบ' })}</h3>
        <table className="nu-table">
          <thead>
            <tr>
              <th>{tr({ en: 'Ages', th: 'อายุ' })}</th>
              <th>{tr({ en: 'Pinnacle', th: 'ช่วงรุ่ง' })}</th>
              <th>{tr({ en: 'Challenge', th: 'บททดสอบ' })}</th>
            </tr>
          </thead>
          <tbody>
            {c.date.pinnacles.map((p, i) => (
              <tr key={i} className={i === c.pinnacle ? 'now' : ''}>
                <td>{p.to === null ? `${p.from}+` : `${p.from}–${p.to}`}</td>
                <td>
                  <b>{label(p.number)}</b> {w.theme[p.number.value]}
                </td>
                <td>{c.date.challenges[i].number.value}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3>{tr({ en: 'Personal Years', th: 'เลขปีส่วนตัว' })}</h3>
        <div className="nu-years">
          {Array.from({ length: 9 }, (_, k) => c.today.year - 1 + k).map((y) => {
            const py = personalYear(c.birth, y)
            return (
              <div key={y} className={`nu-year${y === c.today.year ? ' now' : ''}`}>
                <span className="small">{y}</span>
                <b>{cycleLabel(py)}</b>
              </div>
            )
          })}
        </div>
        <p className="small muted">
          {tr({
            en: `The Personal Year runs from 1 January (the most common method). This year is ${cycleLabel(c.years[0].py)}; this month is ${cycleLabel(c.pm)}.`,
            th: `เลขปีส่วนตัวเริ่มนับที่ 1 มกราคม (วิธีที่ใช้กันมากที่สุด) ปีนี้เป็น ${cycleLabel(c.years[0].py)} เดือนนี้เป็น ${cycleLabel(c.pm)}`,
          })}
        </p>

        {c.essence.length > 0 && (
          <>
            <h3>{tr({ en: 'Letter transits and Essence', th: 'อักษรจรและเลขแก่นปี' })}</h3>
            <table className="nu-table">
              <thead>
                <tr>
                  <th>{tr({ en: 'Age', th: 'อายุ' })}</th>
                  <th>{tr({ en: 'Physical', th: 'กาย' })}</th>
                  <th>{tr({ en: 'Mental', th: 'ความคิด' })}</th>
                  <th>{tr({ en: 'Spiritual', th: 'จิตวิญญาณ' })}</th>
                  <th>{tr({ en: 'Essence', th: 'แก่นปี' })}</th>
                </tr>
              </thead>
              <tbody>
                {essenceRuns(c.essence).map((r) => (
                  <tr key={r.from} className={r.from <= c.age && c.age <= r.to ? 'now' : ''}>
                    <td>{r.from === r.to ? r.from : `${r.from}–${r.to}`}</td>
                    <td>{r.e.physical.letter} ({r.e.physical.value})</td>
                    <td>{r.e.mental.letter} ({r.e.mental.value})</td>
                    <td>{r.e.spiritual.letter} ({r.e.spiritual.value})</td>
                    <td>
                      <b>{label(r.e.essence)}</b>
                      {r.e.essence.karmic && (
                        <span className="nu-badge red">
                          {tr({ en: 'karmic', th: 'หนี้กรรม' })} {r.e.essence.karmic}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>

      <section className="card nu-chart">
        <h3>{tr({ en: 'Chaldean (Cheiro)', th: 'แคลเดียน (ไคโร)' })}</h3>
        <p>
          {tr({ en: 'Birth number', th: 'เลขเกิด' })} <b>{c.chaldean.birth.birthNumber}</b> · {tr({ en: 'birth date', th: 'วันเดือนปีเกิด' })} <b>{c.chaldean.birth.destinyCompound}/{c.chaldean.birth.destiny}</b>
          {c.chaldean.name && (
            <>
              {' '}· {tr({ en: 'name', th: 'ชื่อ' })} {c.chaldean.name.name.toLowerCase().replace(/\b[a-z]/g, (x) => x.toUpperCase())} <b>{c.chaldean.name.compound}/{c.chaldean.name.single}</b>
              {c.chaldean.name.compound !== c.chaldean.name.total && <span className="muted">
                  {' '}
                  ({tr({ en: 'total', th: 'รวม' })} {c.chaldean.name.total})
                </span>}
            </>
          )}
        </p>
        <p className="small muted">
          {tr({ en: 'Chaldean values', th: 'ค่าแบบแคลเดียน' })}: 1 A I J Q Y · 2 B K R · 3 C G L S · 4 D M T · 5 E H N X · 6 U V W · 7 O Z · 8 F P.{' '}
          {tr({ en: 'It reads the name you use now; totals over 52 are reduced by adding their digits.', th: 'อ่านจากชื่อที่ใช้อยู่ ผลรวมที่เกิน 52 ลดลงโดยบวกเลขแต่ละหลัก' })}
        </p>
      </section>

      <ThaiCard c={c} w={w} />

      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={numerologyText(c, name)} />
    </>
  )
}

function ThaiCard({ c, w }: { c: ReturnType<typeof numerologyChart>; w: NumerologyWords }) {
  const THAI_TOTAL = w.thaiTotal
  const [kind, setKind] = useState<'phone' | 'plate'>('phone')
  const [value, setValue] = useState('')
  const phone = kind === 'phone' ? phoneCheck(value) : null
  const plate = kind === 'plate' ? plateCheck(value) : null
  const total = phone?.total ?? plate?.total
  const meaning = total !== undefined ? THAI_TOTAL[total] : undefined
  return (
    <section className="card nu-chart">
      <h3>{tr({ en: 'Thai เลขศาสตร์', th: 'เลขศาสตร์แบบไทย' })}</h3>
      <p className="small muted">
        {tr({
          en: 'Thai popular practice, separate from Western numerology: every Thai letter, vowel and tone mark has a value from 1 to 9.',
          th: 'ความเชื่อแบบไทย แยกจากเลขศาสตร์ตะวันตก พยัญชนะ สระ และวรรณยุกต์ไทยทุกตัวมีค่า 1 ถึง 9',
        })}
      </p>
      {c.thai ? (
        <>
          <div className="nu-letters">
            {c.thai.name.words.map((w, wi) => (
              <div key={wi} className="nu-word">
                <div className="nu-word-row">
                  {w.letters.map((l, i) => (
                    <span key={i} className="nu-letter thai">
                      <b>{l.ch}</b>
                      <span>{l.value}</span>
                    </span>
                  ))}
                </div>
                <span className="small">
                  {w.word} = <b>{w.total}</b> {THAI_TOTAL[w.total] && <span className={`nu-v ${THAI_TOTAL[w.total].v}`}>{THAI_TOTAL[w.total].title}</span>}
                </span>
              </div>
            ))}
          </div>
          {c.thai.name.words.length > 1 && (
            <p>
              {tr({ en: 'Whole name', th: 'ทั้งชื่อ' })}: <b>{c.thai.name.total}</b> {THAI_TOTAL[c.thai.name.total] && <span className={`nu-v ${THAI_TOTAL[c.thai.name.total].v}`}>{THAI_TOTAL[c.thai.name.total].title}</span>}
            </p>
          )}
          <p className="small">
            {tr({ en: `กาลกิณี letters for a ${w.day(c.thai.kalakini.dayTh)} birth`, th: `อักษรกาลกิณีของคนเกิด${w.day(c.thai.kalakini.dayTh)}` })}: {[...c.thai.kalakini.letters].join(' ')}.{' '}
            {c.thai.kalakini.found.length ? (
              <span className="bad-text">
                {tr({ en: 'Found in the name', th: 'พบในชื่อ' })}: {c.thai.kalakini.found.join(' ')}
              </span>
            ) : (
              <span className="good-text">{tr({ en: 'None in the name.', th: 'ไม่มีในชื่อ' })}</span>
            )}
          </p>
        </>
      ) : (
        <p className="small">{tr({ en: 'Enter a Thai name above to see its เลขศาสตร์ sum.', th: 'ใส่ชื่อภาษาไทยด้านบนเพื่อดูผลรวมเลขศาสตร์' })}</p>
      )}
      <details className="small">
        <summary>{tr({ en: 'The letter table', th: 'ตารางค่าตัวอักษร' })}</summary>
        <table className="nu-table thai-table">
          <tbody>
            {THAI_TABLE.map((r) => (
              <tr key={r.value}>
                <td>
                  <b>{r.value}</b>
                </td>
                <td lang="th">{r.chars.map((ch) => (/[ัิ-ฺ็-๎]/.test(ch) ? `◌${ch}` : ch)).join(' ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted">
          {tr({
            en: 'From sinsae.com, s-momclub.com and programcalculator.com, which agree on every sign they list. ไม้ตรี is missing from some tables; 7 is the value common tables give it.',
            th: 'จาก sinsae.com, s-momclub.com และ programcalculator.com ซึ่งให้ค่าตรงกันทุกตัวที่มี บางตารางไม่มีไม้ตรี ค่าที่ตารางทั่วไปให้คือ 7',
          })}
        </p>
      </details>

      <h3>{tr({ en: 'Check a number', th: 'ดูเลขเบอร์โทรหรือทะเบียนรถ' })}</h3>
      <div className="nu-fields">
        <label>
          {tr({ en: 'Kind', th: 'ประเภท' })}
          <select value={kind} onChange={(e) => setKind(e.target.value as 'phone' | 'plate')}>
            <option value="phone">{tr({ en: 'Phone number', th: 'เบอร์โทรศัพท์' })}</option>
            <option value="plate">{tr({ en: 'Car plate', th: 'ทะเบียนรถ' })}</option>
          </select>
        </label>
        <label>
          {kind === 'phone' ? tr({ en: 'Mobile number', th: 'เบอร์มือถือ' }) : tr({ en: 'Plate (letters and digits)', th: 'ทะเบียน (ตัวอักษรและตัวเลข)' })}
          <input value={value} placeholder={kind === 'phone' ? '081-234-5678' : 'กข 1234'} onChange={(e) => setValue(e.target.value)} />
        </label>
      </div>
      {total !== undefined && (
        <div className="nu-check">
          <p>
            {tr({ en: 'Sum', th: 'ผลรวม' })} <b>{total}</b>
            {plate && plate.letters.length > 0 && (
              <span className="muted">
                {' '}
                ({tr({ en: 'letters', th: 'ตัวอักษร' })} {plate.letters.map((l) => `${l.ch}${l.value}`).join(' + ')}, {tr({ en: 'digits', th: 'ตัวเลข' })} {[...plate.digits].join(' + ') || tr({ en: 'none', th: 'ไม่มี' })})
              </span>
            )}
            {meaning ? (
              <>
                : <span className={`nu-v ${meaning.v}`}>{meaning.title}</span> {meaning.text}.
              </>
            ) : (
              tr({ en: ': beyond the 1 to 100 table.', th: ': เกินตำรา 1 ถึง 100' })
            )}
          </p>
          {phone && (
            <ul className="nu-pairs">
              {phone.pairs.map((p, i) => {
                const m = w.thaiPair[pairKey(p)]
                return (
                  <li key={i}>
                    <b>{p}</b> <span className={`nu-v ${m.v}`}>{w.verdict[m.v]}</span> {m.text}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
      <p className="small muted">
        {kind === 'phone'
          ? tr({
              en: 'The common Thai method: add all the digits, and read the six pairs of neighbouring digits in the last seven (the first three belong to the network). Pairs count more than the sum.',
              th: 'วิธีที่นิยมกันในไทย รวมทุกหลัก แล้วอ่านเลขคู่ติดกันหกคู่ในเจ็ดหลักท้าย (สามหลักแรกเป็นของเครือข่าย) เลขคู่มีน้ำหนักมากกว่าผลรวม',
            })
          : tr({
              en: 'The common Thai method: add the letter values of the plate’s Thai letters and every digit. The province is not counted.',
              th: 'วิธีที่นิยมกันในไทย รวมค่าตัวอักษรไทยบนป้ายกับตัวเลขทุกตัว ไม่นับชื่อจังหวัด',
            })}{' '}
        {tr({ en: 'This is Thai popular practice, for fun and reflection.', th: 'เป็นความเชื่อแบบไทย ไว้ดูเล่นและคิดตาม' })}
      </p>
    </section>
  )
}
