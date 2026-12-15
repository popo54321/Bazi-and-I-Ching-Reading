import { useMemo, useState } from 'react'
import ChartView from '../../chart/ChartView'
import type { ChartResult } from '../../chart/engine/chart'
import { toExportChart } from '../../chart/engine/toExport'
import { CopyForClaudeButton } from '../../components/CopyForClaudeButton'
import { baziReading } from '../../reading/baziReading'
import ReadingView from '../../reading/ReadingView'

export default function BaziView({ chart, name }: { chart: ChartResult; name?: string }) {
  const [currentYear] = useState(() => new Date().getFullYear())
  const reading = useMemo(() => baziReading(chart), [chart])
  return (
    <>
      <ChartView chart={chart} currentYear={currentYear} />
      <ReadingView reading={reading} title="Profile reading 八字批命" />
      <div className="card copy-for-claude">
        <CopyForClaudeButton chart={toExportChart(chart, { name })} />
      </div>
    </>
  )
}
