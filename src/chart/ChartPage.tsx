import { useEffect, useMemo, useState } from 'react'
import ChartForm from './ChartForm'
import { DEFAULT_FORM, formToInput, type FormState } from './formState'
import ChartView from './ChartView'
import { computeChart, type ChartResult } from './engine/chart'
import { toExportChart } from './engine/toExport'
import { CopyForClaudeButton } from '../components/CopyForClaudeButton'
import { useZiHourRule } from '../shared/settings'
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

  return (
    <div className="chart-page">
      <ChartForm value={form} onChange={onChange} />
      {result.error && <div className="card error">{result.error}</div>}
      {result.chart && <ChartView chart={result.chart} currentYear={currentYear} />}
      {result.chart && (
        <div className="card copy-for-claude">
          <CopyForClaudeButton chart={toExportChart(result.chart, { name: form.name || undefined })} />
        </div>
      )}
    </div>
  )
}
