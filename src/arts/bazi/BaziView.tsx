import { useMemo, useState } from 'react'
import ChartView from './ChartView.tsx'
import type { ChartResult } from '../../chart/engine/chart.ts'
import { toExportChart } from '../../chart/engine/toExport.ts'
import { CopyForClaudeButton } from './CopyForClaudeButton.tsx'
import { baziReading } from './reading.ts'
import { useLang, pick } from '../../i18n/lang.ts'
import ReadingView from '../../reading/ReadingView.tsx'
import { BAZI_VIEW_WORDS as W } from './viewWords.ts'

export default function BaziView({ chart, name }: { chart: ChartResult; name?: string }) {
  const [currentYear] = useState(() => new Date().getFullYear())
  const [lang] = useLang()
  const reading = useMemo(() => baziReading(chart, undefined, lang), [chart, lang])
  return (
    <>
      <ChartView chart={chart} currentYear={currentYear} />
      <ReadingView reading={reading} title={pick(W).profileReading} />
      <div className="card copy-for-claude">
        <CopyForClaudeButton chart={toExportChart(chart, { name })} />
      </div>
    </>
  )
}
