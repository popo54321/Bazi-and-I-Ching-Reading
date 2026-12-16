import { useMemo, useState, type ReactNode } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../../systems/CopyText'
import { setNameEntry, useNameEntry } from './names'
import { cycleLabel, isVowelAt, label, nameParts, personalYear, pythValue, type Reduced, type YRule } from './numerology'
import { essenceRuns, numerologyChart, numerologyReading, numerologyText } from './reading'
import { THAI_TABLE, pairKey, phoneCheck, plateCheck } from './thaiNumbers'
import { pick, tr, useLang } from '../../i18n/lang'
import { NUMEROLOGY_WORDS, type NumerologyWords } from './words'
import { PLAIN_NU_VIEW, type PlainNumerologyView, type TileKey } from './plainView'
import './numerology.css'

const GRID = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
]

/** A number tile: the plain title first, the number and what it is about, then the numerologists' name in small grey type. */
function Tile({ k, r, sub, w, pv }: { k: TileKey; r: Reduced; sub: string; w: NumerologyWords; pv: PlainNumerologyView }) {
  return (
    <div className={`nu-tile${r.master ? ' master' : ''}`}>
      <span className="nu-tile-title">{pv.tile[k][0]}</span>
      <span className="nu-tile-num">{label(r)}</span>
      <span className="nu-tile-name">{w.bare(r.value)}</span>
      <span className="small">{w.theme[r.value]}</span>
      <span className="nu-term">
        {pv.tile[k][1]} · {sub}
      </span>
      {r.master && <span className="nu-badge gold">{pv.master}</span>}
      {r.karmic && <span className="nu-badge red">{pv.karmic(r.karmic)}</span>}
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
  const pv = PLAIN_NU_VIEW[lang]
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
            {pv.yLabel}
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
        <h3>{pv.coreTitle}</h3>
        <div className="nu-tiles">
          <Tile w={w} pv={pv} k="lifePath" r={c.date.lifePath} sub={pv.from.date} />
          {f && (
            <>
              <Tile w={w} pv={pv} k="expression" r={f.expression} sub={pv.from.letters} />
              <Tile w={w} pv={pv} k="soul" r={f.soul} sub={pv.from.vowels} />
              <Tile w={w} pv={pv} k="personality" r={f.personality} sub={pv.from.consonants} />
              <Tile w={w} pv={pv} k="maturity" r={c.maturity!} sub={pv.from.maturity} />
            </>
          )}
          <Tile w={w} pv={pv} k="birthday" r={c.date.birthday} sub={pv.from.day(c.birth.day)} />
          <Tile w={w} pv={pv} k="attitude" r={c.date.attitude} sub={pv.from.attitude} />
          {f && <Tile w={w} pv={pv} k="balance" r={f.balance} sub={pv.from.initials} />}
        </div>
        <p className="small muted">{pv.coreNote}</p>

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
                    {pv.allLetters} {p.all} → {label(p.allR)} · {tr({ en: 'vowels', th: 'สระ' })} {p.vowels} → {label(p.vowelsR)} · {tr({ en: 'consonants', th: 'พยัญชนะ' })} {p.consonants} → {label(p.consonantsR)}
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
                <h3>
                  {pv.gridTitle[0]} <span className="nu-term">{pv.gridTitle[1]}</span>
                </h3>
                <div className="nu-grid">
                  {GRID.flat().map((n) => (
                    <div key={n} className={`nu-cell${f.counts[n] === 0 ? ' empty' : ''}${f.hiddenPassion.includes(n) ? ' passion' : ''}`}>
                      <span className="nu-cell-n">{n}</span>
                      <span className="nu-cell-c">{f.counts[n] || '–'}</span>
                    </div>
                  ))}
                </div>
                <p className="small muted">{pv.gridNote}</p>
              </div>
              <div className="nu-facts small">
                <Fact label={pv.lessons}>
                  {f.karmicLessons.length ? w.list(f.karmicLessons.map((n) => `${n} (${w.lessonBrief(n)})`)) : tr({ en: 'none', th: 'ไม่มี' })}
                </Fact>
                <Fact label={pv.passion}>{w.list(f.hiddenPassion.map((n) => `${n} (${w.theme[n]})`))}</Fact>
                <Fact label={pv.subconscious}>{pv.subconsciousValue(f.subconscious)}</Fact>
                <Fact label={pv.start}>
                  {f.cornerstone.letter}
                </Fact>
                <Fact label={pv.finish}>
                  {f.capstone.letter}
                </Fact>
                <Fact label={pv.instinct}>
                  {f.firstVowel?.letter ?? '–'}
                </Fact>
                {c.minor && (
                  <p>
                    <b>{pv.nameNow}</b>: {pv.tile.expression[0]} <b>{label(c.minor.expression)}</b>, {pv.tile.soul[0]} <b>{label(c.minor.soul)}</b>, {pv.tile.personality[0]} <b>{label(c.minor.personality)}</b>
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        <h3>
          {pv.chaptersTitle[0]} <span className="nu-term">{pv.chaptersTitle[1]}</span>
        </h3>
        <table className="nu-table">
          <thead>
            <tr>
              <th>{pv.ages}</th>
              <th>
                {pv.brings[0]} <span className="nu-term">{pv.brings[1]}</span>
              </th>
              <th>
                {pv.workOn[0]} <span className="nu-term">{pv.workOn[1]}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {c.date.pinnacles.map((p, i) => (
              <tr key={i} className={i === c.pinnacle ? 'now' : ''}>
                <td>{p.to === null ? `${p.from}+` : `${p.from}–${p.to}`}</td>
                <td>
                  <b>{label(p.number)}</b> {w.theme[p.number.value]}
                </td>
                <td>
                  <b>{c.date.challenges[i].number.value}</b> {w.challengeBrief(c.date.challenges[i].number.value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3>
          {pv.yearsTitle[0]} <span className="nu-term">{pv.yearsTitle[1]}</span>
        </h3>
        <div className="nu-years">
          {Array.from({ length: 9 }, (_, k) => c.today.year - 1 + k).map((y) => {
            const py = personalYear(c.birth, y)
            return (
              <div key={y} className={`nu-year${y === c.today.year ? ' now' : ''}`} title={w.personalYear[py.value]?.theme}>
                <span className="small">{y}</span>
                <b>{cycleLabel(py)}</b>
                <span className="nu-year-theme">{w.personalYear[py.value]?.theme}</span>
              </div>
            )
          })}
        </div>
        <p className="small muted">{pv.yearsNote(cycleLabel(c.years[0].py), cycleLabel(c.pm))}</p>

        {c.essence.length > 0 && (
          <>
            <h3>
              {pv.essenceTitle[0]} <span className="nu-term">{pv.essenceTitle[1]}</span>
            </h3>
            <p className="small muted">{pv.essenceNote}</p>
            <div className="nu-scroll">
              <table className="nu-table">
                <thead>
                  <tr>
                    <th>{tr({ en: 'Age', th: 'อายุ' })}</th>
                    <th>{pv.body}</th>
                    <th>{pv.mind}</th>
                    <th>{pv.spirit}</th>
                    <th>
                      {pv.yearTheme[0]} <span className="nu-term">{pv.yearTheme[1]}</span>
                    </th>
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
                        <b>{label(r.e.essence)}</b> {w.theme[r.e.essence.value]}
                        {r.e.essence.karmic && <span className="nu-badge red">{pv.karmic(r.e.essence.karmic)}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="card nu-chart">
        <h3>
          {pv.chaldeanTitle[0]} <span className="nu-term">{pv.chaldeanTitle[1]}</span>
        </h3>
        <p>
          {pv.fromDay} <b>{c.chaldean.birth.birthNumber}</b> ({w.theme[c.chaldean.birth.birthNumber]}) · {pv.fromDate} <b>{c.chaldean.birth.destinyCompound}/{c.chaldean.birth.destiny}</b> ({w.theme[c.chaldean.birth.destiny]})
          {c.chaldean.name && (
            <>
              {' '}· {pv.fromName} {c.chaldean.name.name.toLowerCase().replace(/\b[a-z]/g, (x) => x.toUpperCase())} <b>{c.chaldean.name.compound}/{c.chaldean.name.single}</b> ({w.theme[c.chaldean.name.single]})
              {c.chaldean.name.compound !== c.chaldean.name.total && <span className="muted">
                  {' '}
                  ({tr({ en: 'total', th: 'รวม' })} {c.chaldean.name.total})
                </span>}
            </>
          )}
        </p>
        <p className="small muted">
          {tr({ en: 'Chaldean values', th: 'ค่าแบบแคลเดียน' })}: 1 A I J Q Y · 2 B K R · 3 C G L S · 4 D M T · 5 E H N X · 6 U V W · 7 O Z · 8 F P. {pv.chaldeanNote}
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
  const [lang] = useLang()
  const [kind, setKind] = useState<'phone' | 'plate'>('phone')
  const [value, setValue] = useState('')
  const phone = kind === 'phone' ? phoneCheck(value) : null
  const plate = kind === 'plate' ? plateCheck(value) : null
  const total = phone?.total ?? plate?.total
  const meaning = total !== undefined ? THAI_TOTAL[total] : undefined
  return (
    <section className="card nu-chart">
      <h3>{tr({ en: 'Thai name numbers', th: 'เลขศาสตร์แบบไทย' })} {lang === 'en' && <span className="nu-term" lang="th">เลขศาสตร์</span>}</h3>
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
            {tr({ en: `Letters a ${w.day(c.thai.kalakini.dayTh)} child should not have in their name (กาลกิณี)`, th: `ตัวอักษรที่คนเกิด${w.day(c.thai.kalakini.dayTh)}ไม่ควรมีในชื่อ (อักษรกาลกิณี)` })}: {[...c.thai.kalakini.letters].join(' ')}.{' '}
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
        <p className="small">{tr({ en: 'Enter a Thai name above to see what its letters add up to.', th: 'ใส่ชื่อภาษาไทยด้านบนเพื่อดูว่าตัวอักษรในชื่อรวมได้เท่าไร' })}</p>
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
            {tr({ en: 'Total', th: 'ผลรวม' })} <b>{total}</b>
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

/** One line of the name facts: the plain label, the value, then the numerologists' name in small grey type. */
function Fact({ label, children }: { label: [string, string]; children: ReactNode }) {
  return (
    <p>
      <b>{label[0]}</b>: {children}
      <span className="nu-term">{label[1]}</span>
    </p>
  )
}
