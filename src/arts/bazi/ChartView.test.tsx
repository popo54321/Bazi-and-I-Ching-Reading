import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../../chart/engine/chart.ts'
import ChartView from './ChartView.tsx'

const chart = computeChart({ useTrueSolarTime: false, ziHourRule: 'next-day', date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, gender: 'male' })

describe('chart view in plain words', () => {
  it('leads with everyday words and keeps the terms as notes', () => {
    const html = renderToString(<ChartView chart={chart} currentYear={2026} />)
    expect(html).toContain('Role in your life')
    expect(html).toContain('Year by year, 2021–2030')
    expect(html).toContain('Details for Bazi readers')
    expect(html).not.toContain('undefined')
  })
})
