// The Export tab: pick a person, the arts and a time frame, and get one Markdown
// document that Claude can read: the profiles, the periods and a day-by-day calendar.
// The form's parts are PersonFieldset, ArtsFieldset, TimeFrameFieldset and
// IncludeFieldset; the finished document is ExportResult.
import { useMemo, useRef, useState } from 'react'
import { personFor, usePersonChart } from '../../people/usePerson.ts'
import { useZiHourRule } from '../../shared/settings.ts'
import { useLang } from '../../i18n/lang.ts'
import { copyText, download, tFor } from '../../core/text/index.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { loadHomes } from '../../arts/flyingstars/home.ts'
import { useNameEntry } from '../../arts/numerology/names.ts'
import { birthPlace, type ExportPerson } from '../../export/calendar/context.ts'
import { checkRequest, estimateChars, exportTasks, type ExportRequest, type Include } from '../../export/calendar/document.ts'
import { MAX_DAYS, parseIso, presetRange, spanDays } from '../../export/calendar/range.ts'
import { isoOf } from '../../core/time/index.ts'
import type { ArtId } from '../../arts/types.ts'
import { ALL_ARTS, BIG, exportPerson, fileSafe, loadOptions, saveOptions, todayYmd, type Options, type Part } from './options.ts'
import PersonFieldset from './PersonFieldset.tsx'
import ArtsFieldset from './ArtsFieldset.tsx'
import TimeFrameFieldset from './TimeFrameFieldset.tsx'
import IncludeFieldset from './IncludeFieldset.tsx'
import ExportResult from './ExportResult.tsx'
import '../../systems/themes.css'
import './export.css'
import { EXPORT_PAGE_WORDS as W } from './words.ts'
import { pick as pickWords } from '../../i18n/lang.ts'

