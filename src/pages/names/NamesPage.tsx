// Lucky names and numbers (ชื่อมงคล เบอร์มงคล ทะเบียนรถ, ROADMAP J6): a Thai name checked
// against the ทักษา of the birth day, and a phone number or a car plate scored the common
// Thai ways. Everything is worked out in the browser (check.ts).
import { useState, type ReactNode } from 'react'
import { useLang } from '../../i18n/lang.ts'
import { useWords } from '../../core/text/t.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { usePerson } from '../../people/usePerson.ts'
import { useNameEntry } from '../../arts/personData.ts'
import { NAME_SOURCES, PHONE_SOURCES, PLATE_SOURCES } from '../../sections/names/sources.ts'
import { Part, ShelfIntro, Sources } from '../shelf/Shelf.tsx'
import { BIRTH_DAYS, goodDigits, lettersByPlace, placeFeel, readName, readPhone, readPlate, type DayPlanet, type DigitCheck, type Place, type Verdict, pairKey } from '../../sections/names/check.ts'
import { NAMES_WORDS } from './words.ts'
import type { NamesWords } from './words.types.ts'
import './names.css'

type PartId = 'name' | 'phone' | 'plate'

/** A vowel or sign written above or below a letter, drawn on a dotted circle so it does not float alone. */
const glyph = (ch: string) => (/[ัิ-ฺ็-๎]/.test(ch) ? `◌${ch}` : ch)
const PARTS: readonly PartId[] = ['name', 'phone', 'plate']

/** A small grade tag: good, mixed or weak. */
const Grade = ({ v, w }: { v: Verdict; w: NamesWords }) => <span className={`names-v ${v}`}>{w.verdict[v]}</span>

/** The Thai term after the everyday name, in English only (in Thai it is the name itself). */
function Term({ th }: { th: string }) {
  const [lang] = useLang()
  return lang === 'en' ? (
    <span className="names-term small" lang="th">
      {th}
    </span>
  ) : null
}

/** The 1–100 meaning of a total, with its grade. */
function TotalMeaning({ n, w }: { n: number; w: NamesWords }) {
  const m = w.total[n]
  if (!m) return <p className="small muted">{w.beyondList}</p>
  return (
    <p>
      <Grade v={m.v} w={w} /> <b>{m.title}</b>: {m.text}
    </p>
  )
}

