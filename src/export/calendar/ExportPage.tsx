// The Export tab: pick a person, the arts and a time frame, and get one Markdown
// document that Claude can read: the profiles, the periods and a day-by-day calendar.
import { useMemo, useRef, useState } from 'react'
import { activePerson, personLabel, usePeople, type Person } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import { PURPOSES } from '../../calendar/goodDays'
import { GROUPS } from '../../systems/groups'
import type { SystemId } from '../../systems/systems'
import { groupThemeStyle, themeStyle } from '../../systems/themes'
import { usePageArt } from '../../systems/pageTheme'
import { loadHomes } from '../../systems/flyingstars/home'
import { useNameEntry, type NameEntry } from '../../systems/numerology/names'
import { copyText } from '../copyToClipboard'
import { birthPlace, type ExportPerson, type PlaceChoice } from './context'
import { DEFAULT_INCLUDE, EXPORT_ARTS, checkRequest, estimateChars, exportTasks, type ExportRequest, type Include } from './document'
import { MAX_DAYS, PRESETS, isoOf, parseIso, presetRange, spanDays, type PresetId, type YMD } from './range'
import '../../systems/themes.css'
import './export.css'

/** Short labels for the art ticks, in the export's order. */
const ART_LABEL: Record<SystemId, [string, string]> = {
  bazi: ['Bazi', '八字'],
  ziwei: ['Zi Wei', '紫微斗數'],
  flyingstars: ['Feng shui', '飛星'],
  ninestar: ['Nine Star Ki', '九星'],
  saju: ['Saju', '사주'],
  thai: ['Thai', 'โหราศาสตร์'],
  vedic: ['Vedic', 'ज्योतिष'],
  western: ['Western', '☉ ☽'],
  numerology: ['Numerology', '1–9'],
}

const ALL_ARTS = EXPORT_ARTS.map((a) => a.id)
const STORE = 'bazi.calendarExport.v1'
/** Above this an export may be too long to paste into one chat. */
const BIG = 300_000

interface Options {
  arts: SystemId[]
  preset: PresetId | 'custom'
  from: string
  to: string
  place: PlaceChoice
  include: Include
}

const todayYmd = (): YMD => {
  const d = new Date()
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }
}

function loadOptions(): Options {
  const t = todayYmd()
  const week = presetRange('week', t)
  const base: Options = { arts: ALL_ARTS, preset: 'week', from: isoOf(week.from), to: isoOf(week.to), place: 'birth', include: DEFAULT_INCLUDE }
  try {
    const v = JSON.parse(globalThis.localStorage?.getItem(STORE) ?? 'null') as Partial<Options> | null
    if (!v) return base
    return {
      arts: Array.isArray(v.arts) ? ALL_ARTS.filter((a) => v.arts!.includes(a)) : base.arts,
      preset: v.preset === 'custom' || PRESETS.some((p) => p.id === v.preset) ? v.preset! : base.preset,
      from: typeof v.from === 'string' ? v.from : base.from,
      to: typeof v.to === 'string' ? v.to : base.to,
      place: v.place === 'bangkok' ? 'bangkok' : 'birth',
      include: { ...DEFAULT_INCLUDE, ...v.include },
    }
  } catch {
    return base
  }
}

function saveOptions(o: Options): void {
  try {
    globalThis.localStorage?.setItem(STORE, JSON.stringify(o))
  } catch {
    /* storage full or blocked */
  }
}

/** A saved person as the export needs them, or an error when the birth details do not work. */
function exportPerson(p: Person | undefined, label: string, zi: Parameters<typeof chartFor>[1], names: NameEntry): { person?: ExportPerson; error?: string } {
  if (!p) return {}
  const { chart, error } = chartFor(p.form, zi)
  if (!chart) return { error: `${label}: ${error ?? 'the birth details are incomplete.'}` }
  return { person: { id: p.id, name: label, chart, names } }
}

interface Part {
  art?: SystemId
  text: string
}

/** Joins neighbouring pieces of the same art, so the preview shows one coloured block per art. */
function blocks(parts: Part[]): Part[] {
  const out: Part[] = []
  for (const p of parts) {
    const last = out[out.length - 1]
    if (last && last.art === p.art) last.text += `\n${p.text}`
    else out.push({ ...p })
  }
  return out
}

const fileSafe = (s: string) => s.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'person'

