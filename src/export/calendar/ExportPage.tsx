// The Export tab: pick a person, the arts and a time frame, and get one Markdown
// document that Claude can read: the profiles, the periods and a day-by-day calendar.
import { useMemo, useRef, useState } from 'react'
import { activePerson, personLabel, usePeople, type Person } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import { PurposeOptions } from '../../calendar/PurposeOptions'
import { FAMILIES, familyArts } from '../../systems/groups'
import { tr, useLang } from '../../i18n/lang'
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
const ART_TH: Record<SystemId, string> = {
  bazi: 'ดวงจีน',
  ziwei: 'จื่อเวย',
  flyingstars: 'ฮวงจุ้ย',
  ninestar: 'ดาวเก้าดวง',
  saju: 'ซาจู',
  thai: 'ดวงไทย',
  vedic: 'ดวงฮินดู',
  western: 'โหราศาสตร์ตะวันตก',
  numerology: 'เลขศาสตร์',
}
const PRESET_TH: Record<PresetId, string> = {
  today: 'วันนี้',
  week: 'สัปดาห์นี้',
  month: 'เดือนนี้',
  next30: '30 วันข้างหน้า',
  next3m: '3 เดือนข้างหน้า',
  year: 'ปีนี้',
  next12m: '12 เดือนข้างหน้า',
}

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
  if (!chart) return { error: `${label}: ${error ?? tr({ en: 'the birth details are incomplete.', th: 'ข้อมูลเกิดยังไม่ครบ' })}` }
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
  const [lang] = useLang()
  const t = (en: string, th: string) => tr({ en, th }, lang)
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
  const mainP = activePerson(s)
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
  const rangeProblem = range ? checkRequest({ ...range, arts: opts.arts }) : null
  // The page shows the reason in its own language; checkRequest's English stays the export's rule.
  const rangeProblemTh = !rangeProblem ? null : days < 1 ? 'วันสิ้นสุดอยู่ก่อนวันเริ่มต้น' : days > MAX_DAYS ? `ช่วงนี้ยาว ${days} วัน ทำได้มากที่สุด ${MAX_DAYS} วัน` : 'ติ๊กอย่างน้อยหนึ่งศาสตร์'
  const problem = !range ? t('Enter both dates.', 'ใส่วันที่ให้ครบทั้งสองช่อง') : (rangeProblem && t(rangeProblem, rangeProblemTh!)) ?? main.error ?? second.error ?? null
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
      setError(t('Copying failed. Select the preview text and copy it by hand, or download the file.', 'คัดลอกไม่สำเร็จ เลือกข้อความในตัวอย่างแล้วคัดลอกเอง หรือดาวน์โหลดเป็นไฟล์'))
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
        <h2>{t('Export for Claude', 'ส่งออกให้ Claude')}</h2>
        <p className="small muted">
          {t(
            "One Markdown document with a person's birth details, the charts of the arts you tick and a day-by-day calendar for the time frame. Paste it into Claude, or attach the downloaded file, and ask your question. Everything is worked out in this browser; nothing is sent anywhere.",
            'ได้เอกสาร Markdown หนึ่งไฟล์ มีข้อมูลเกิด ผังดวงของศาสตร์ที่ติ๊กไว้ และปฏิทินรายวันตามช่วงเวลาที่เลือก วางลงใน Claude หรือแนบไฟล์ที่ดาวน์โหลด แล้วถามคำถามได้เลย ทุกอย่างคำนวณในเบราว์เซอร์นี้ ไม่ได้ส่งไปที่ไหน ตัวเอกสารเป็นภาษาอังกฤษ เพราะเขียนให้ AI อ่าน',
          )}
        </p>

        <fieldset className="export-fs">
          <legend>{t('Person', 'บุคคล')}</legend>
          <p className="small">
            {t('Whose calendar: ', 'ปฏิทินของ ')}<b>{personLabel(mainP, index(mainP.id), lang)}</b> · {mainP.form.date}
            {mainP.form.timeUnknown ? '' : ` ${mainP.form.time}`} <span className="muted">{t('(change the person at the top of the page)', '(เปลี่ยนคนได้ที่ด้านบนของหน้า)')}</span>
          </p>
          <label className="small">
            {t('Second person, for compatibility (optional)', 'คนที่สอง สำหรับดูดวงสมพงษ์ (ไม่ใส่ก็ได้)')}{' '}
            <select value={secondP?.id ?? ''} onChange={(e) => setSecondId(e.target.value)}>
              <option value="">{t('None', 'ไม่มี')}</option>
              {s.people.map((p, i) =>
                p.id === mainP.id ? null : (
                  <option key={p.id} value={p.id}>
                    {personLabel(p, i, lang)} · {p.form.date}
                  </option>
                ),
              )}
            </select>
          </label>
          {secondP && <p className="small muted">{t("The second person's birth details, profiles and periods are added. Day-by-day lines are for the first person only.", 'เพิ่มข้อมูลเกิด ข้อมูลดวง และช่วงดวงของคนที่สองด้วย ส่วนบรรทัดรายวันเป็นของคนแรกเท่านั้น')}</p>}
        </fieldset>

        <fieldset className="export-fs">
          <legend>{t('Arts', 'ศาสตร์')}</legend>
          <div className="export-shortcuts">
            {FAMILIES.map((f) => (
              <button key={f.id} type="button" className="person-chip" style={groupThemeStyle(f.groups[0])} onClick={() => pickOnly(familyArts(f))} title={t(`Tick only the ${tr(f.name, 'en')} arts`, `ติ๊กเฉพาะศาสตร์กลุ่ม${tr(f.name, 'th')}`)}>
                {tr(f.name)} <span className="small">{f.native}</span>
              </button>
            ))}
            <button type="button" className="person-chip" onClick={() => pickOnly(ALL_ARTS)}>
              {t('All', 'ทั้งหมด')}
            </button>
            <button type="button" className="person-chip" onClick={() => pickOnly([])}>
              {t('None', 'ไม่เลือก')}
            </button>
          </div>
          <div className="export-arts">
            {ALL_ARTS.map((id) => (
              <label key={id} className={`export-art${opts.arts.includes(id) ? ' on' : ''}`} style={themeStyle(id)}>
                <input type="checkbox" checked={opts.arts.includes(id)} onChange={(e) => toggleArt(id, e.target.checked)} /> {lang === 'th' ? ART_TH[id] : ART_LABEL[id][0]} <span className="small">{ART_LABEL[id][1]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="export-fs">
          <legend>{t('Time frame', 'ช่วงเวลา')}</legend>
          <div className="export-shortcuts">
            {PRESETS.map((p) => (
              <button key={p.id} type="button" className={`person-chip${opts.preset === p.id ? ' active' : ''}`} onClick={() => update({ preset: p.id })}>
                {lang === 'th' ? PRESET_TH[p.id] : p.label}
              </button>
            ))}
            <button
              type="button"
              className={`person-chip${opts.preset === 'custom' ? ' active' : ''}`}
              onClick={() => update({ preset: 'custom', ...(range ? { from: isoOf(range.from), to: isoOf(range.to) } : {}) })}
            >
              {t('Custom', 'กำหนดเอง')}
            </button>
          </div>
          {opts.preset === 'custom' ? (
            <div className="export-dates">
              <label className="small">
                {t('From', 'ตั้งแต่')} <input type="date" value={opts.from} onChange={(e) => update({ from: e.target.value })} />
              </label>
              <label className="small">
                {t('To', 'ถึง')} <input type="date" value={opts.to} onChange={(e) => update({ to: e.target.value })} />
              </label>
            </div>
          ) : (
            range && (
              <p className="small">
                {isoOf(range.from)} {t('to', 'ถึง')} {isoOf(range.to)}
              </p>
            )
          )}
          <p className="small muted">
            {t(`${days > 0 ? `${days} day${days === 1 ? '' : 's'}. ` : ''}Up to ${MAX_DAYS} days at a time.`, `${days > 0 ? `${days} วัน ` : ''}ทำได้ครั้งละไม่เกิน ${MAX_DAYS} วัน`)}
          </p>
          <div className="small">
            {t('Times on the calendar for', 'เวลาในปฏิทินคิดตาม')}{' '}
            <label>
              <input type="radio" name="export-place" checked={opts.place === 'birth'} onChange={() => update({ place: 'birth' })} /> {t('the birth place', 'สถานที่เกิด')}
            </label>{' '}
            <label>
              <input type="radio" name="export-place" checked={opts.place === 'bangkok'} onChange={() => update({ place: 'bangkok' })} /> {t('Bangkok', 'กรุงเทพฯ')}
            </label>
            {noBirthPlace && <span className="muted"> {t('(this birth place has no coordinates, so Bangkok is used)', '(สถานที่เกิดนี้ไม่มีพิกัด จึงใช้กรุงเทพฯ แทน)')}</span>}
          </div>
        </fieldset>

        <fieldset className="export-fs">
          <legend>{t('Include', 'สิ่งที่ใส่')}</legend>
          <div className="export-includes small">
            <label>
              <input type="checkbox" checked={opts.include.profile} onChange={(e) => setInclude({ profile: e.target.checked })} /> {t('Profile chart data for each art', 'ข้อมูลผังดวงของแต่ละศาสตร์')}
            </label>
            <label>
              <input type="checkbox" checked={opts.include.reading} onChange={(e) => setInclude({ reading: e.target.checked })} /> {t('Profile reading for each art (long)', 'คำทำนายพื้นดวงของแต่ละศาสตร์ (ยาว)')}
            </label>
            <label>
              <input type="checkbox" checked={opts.include.periods} onChange={(e) => setInclude({ periods: e.target.checked })} /> {t('Periods in the range (luck pillars, years, months, dashas)', 'ช่วงดวงในระยะนี้ (วัยจร ปี เดือน และทศา)')}
            </label>
            <label>
              <input type="checkbox" checked={opts.include.days} onChange={(e) => setInclude({ days: e.target.checked })} /> {t('Day-by-day calendar', 'ปฏิทินรายวัน')}
            </label>
            <label>
              <input type="checkbox" checked={opts.include.goodDays !== null} onChange={(e) => setInclude({ goodDays: e.target.checked ? 'any' : null })} /> {t('Good days verdicts for', 'ผลวันดีสำหรับ')}{' '}
              <select value={opts.include.goodDays ?? 'any'} disabled={opts.include.goodDays === null} onChange={(e) => setInclude({ goodDays: e.target.value })}>
                <PurposeOptions thai={false} />
              </select>
            </label>
          </div>
        </fieldset>

        <div className="export-go">
          <button className="btn" disabled={!!problem || progress !== null} onClick={generate}>
            {result && !stale ? t('Make it again', 'ทำใหม่อีกครั้ง') : t('Make the export', 'สร้างเอกสาร')}
          </button>
          {progress && (
            <button className="btn secondary" onClick={stop}>
              {t('Stop', 'หยุด')}
            </button>
          )}
          <span className="small muted">
            {problem ? <span className="error-text">{problem}</span> : t(`About ${estimate.toLocaleString('en-GB')} characters.`, `ประมาณ ${estimate.toLocaleString('en-GB')} ตัวอักษร`)}
            {!problem && estimate > BIG && t(' That may be too long to paste into one chat: attach the downloaded file, shorten the range or untick some arts.', ' อาจยาวเกินกว่าจะวางในแชตเดียว ให้แนบไฟล์ที่ดาวน์โหลด ย่นช่วงเวลา หรือเอาบางศาสตร์ออก')}
          </span>
        </div>
        {progress && (
          <div className="export-progress small">
            <progress value={progress.done} max={progress.total} /> {progress.label} ({t(`${progress.done + 1} of ${progress.total}`, `${progress.done + 1} จาก ${progress.total}`)})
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
        <div className="card export-result">
          <div className="export-result-bar">
            <b>
              {t(
                `${text.length.toLocaleString('en-GB')} characters, ${text.split('\n').length.toLocaleString('en-GB')} lines`,
                `${text.length.toLocaleString('en-GB')} ตัวอักษร ${text.split('\n').length.toLocaleString('en-GB')} บรรทัด`,
              )}
            </b>
            <button className="btn" onClick={copy}>
              {copied ? t('Copied', 'คัดลอกแล้ว') : t('Copy', 'คัดลอก')}
            </button>
            <button className="btn secondary" onClick={download}>
              {t('Download .md', 'ดาวน์โหลด .md')}
            </button>
            {stale && <span className="small muted">{t('The choices have changed since this was made. Make it again to update it.', 'ตัวเลือกเปลี่ยนไปหลังจากสร้างเอกสารนี้ กดทำใหม่เพื่ออัปเดต')}</span>}
          </div>
          <p className="small muted">{t('The suggested prompt at the end is yours to edit: put your own question in before you send it.', 'คำสั่งตัวอย่างท้ายเอกสารแก้ได้ ใส่คำถามของคุณเองก่อนส่ง')}</p>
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