export default function ExportPage() {
  const who = usePersonChart()
  const s = who.people
  const [lang] = useLang()
  const t = tFor(lang)
  const w = pickWords(W, lang)
  const [zi] = useZiHourRule()
  const [opts, setOpts] = useState<Options>(loadOptions)
  usePageArt(opts.arts.length === 1 ? opts.arts[0] : null)
  const [secondId, setSecondId] = useState<string>('')
  const [result, setResult] = useState<{ key: string; parts: Part[]; name: string; from: string; to: string } | null>(null)
  const [progress, setProgress] = useState<{ done: number; total: number; label: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const run = useRef(0)

  const update = (o: Partial<Options>) =>
    setOpts((prev) => {
      const next = { ...prev, ...o }
      saveOptions(next)
      return next
    })
  const setInclude = (i: Partial<Include>) => update({ include: { ...opts.include, ...i } })

  const index = (id: string) => s.people.findIndex((x) => x.id === id)
  const mainP = who.person
  const secondP = secondId && secondId !== mainP.id ? s.people.find((x) => x.id === secondId) : undefined
  const mainNames = useNameEntry(mainP.id)
  const secondNames = useNameEntry(secondP?.id)
  // The first person comes from the header; the second is worked out the same way.
  const whoB = useMemo(() => (secondP ? personFor(s, secondP, zi) : null), [s, secondP, zi])
  const main = useMemo(() => exportPerson(who, mainNames), [who, mainNames])
  const second = useMemo(() => exportPerson(whoB, secondNames), [whoB, secondNames])

  // The range: a preset counts from today; Custom uses the two dates as typed.
  const range = useMemo(() => {
    if (opts.preset !== 'custom') return presetRange(opts.preset, todayYmd())
    const from = parseIso(opts.from)
    const to = parseIso(opts.to)
    return from && to ? { from, to } : null
  }, [opts.preset, opts.from, opts.to])
  const days = range ? spanDays(range.from, range.to) : 0
  const rangeProblem = range ? checkRequest({ ...range, arts: opts.arts }) : null
  // The page shows the reason in its own language; checkRequest's English stays the export's rule.
  const rangeProblemTh = !rangeProblem ? null : days < 1 ? 'วันสิ้นสุดอยู่ก่อนวันเริ่มต้น' : days > MAX_DAYS ? `ช่วงนี้ยาว ${days} วัน ทำได้มากที่สุด ${MAX_DAYS} วัน` : 'ติ๊กอย่างน้อยหนึ่งศาสตร์'
  const problem = !range ? w.enterBothDates : (rangeProblem && t(rangeProblem, rangeProblemTh!)) ?? main.error ?? second.error ?? null
  const estimate = range && days > 0 ? estimateChars({ ...range, arts: opts.arts, include: opts.include, second: second.person }) : 0
  const noBirthPlace = main.person && opts.place === 'birth' && !birthPlace(main.person.chart)
  const key = JSON.stringify([mainP.id, mainP.updated, secondP?.id, secondP?.updated, zi, opts.arts, range && isoOf(range.from), range && isoOf(range.to), opts.place, opts.include, mainNames, secondNames])

  const generate = async () => {
    if (problem || !range || !main.person) return
    const id = ++run.current
    setError(null)
    setCopied(false)
    const withHomes = (p: ExportPerson): ExportPerson => ({ ...p, homes: loadHomes(p.id) })
    const req: ExportRequest = {
      person: withHomes(main.person),
      second: second.person ? withHomes(second.person) : null,
      arts: opts.arts,
      from: range.from,
      to: range.to,
      include: opts.include,
      place: opts.place,
    }
    try {
      const tasks = exportTasks(req)
      const parts: Part[] = []
      for (let i = 0; i < tasks.length; i++) {
        setProgress({ done: i, total: tasks.length, label: tasks[i].label })
        // Let the page paint between steps, so a long range shows its progress.
        await new Promise((r) => setTimeout(r, 0))
        if (run.current !== id) return
        parts.push({ art: tasks[i].art, text: tasks[i].run() })
      }
      setResult({ key, parts, name: main.person.name, from: isoOf(range.from), to: isoOf(range.to) })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      if (run.current === id) setProgress(null)
    }
  }
  const stop = () => {
    run.current++
    setProgress(null)
  }

  const text = result ? result.parts.map((p) => p.text).join('\n') : ''
  const stale = result !== null && result.key !== key
  const copy = async () => {
    try {
      await copyText(text)
      setCopied(true)
    } catch {
      setError(w.copyingFailedSelectThe)
    }
  }
  const saveFile = () => {
    if (!result) return
    download(`calendar-${fileSafe(result.name)}-${result.from}-to-${result.to}.md`, text, 'text/markdown;charset=utf-8')
  }

  const toggleArt = (id: ArtId, on: boolean) => update({ arts: ALL_ARTS.filter((a) => (a === id ? on : opts.arts.includes(a))) })
  const pickOnly = (ids: ArtId[]) => update({ arts: ALL_ARTS.filter((a) => ids.includes(a)) })

  return (
    <div className="export-page">
      <div className="card">
        <h2>{w.exportForClaude}</h2>
        <p className="small muted">
          {w.oneMarkdownDocumentWith}
        </p>

        <PersonFieldset mainP={mainP} mainIndex={index(mainP.id)} secondP={secondP} setSecondId={setSecondId} lang={lang} />

        <ArtsFieldset arts={opts.arts} pickOnly={pickOnly} toggleArt={toggleArt} lang={lang} />

        <TimeFrameFieldset opts={opts} update={update} range={range} days={days} noBirthPlace={noBirthPlace} lang={lang} />

        <IncludeFieldset include={opts.include} setInclude={setInclude} lang={lang} />

        <div className="export-go">
          <button className="btn" disabled={!!problem || progress !== null} onClick={generate}>
            {result && !stale ? w.makeItAgain : w.makeTheExport}
          </button>
          {progress && (
            <button className="btn secondary" onClick={stop}>
              {w.stop}
            </button>
          )}
          <span className="small muted">
            {problem ? <span className="error-text">{problem}</span> : w.aboutCharacters(estimate.toLocaleString('en-GB'))}
            {!problem && estimate > BIG && w.thatMayBeToo}
          </span>
        </div>
        {progress && (
          <div className="export-progress small">
            <progress value={progress.done} max={progress.total} /> {progress.label} ({w.of(progress.done + 1, progress.total)})
          </div>
        )}
        {error && <div className="error small">{error}</div>}
        <p className="small muted">
          {lang === 'th' ? (
            <>
              ต้องการแค่ผังดวงจีนพร้อมบล็อกข้อมูลสำหรับเครื่อง (bazi-chart/v1) ใช่ไหม ใช้ปุ่ม <b>Copy for Claude</b> ในส่วนดวงจีนของ<a href="#read">แท็บอ่านดวง</a>
            </>
          ) : (
            <>
              Only need the Bazi chart, with its machine-readable data block (bazi-chart/v1)? Use <b>Copy for Claude</b> in the Bazi section of the <a href="#read">Readings tab</a>.
            </>
          )}
        </p>
      </div>

      {result && (
        <ExportResult parts={result.parts} text={text} copied={copied} stale={stale} copy={copy} saveFile={saveFile} lang={lang} />
      )}
    </div>
  )
}
