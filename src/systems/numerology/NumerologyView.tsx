import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import { setNameEntry, useNameEntry } from './names'
import { cycleLabel, isVowelAt, label, personalYear, pythValue, single, type Reduced, type YRule } from './numerology'
import { dayEn, essenceRuns, numerologyChart, numerologyReading, numerologyText } from './reading'
import { THAI_TABLE, pairKey, phoneCheck, plateCheck } from './thaiNumbers'
import { THAI_PAIR, THAI_TOTAL, VERDICT_EN } from './thaiTexts'
import { NUMBER, THEME } from './texts'
import { tr } from '../../i18n/lang'
import './numerology.css'

const GRID = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
]

function Tile({ title, r, sub }: { title: string; r: Reduced; sub: string }) {
  return (
    <div className={`nu-tile${r.master ? ' master' : ''}`}>
      <span className="nu-tile-title">{title}</span>
      <span className="nu-tile-num">{label(r)}</span>
      <span className="nu-tile-name">{(NUMBER[r.value] ?? NUMBER[single(r.value)]).name.replace(' (master number)', '')}</span>
      <span className="small muted">{sub}</span>
      {r.master && <span className="nu-badge gold">master</span>}
      {r.karmic && <span className="nu-badge red">karmic {r.karmic}</span>}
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
  const c = useMemo(() => numerologyChart(base, names, new Date(nowMs)), [base, names, nowMs])
  const reading = useMemo(() => numerologyReading(c), [c])
  const f = c.full
  const usingStored = entry.birth === undefined && !!name

  return (
    <>
      <section className="card nu-names">
        <h2>Numerology</h2>
        <p className="small muted">
          Numerology needs the full name on your birth certificate: every given name and the family name, spelled as it was then. Names are kept in this browser for each person.
        </p>
        <div className="nu-fields">
          <label>
            Full name at birth
            <input value={birthField} placeholder="e.g. Somchai David Jaidee" onChange={(e) => save({ birth: e.target.value })} />
          </label>
          <label>
            Name you use now <span className="muted">(optional)</span>
            <input value={entry.current ?? ''} placeholder="nickname or married name" onChange={(e) => save({ current: e.target.value })} />
          </label>
          <label>
            Thai name ชื่อภาษาไทย <span className="muted">(optional)</span>
            <input value={entry.thai ?? ''} placeholder="ชื่อ นามสกุล" lang="th" onChange={(e) => save({ thai: e.target.value })} />
          </label>
          <label>
            Letter Y
            <select value={entry.y ?? 'auto'} onChange={(e) => save({ y: e.target.value as YRule })}>
              <option value="auto">by the usual rule</option>
              <option value="vowel">always a vowel</option>
              <option value="consonant">always a consonant</option>
            </select>
          </label>
        </div>
        {usingStored && <p className="small nu-note">This is the name saved for this person. If it is a nickname, replace it with the full name at birth.</p>}
        {!f && birthField.trim() && <p className="small nu-note">The Pythagorean numbers need Latin letters. Enter the romanised spelling here and the Thai script in the Thai name box.</p>}
      </section>

      <section className="card nu-chart">
        <h3>Core numbers</h3>
        <div className="nu-tiles">
          <Tile title="Life Path" r={c.date.lifePath} sub="birth date" />
          {f && (
            <>
              <Tile title="Expression" r={f.expression} sub="all letters" />
              <Tile title="Soul Urge" r={f.soul} sub="vowels" />
              <Tile title="Personality" r={f.personality} sub="consonants" />
              <Tile title="Maturity" r={c.maturity!} sub="Life Path + Expression" />
            </>
          )}
          <Tile title="Birthday" r={c.date.birthday} sub={`day ${c.birth.day}`} />
          <Tile title="Attitude" r={c.date.attitude} sub="month + day" />
          {f && <Tile title="Balance" r={f.balance} sub="initials" />}
        </div>
        <p className="small muted">
          Master numbers 11, 22 and 33 are kept unreduced (gold). A red mark shows a karmic debt number (13, 14, 16, 19) met on the way down. Month, day and year are reduced separately before adding, and each name is reduced on its own, as Hans Decoz teaches.
        </p>

        {f && (
          <>
            <h3>Your name in numbers</h3>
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
                    all {p.all} → {label(p.allR)} · vowels {p.vowels} → {label(p.vowelsR)} · consonants {p.consonants} → {label(p.consonantsR)}
                  </span>
                </div>
              ))}
            </div>
            <p className="small muted">Shaded letters are counted as vowels. Y follows the usual rule: a vowel when it carries the vowel sound (Lynn, Mary), a consonant after a vowel (Murray) or before one at the start (Yolanda).</p>

            <div className="nu-row">
              <div>
                <h3>Inclusion grid</h3>
                <div className="nu-grid">
                  {GRID.flat().map((n) => (
                    <div key={n} className={`nu-cell${f.counts[n] === 0 ? ' empty' : ''}${f.hiddenPassion.includes(n) ? ' passion' : ''}`}>
                      <span className="nu-cell-n">{n}</span>
                      <span className="nu-cell-c">{f.counts[n] || '–'}</span>
                    </div>
                  ))}
                </div>
                <p className="small muted">How many letters of each number your name holds. Empty squares are Karmic Lessons; the outlined square is your Hidden Passion.</p>
              </div>
              <div className="nu-facts small">
                <p>Karmic Lessons: <b>{f.karmicLessons.join(', ') || 'none'}</b></p>
                <p>Hidden Passion: <b>{f.hiddenPassion.join(', ')}</b></p>
                <p>Subconscious Self: <b>{f.subconscious}</b></p>
                <p>
                  Cornerstone <b>{f.cornerstone.letter}</b> · Capstone <b>{f.capstone.letter}</b> · First vowel <b>{f.firstVowel?.letter ?? '–'}</b>
                </p>
                {c.minor && (
                  <p>
                    Name you use now: Expression <b>{label(c.minor.expression)}</b>, Soul Urge <b>{label(c.minor.soul)}</b>, Personality <b>{label(c.minor.personality)}</b>
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        <h3>Life chapters: Pinnacles and Challenges</h3>
        <table className="nu-table">
          <thead>
            <tr>
              <th>Ages</th>
              <th>Pinnacle</th>
              <th>Challenge</th>
            </tr>
          </thead>
          <tbody>
            {c.date.pinnacles.map((p, i) => (
              <tr key={i} className={i === c.pinnacle ? 'now' : ''}>
                <td>{p.to === null ? `${p.from}+` : `${p.from}–${p.to}`}</td>
                <td>
                  <b>{label(p.number)}</b> {THEME[p.number.value]}
                </td>
                <td>{c.date.challenges[i].number.value}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3>Personal Years</h3>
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
        <p className="small muted">The Personal Year runs from 1 January (the most common method). This year is {cycleLabel(c.years[0].py)}; this month is {cycleLabel(c.pm)}.</p>

        {c.essence.length > 0 && (
          <>
            <h3>Letter transits and Essence</h3>
            <table className="nu-table">
              <thead>
                <tr>
                  <th>Age</th>
                  <th>Physical</th>
                  <th>Mental</th>
                  <th>Spiritual</th>
                  <th>Essence</th>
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
                      {r.e.essence.karmic && <span className="nu-badge red">karmic {r.e.essence.karmic}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>

      <section className="card nu-chart">
        <h3>Chaldean (Cheiro)</h3>
        <p>
          Birth number <b>{c.chaldean.birth.birthNumber}</b> · birth date <b>{c.chaldean.birth.destinyCompound}/{c.chaldean.birth.destiny}</b>
          {c.chaldean.name && (
            <>
              {' '}· name {c.chaldean.name.name.toLowerCase().replace(/\b[a-z]/g, (x) => x.toUpperCase())} <b>{c.chaldean.name.compound}/{c.chaldean.name.single}</b>
              {c.chaldean.name.compound !== c.chaldean.name.total && <span className="muted"> (total {c.chaldean.name.total})</span>}
            </>
          )}
        </p>
        <p className="small muted">Chaldean values: 1 A I J Q Y · 2 B K R · 3 C G L S · 4 D M T · 5 E H N X · 6 U V W · 7 O Z · 8 F P. It reads the name you use now; totals over 52 are reduced by adding their digits.</p>
      </section>

      <ThaiCard c={c} />

      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={numerologyText(c, name)} />
    </>
  )
}

function ThaiCard({ c }: { c: ReturnType<typeof numerologyChart> }) {
  const [kind, setKind] = useState<'phone' | 'plate'>('phone')
  const [value, setValue] = useState('')
  const phone = kind === 'phone' ? phoneCheck(value) : null
  const plate = kind === 'plate' ? plateCheck(value) : null
  const total = phone?.total ?? plate?.total
  const meaning = total !== undefined ? THAI_TOTAL[total] : undefined
  return (
    <section className="card nu-chart">
      <h3>Thai เลขศาสตร์</h3>
      <p className="small muted">Thai popular practice, separate from Western numerology: every Thai letter, vowel and tone mark has a value from 1 to 9.</p>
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
              Whole name: <b>{c.thai.name.total}</b> {THAI_TOTAL[c.thai.name.total] && <span className={`nu-v ${THAI_TOTAL[c.thai.name.total].v}`}>{THAI_TOTAL[c.thai.name.total].title}</span>}
            </p>
          )}
          <p className="small">
            กาลกิณี letters for a {dayEn(c.thai.kalakini.dayTh)} birth: {[...c.thai.kalakini.letters].join(' ')}. {c.thai.kalakini.found.length ? <span className="bad-text">Found in the name: {c.thai.kalakini.found.join(' ')}</span> : <span className="good-text">None in the name.</span>}
          </p>
        </>
      ) : (
        <p className="small">Enter a Thai name above to see its เลขศาสตร์ sum.</p>
      )}
      <details className="small">
        <summary>The letter table</summary>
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
        <p className="muted">From sinsae.com, s-momclub.com and programcalculator.com, which agree on every sign they list. ไม้ตรี is missing from some tables; 7 is the value common tables give it.</p>
      </details>

      <h3>Check a number</h3>
      <div className="nu-fields">
        <label>
          Kind
          <select value={kind} onChange={(e) => setKind(e.target.value as 'phone' | 'plate')}>
            <option value="phone">Phone number</option>
            <option value="plate">Car plate</option>
          </select>
        </label>
        <label>
          {kind === 'phone' ? 'Mobile number' : 'Plate (letters and digits)'}
          <input value={value} placeholder={kind === 'phone' ? '081-234-5678' : 'กข 1234'} onChange={(e) => setValue(e.target.value)} />
        </label>
      </div>
      {total !== undefined && (
        <div className="nu-check">
          <p>
            Sum <b>{total}</b>
            {plate && plate.letters.length > 0 && <span className="muted"> (letters {plate.letters.map((l) => `${l.ch}${l.value}`).join(' + ')}, digits {[...plate.digits].join(' + ') || 'none'})</span>}
            {meaning ? (
              <>
                : <span className={`nu-v ${meaning.v}`}>{meaning.title}</span> {meaning.text}.
              </>
            ) : (
              ': beyond the 1 to 100 table.'
            )}
          </p>
          {phone && (
            <ul className="nu-pairs">
              {phone.pairs.map((p, i) => {
                const m = THAI_PAIR[pairKey(p)]
                return (
                  <li key={i}>
                    <b>{p}</b> <span className={`nu-v ${m.v}`}>{VERDICT_EN[m.v]}</span> {m.text}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
      <p className="small muted">
        {kind === 'phone'
          ? 'The common Thai method: add all the digits, and read the six pairs of neighbouring digits in the last seven (the first three belong to the network). Pairs count more than the sum.'
          : 'The common Thai method: add the letter values of the plate’s Thai letters and every digit. The province is not counted.'}{' '}
        This is Thai popular practice, for fun and reflection.
      </p>
    </section>
  )
}
