import { useMemo, useState } from 'react'
import ChartView from './ChartView'
import type { ChartResult } from '../../chart/engine/chart'
import { toExportChart } from '../../chart/engine/toExport'
import { CopyForClaudeButton } from './CopyForClaudeButton'
import { baziReading } from './reading'
import { useLang, pick } from '../../i18n/lang'
import ReadingView from '../../reading/ReadingView'
import { BAZI_VIEW_WORDS as W } from './viewWords'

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
