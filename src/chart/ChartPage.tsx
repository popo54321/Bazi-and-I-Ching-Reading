import { useEffect, useMemo, useState } from 'react'
import ChartForm from './ChartForm'
import { DEFAULT_FORM, formToInput, type FormState } from './formState'
import ChartView from './ChartView'
import { computeChart, type ChartResult } from './engine/chart'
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
  const [form, setForm] = useState<FormState>(loadForm)
  const [currentYear] = useState(() => new Date().getFullYear())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form))
  }, [form])

  const result = useMemo((): { chart?: ChartResult; error?: string } => {
    try {
      return { chart: computeChart(formToInput(form)) }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [form])

  return (
    <div className="chart-page">
      <ChartForm value={form} onChange={setForm} />
      {result.error && <div className="card error">{result.error}</div>}
      {result.chart && <ChartView chart={result.chart} currentYear={currentYear} />}
    </div>
  )
}