export default function ExportPage() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  const [opts, setOpts] = useState<Options>(loadOptions)
  usePageArt(opts.arts.length === 1 ? opts.arts[0] : null)
  const [chosenId, setChosenId] = useState<string>(() => activePerson(s).id)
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
  const mainP = s.people.find((x) => x.id === chosenId) ?? activePerson(s)
  const secondP = secondId && secondId !== mainP.id ? s.people.find((x) => x.id === secondId) : undefined
  const mainNames = useNameEntry(mainP.id)
  const secondNames = useNameEntry(secondP?.id)
  const mainLabel = personLabel(mainP, index(mainP.id))
  const secondLabel = secondP ? personLabel(secondP, index(secondP.id)) : ''
  const main = useMemo(() => exportPerson(mainP, mainLabel, zi, mainNames), [mainP, mainLabel, zi, mainNames])
  const second = useMemo(() => exportPerson(secondP, secondLabel, zi, secondNames), [secondP, secondLabel, zi, secondNames])

  // The range: a preset counts from today; Custom uses the two dates as typed.
  const range = useMemo(() => {
    if (opts.preset !== 'custom') return presetRange(opts.preset, todayYmd())
    const from = parseIso(opts.from)
    const to = parseIso(opts.to)
    return from && to ? { from, to } : null
  }, [opts.preset, opts.from, opts.to])
  const days = range ? spanDays(range.from, range.to) : 0
  const problem = !range ? 'Enter both dates.' : checkRequest({ ...range, arts: opts.arts }) ?? main.error ?? second.error ?? null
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
      setError('Copying failed. Select the preview text and copy it by hand, or download the file.')
    }
  }
  const download = () => {
    if (!result) return
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `calendar-${fileSafe(result.name)}-${result.from}-to-${result.to}.md`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const toggleArt = (id: SystemId, on: boolean) => update({ arts: ALL_ARTS.filter((a) => (a === id ? on : opts.arts.includes(a))) })
  const pickOnly = (ids: SystemId[]) => update({ arts: ALL_ARTS.filter((a) => ids.includes(a)) })

  return (
    <div className="export-page">
      <div className="card">
        <h2>Export for Claude</h2>
        <p className="small muted">
          One Markdown document with a person's birth details, the charts of the arts you tick and a day-by-day calendar for the time frame. Paste it into Claude, or attach the downloaded file,
          and ask your question. Everything is worked out in this browser; nothing is sent anywhere.
        </p>

        <fieldset className="export-fs">
          <legend>Person</legend>
          <label className="small">
            Whose calendar{' '}
            <select value={mainP.id} onChange={(e) => setChosenId(e.target.value)}>
              {s.people.map((p, i) => (
                <option key={p.id} value={p.id}>
                  {personLabel(p, i)} · {p.form.date}
                  {p.form.timeUnknown ? '' : ` ${p.form.time}`}
                </option>
              ))}
            </select>
          </label>{' '}
          <label className="small">
            Second person, for compatibility (optional){' '}
            <select value={secondP?.id ?? ''} onChange={(e) => setSecondId(e.target.value)}>
              <option value="">None</option>
              {s.people.map((p, i) =>
                p.id === mainP.id ? null : (
                  <option key={p.id} value={p.id}>
                    {personLabel(p, i)} · {p.form.date}
                  </option>
                ),
              )}
            </select>
          </label>
          {secondP && <p className="small muted">The second person's birth details, profiles and periods are added. Day-by-day lines are for the first person only.</p>}
        </fieldset>

        <fieldset className="export-fs">
          <legend>Arts</legend>
          <div className="export-shortcuts">
            {GROUPS.map((g) => (
              <button key={g.id} type="button" className="person-chip" style={groupThemeStyle(g.id)} onClick={() => pickOnly(g.arts)} title={`Tick only the ${g.name} arts`}>
                {g.name} <span className="small">{g.native}</span>
              </button>
            ))}
            <button type="button" className="person-chip" onClick={() => pickOnly(ALL_ARTS)}>
              All
            </button>
            <button type="button" className="person-chip" onClick={() => pickOnly([])}>
              None
            </button>
          </div>
          <div className="export-arts">
            {ALL_ARTS.map((id) => (
              <label key={id} className={`export-art${opts.arts.includes(id) ? ' on' : ''}`} style={themeStyle(id)}>
                <input type="checkbox" checked={opts.arts.includes(id)} onChange={(e) => toggleArt(id, e.target.checked)} /> {ART_LABEL[id][0]} <span className="small">{ART_LABEL[id][1]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="export-fs">
          <legend>Time frame</legend>
          <div className="export-shortcuts">
            {PRESETS.map((p) => (
              <button key={p.id} type="button" className={`person-chip${opts.preset === p.id ? ' active' : ''}`} onClick={() => update({ preset: p.id })}>
                {p.label}
              </button>
            ))}
            <button
              type="button"
              className={`person-chip${opts.preset === 'custom' ? ' active' : ''}`}
              onClick={() => update({ preset: 'custom', ...(range ? { from: isoOf(range.from), to: isoOf(range.to) } : {}) })}
            >
              Custom
            </button>
          </div>
          {opts.preset === 'custom' ? (
            <div className="export-dates">
              <label className="small">
                From <input type="date" value={opts.from} onChange={(e) => update({ from: e.target.value })} />
              </label>
              <label className="small">
                To <input type="date" value={opts.to} onChange={(e) => update({ to: e.target.value })} />
              </label>
            </div>
          ) : (
            range && (
              <p className="small">
                {isoOf(range.from)} to {isoOf(range.to)}
              </p>
            )
          )}
          <p className="small muted">
            {days > 0 ? `${days} day${days === 1 ? '' : 's'}. ` : ''}Up to {MAX_DAYS} days at a time.
          </p>
          <div className="small">
            Times on the calendar for{' '}
            <label>
              <input type="radio" name="export-place" checked={opts.place === 'birth'} onChange={() => update({ place: 'birth' })} /> the birth place
            </label>{' '}
            <label>
              <input type="radio" name="export-place" checked={opts.place === 'bangkok'} onChange={() => update({ place: 'bangkok' })} /> Bangkok
            </label>
            {noBirthPlace && <span className="muted"> (this birth place has no coordinates, so Bangkok is used)</span>}
          </div>
        </fieldset>

        <fieldset className="export-fs">
          <legend>Include</legend>
          <div className="export-includes small">
            <label>
              <input type="checkbox" checked={opts.include.profile} onChange={(e) => setInclude({ profile: e.target.checked })} /> Profile chart data for each art
            </label>
            <label>
              <input type="checkbox" checked={opts.include.reading} onChange={(e) => setInclude({ reading: e.target.checked })} /> Profile reading for each art (long)
            </label>
            <label>
              <input type="checkbox" checked={opts.include.periods} onChange={(e) => setInclude({ periods: e.target.checked })} /> Periods in the range (luck pillars, years, months, dashas)
            </label>
            <label>
              <input type="checkbox" checked={opts.include.days} onChange={(e) => setInclude({ days: e.target.checked })} /> Day-by-day calendar
            </label>
            <label>
              <input type="checkbox" checked={opts.include.goodDays !== null} onChange={(e) => setInclude({ goodDays: e.target.checked ? 'any' : null })} /> Good days verdicts for{' '}
              <select value={opts.include.goodDays ?? 'any'} disabled={opts.include.goodDays === null} onChange={(e) => setInclude({ goodDays: e.target.value })}>
                {PURPOSES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.en}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>

        <div className="export-go">
          <button className="btn" disabled={!!problem || progress !== null} onClick={generate}>
            {result && !stale ? 'Make it again' : 'Make the export'}
          </button>
          {progress && (
            <button className="btn secondary" onClick={stop}>
              Stop
            </button>
          )}
          <span className="small muted">
            {problem ? <span className="error-text">{problem}</span> : `About ${estimate.toLocaleString('en-GB')} characters.`}
            {!problem && estimate > BIG && ' That may be too long to paste into one chat: attach the downloaded file, shorten the range or untick some arts.'}
          </span>
        </div>
        {progress && (
          <div className="export-progress small">
            <progress value={progress.done} max={progress.total} /> {progress.label} ({progress.done + 1} of {progress.total})
          </div>
        )}
        {error && <div className="error small">{error}</div>}
        <p className="small muted">
          Only need the Bazi chart, with its machine-readable data block (bazi-chart/v1)? Use <b>Copy for Claude</b> in the Bazi section of the <a href="#read">Readings tab</a>.
        </p>
      </div>

      {result && (
        <div className="card export-result">
          <div className="export-result-bar">
            <b>
              {text.length.toLocaleString('en-GB')} characters, {text.split('\n').length.toLocaleString('en-GB')} lines
            </b>
            <button className="btn" onClick={copy}>
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button className="btn secondary" onClick={download}>
              Download .md
            </button>
            {stale && <span className="small muted">The choices have changed since this was made. Make it again to update it.</span>}
          </div>
          <p className="small muted">The suggested prompt at the end is yours to edit: put your own question in before you send it.</p>
          <div className="export-preview">
            {blocks(result.parts).map((b, i) => (
              <pre key={i} className={b.art ? 'art-theme export-block' : 'export-block'} style={b.art ? themeStyle(b.art) : undefined}>
                {b.text}
              </pre>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