function NameCheck({ birth, day, initial }: { birth: DayPlanet; day: string; initial: string }) {
  const w = useWords(NAMES_WORDS)
  const [name, setName] = useState(initial)
  const r = readName(name, birth)
  const rows = lettersByPlace(birth)
  const placeName = (p: Place) => w.place[p].name
  return (
    <>
      <label className="names-field">
        <span className="small muted">{w.thaiName}</span>
        <input lang="th" value={name} placeholder={w.namePlaceholder} onChange={(e) => setName(e.target.value)} />
      </label>
      {!r ? (
        <p className="muted">{w.typeAName}</p>
      ) : (
        <>
          <section className={`names-result card ${r.bad.length ? 'bad' : 'good'}`} aria-live="polite">
            <p className="names-headline">{r.bad.length ? w.hasBad(r.bad.map(glyph).join(' '), day) : w.noBad(day)}</p>
            {r.first && (
              <p>
                {placeFeel(r.first.place) === 'best'
                  ? w.firstGood(r.first.ch, placeName(r.first.place))
                  : placeFeel(r.first.place) === 'bad'
                    ? w.firstBad(r.first.ch)
                    : w.firstFine(r.first.ch, placeName(r.first.place))}
              </p>
            )}
          </section>
          <Part title={w.eachLetter}>
            <ul className="names-letters">
              {r.letters.map((l, i) => (
                <li key={i} className={`names-letter ${placeFeel(l.place)}`}>
                  <b lang="th">{glyph(l.ch)}</b>
                  <span className="small">{placeName(l.place)}</span>
                  <Term th={l.place} />
                </li>
              ))}
            </ul>
          </Part>
          {r.number && r.number.total > 0 && (
            <Part title={w.nameNumber}>
              <p>{w.nameNumberIs(r.number.total)}</p>
              <TotalMeaning n={r.number.total} w={w} />
              {r.number.skipped.length > 0 && <p className="small muted">{w.skipped(r.number.skipped.join(' '))}</p>}
              <p className="small muted">
                <Term th="เลขศาสตร์" />
              </p>
            </Part>
          )}
        </>
      )}
      <Part title={w.yourLetters(day)}>
        <p className="small muted">{w.yourLettersNote}</p>
        <table className="names-table">
          <tbody>
            {rows.map((row) => (
              <tr key={row.place} className={placeFeel(row.place)}>
                <th scope="row">
                  {placeFeel(row.place) === 'best' && '★ '}
                  {w.place[row.place].name}
                  <Term th={row.place} />
                  <span className="small muted names-means">{w.place[row.place].means}</span>
                </th>
                <td lang="th">{row.planet === 1 ? w.vowels : row.letters.map(glyph).join(' ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small muted">{w.oNote}</p>
      </Part>
      <details className="names-how card">
        <summary>{w.howName}</summary>
        {w.howNameText.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </details>
      <Sources sources={NAME_SOURCES} />
    </>
  )
}

/** The bad-luck digit part, shared by the phone number and the plate. */
function DigitPart({ k, birth, day, title, extra }: { k: DigitCheck | null; birth: DayPlanet | null; day: string; title?: string; extra?: ReactNode }) {
  const w = useWords(NAMES_WORDS)
  if (!k || !birth) return <p className="small muted">{w.pickDay}</p>
  const bad = k.found || k.root
  return (
    <Part title={title ?? w.digitTitle}>
      {k.found && <p>{w.digitFound(k.digit, day)}</p>}
      {k.root && <p>{w.digitRoot(k.digit, day)}</p>}
      {!bad && <p>{w.digitClear(k.digit, day)}</p>}
      {extra}
      <p>{w.goodDigits(goodDigits(birth).join(', '), day)}</p>
      <p className="small muted">{w.digitMethod}</p>
    </Part>
  )
}

function Headline({ v, w }: { v: Verdict; w: NamesWords }) {
  return (
    <section className={`names-result card ${v}`} aria-live="polite">
      <p className="names-headline">
        <Grade v={v} w={w} /> {w.overall[v]}
      </p>
    </section>
  )
}

function PhoneCheck({ birth, day }: { birth: DayPlanet | null; day: string }) {
  const w = useWords(NAMES_WORDS)
  const [value, setValue] = useState('')
  const r = readPhone(value, birth)
  return (
    <>
      <label className="names-field">
        <span className="small muted">{w.phoneLabel}</span>
        <input inputMode="tel" value={value} placeholder={w.phonePlaceholder} onChange={(e) => setValue(e.target.value)} />
      </label>
      {!r ? (
        <p className="muted">{w.typeANumber}</p>
      ) : (
        <>
          <Headline v={r.grade} w={w} />
          {r.digits.length !== 10 && <p className="small muted">{w.notTen}</p>}
          <Part title={w.sumTitle}>
            <p>{w.sumIs(r.total)}</p>
            <TotalMeaning n={r.total} w={w} />
            <p className="small muted">{w.sumMethod}</p>
          </Part>
          <Part title={w.pairsTitle}>
            <p>{w.pairsCount(r.counts.good, r.counts.mixed, r.counts.bad)}</p>
            <ul className="names-pairs">
              {r.pairs.map((p, i) => (
                <li key={i}>
                  <b>{p.pair}</b> <Grade v={p.v} w={w} /> {w.pair[pairKey(p.pair)].text}
                </li>
              ))}
            </ul>
            <p className="small muted">{w.pairsMethod}</p>
          </Part>
          <DigitPart k={r.kalakini} birth={birth} day={day} />
        </>
      )}
      <Sources sources={PHONE_SOURCES} />
    </>
  )
}

function PlateCheck({ birth, day }: { birth: DayPlanet | null; day: string }) {
  const w = useWords(NAMES_WORDS)
  const [value, setValue] = useState('')
  const r = readPlate(value, birth)
  const sum = r ? [...r.letters.map((l) => `${l.ch} ${l.value}`), ...[...r.digits]].join(' + ') : ''
  return (
    <>
      <label className="names-field">
        <span className="small muted">{w.plateLabel}</span>
        <input lang="th" value={value} placeholder={w.platePlaceholder} onChange={(e) => setValue(e.target.value)} />
      </label>
      {!r ? (
        <p className="muted">{w.typeAPlate}</p>
      ) : (
        <>
          <Headline v={r.grade} w={w} />
          {r.digits && (
            <Part title={w.plateDigits}>
              <p>{w.plateDigitsIs(r.digitTotal)}</p>
              <TotalMeaning n={r.digitTotal} w={w} />
            </Part>
          )}
          {r.letters.length > 0 && (
            <Part title={w.plateAll}>
              <p>{w.plateAllIs(sum, r.total)}</p>
              <TotalMeaning n={r.total} w={w} />
            </Part>
          )}
          <p className="small muted">{w.plateMethod}</p>
          <DigitPart
            k={r.kalakini}
            birth={birth}
            day={day}
            title={r.letters.length ? w.digitLettersTitle : undefined}
            extra={r.letters.length > 0 && <p>{r.badLetters.length ? w.plateLettersBad(r.badLetters.join(' '), day) : w.plateLettersClear(day)}</p>}
          />
        </>
      )}
      <Sources sources={PLATE_SOURCES} />
    </>
  )
}

export default function NamesPage() {
  usePageArt(null)
  const w = useWords(NAMES_WORDS)
  const who = usePerson()
  const names = useNameEntry(who?.person.id)
  const personDay = (who?.views.thaiPlanet ?? null) as DayPlanet | null
  const [part, setPart] = useState<PartId>('name')
  // 'person' follows whoever is chosen in the header; a number is a birth day picked by hand.
  const [pick, setPick] = useState<'person' | DayPlanet | null>(null)
  const choice = pick ?? (personDay ? 'person' : null)
  const birth: DayPlanet | null = choice === 'person' ? personDay : choice
  const day = birth ? w.day[birth] : ''
  const initialName = [names.thai, who?.person.form.name].find((s) => s && /[ก-๙]/.test(s))?.trim() ?? ''
  return (
    <div className="shelf-page names-page">
      <ShelfIntro pose="greet" cowAlt={w.cowAlt} title={w.title} notice={w.notice}>
        <p>{w.intro}</p>
      </ShelfIntro>
      <div className="shelf-switch" role="group" aria-label={w.title}>
        {PARTS.map((p) => (
          <button key={p} className={`btn${part === p ? '' : ' secondary'}`} aria-pressed={part === p} onClick={() => setPart(p)}>
            {w.parts[p]}
          </button>
        ))}
      </div>
      <label className="names-field">
        <span className="small muted">{w.birthDay}</span>
        <select value={choice ?? ''} onChange={(e) => setPick(e.target.value === 'person' ? 'person' : e.target.value === '' ? null : (Number(e.target.value) as DayPlanet))}>
          {!personDay && <option value="">…</option>}
          {who && personDay && <option value="person">{w.fromPerson(who.name, w.day[personDay])}</option>}
          {BIRTH_DAYS.map((d) => (
            <option key={d} value={d}>
              {w.day[d]}
            </option>
          ))}
        </select>
        <span className="small muted">{w.dayNote}</span>
      </label>
      {part === 'name' ? (
        birth ? (
          <NameCheck key={initialName} birth={birth} day={day} initial={initialName} />
        ) : (
          <p className="muted">{w.pickDayFirst}</p>
        )
      ) : part === 'phone' ? (
        <PhoneCheck birth={birth} day={day} />
      ) : (
        <PlateCheck birth={birth} day={day} />
      )}
    </div>
  )
}
