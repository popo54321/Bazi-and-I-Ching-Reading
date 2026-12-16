import { useMemo, useState } from 'react'
import ChartView from '../../chart/ChartView'
import type { ChartResult } from '../../chart/engine/chart'
import { toExportChart } from '../../chart/engine/toExport'
import { CopyForClaudeButton } from '../../components/CopyForClaudeButton'
import { baziReading } from '../../reading/baziReading'
import { tr, useLang } from '../../i18n/lang'
import ReadingView from '../../reading/ReadingView'

export default function BaziView({ chart, name }: { chart: ChartResult; name?: string }) {
  const [currentYear] = useState(() => new Date().getFullYear())
  const [lang] = useLang()
  const reading = useMemo(() => baziReading(chart, undefined, lang), [chart, lang])
  return (
    <>
      <ChartView chart={chart} currentYear={currentYear} />
      <ReadingView reading={reading} title={tr({ en: 'Profile reading 八字批命', th: 'คำทำนายดวงกำเนิด 八字批命' })} />
      <div className="card copy-for-claude">
        <CopyForClaudeButton chart={toExportChart(chart, { name })} />
      </div>
    </>
  )
}
