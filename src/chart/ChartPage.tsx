import { useEffect, useMemo, useState } from 'react'
import ChartForm from './ChartForm'
import { DEFAULT_FORM, formToInput, type FormState } from './formState'
import ChartView from './ChartView'
import { computeChart, type ChartResult } from './engine/chart'
import { toExportChart } from './engine/toExport'
import { CopyForClaudeButton } from '../components/CopyForClaudeButton'
import { useZiHourRule } from '../shared/settings'
import { getMyChart, myChartText, setMyChart, useMyChart, type MyChart } from '../shared/myChart'
import { baziReading } from '../reading/baziReading'
import ReadingView from '../reading/ReadingView'
import SystemPicker from '../systems/SystemPicker'
import { useSystem } from '../systems/systems'
import './chart.css'

const STORAGE_KEY = 'bazi.chartForm.v1'

function loadForm(): FormState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT_FORM, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return DEFAULT_FORM
}

export default function ChartPage() {
  const [stored, setForm] = useState<FormState>(loadForm)
  const [ziHourRule, setZiHourRule] = useZiHourRule()
  // The 23:00 rule is shared with the calendar, so it lives in shared settings.
  const form = useMemo(() => ({ ...stored, ziHourRule }), [stored, ziHourRule])
  const onChange = (f: FormState) => {
    if (f.ziHourRule !== ziHourRule) setZiHourRule(f.ziHourRule)
    setForm(f)
  }
  const [currentYear] = useState(() => new Date().getFullYear())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
  }, [stored])

  const result = useMemo((): { chart?: ChartResult; error?: string } => {
    try {
      return { chart: computeChart(formToInput(form)) }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [form])

  const [system, setSystem] = useSystem()
  const reading = useMemo(() => (result.chart ? baziReading(result.chart) : null), [result.chart])
  const my = useMyChart()
  const asMine = (c: ChartResult): MyChart => {
    const gz = (k: 'year' | 'month' | 'day' | 'hour') => {
      const p = c.pillars.find((x) => x.key === k)
      return p ? p.stem + p.branch : null
    }
    const t = c.input.time
    const pad = (n: number) => String(n).padStart(2, '0')
    return {
      name: form.name || undefined,
      gender: c.input.gender,
      birthYear: c.input.date.year,
      birth: `${c.input.date.year}-${pad(c.input.date.month)}-${pad(c.input.date.day)}${t ? ` ${pad(t.hour)}:${pad(t.minute)}` : ''}`,
      pillars: { year: gz('year')!, month: gz('month')!, day: gz('day')!, hour: gz('hour') },
    }
  }
  // The first chart someone makes is taken as theirs; they can change it with the button.
  useEffect(() => {
    if (result.chart && !getMyChart()) setMyChart(asMine(result.chart))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.chart])
  const current = result.chart ? asMine(result.chart) : null
  const isMine = !!(current && my && myChartText(current) === myChartText(my) && current.birth === my.birth)

  return (
    <div className="chart-page">
      <ChartForm value={form} onChange={onChange} />
      {result.error && <div className="card error">{result.error}</div>}
      {result.chart && current && (
        <div className="card my-chart-bar small">
          {isMine ? (
            <span>This is your chart. The Calendar and Good days tabs use it.</span>
          ) : (
            <>
              <span className="muted">
                {my ? `Your saved chart is ${myChartText(my)}${my.name ? ` (${my.name})` : ''}.` : 'No chart saved as yours yet.'}
              </span>
              <button className="btn" onClick={() => setMyChart(current)}>
                This is my chart
              </button>
            </>
          )}
        </div>
      )}
      {result.chart && <SystemPicker value={system} onChange={setSystem} />}
      {result.chart && system === 'bazi' && (
        <>
          <ChartView chart={result.chart} currentYear={currentYear} />
          {reading && <ReadingView reading={reading} title="Your Bazi profile reading 八字批命" />}
          <div className="card copy-for-claude">
            <CopyForClaudeButton chart={toExportChart(result.chart, { name: form.name || undefined })} />
          </div>
        </>
      )}
    </div>
  )
}
