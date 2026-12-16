// Adapter from a ChartResult to the plain object the "copy for Claude" export expects
// (shape agreed with the export work in src/export/). Kept free of imports from there
// so the two can land in either order.
import type { Branch, Stem } from '../../core/ganzhi/index.ts'
import type { ChartResult } from './chart.ts'
import { pad2 } from '../../core/time/index.ts'

export interface ExportPillar {
  stem: Stem
  branch: Branch
}

export interface ExportChart {
  subject: {
    name?: string
    gender?: 'male' | 'female'
    birth: {
      localDateTime: string
      timezone: string
      location?: { name?: string; latitude?: number; longitude?: number }
      hourKnown: boolean
      solarTimeCorrected?: boolean
    }
  }
  pillars: { year: ExportPillar; month: ExportPillar; day: ExportPillar; hour: ExportPillar | null }
  luckPillars?: { startAge: number; startYear: number; startDate?: string; stem: Stem; branch: Branch }[]
  notes?: string[]
}


export function toExportChart(r: ChartResult, extra: { name?: string; latitude?: number } = {}): ExportChart {
  const { input } = r
  const t = input.time ?? { hour: 12, minute: 0 }
  const by = Object.fromEntries(r.pillars.map((p) => [p.key, { stem: p.stem, branch: p.branch }]))
  const notes = [...r.notes]
  if (input.useTrueSolarTime && r.solarCorrectionMinutes !== 0) {
    notes.push(`Day and hour pillars use true solar time (${r.solarCorrectionMinutes} minutes from clock time).`)
  }
  notes.push(
    input.ziHourRule === 'next-day'
      ? 'Day pillar changes at 23:00 (early/late Zi hour not split).'
      : 'Day pillar changes at midnight (late Zi hour 23:00–00:00 kept on the same day).',
  )
  return {
    subject: {
      name: extra.name,
      gender: input.gender,
      birth: {
        localDateTime: `${input.date.year}-${pad2(input.date.month)}-${pad2(input.date.day)}T${pad2(t.hour)}:${pad2(t.minute)}`,
        timezone: input.timeZone,
        location:
          input.placeName || input.longitude !== undefined
            ? { name: input.placeName, latitude: extra.latitude, longitude: input.longitude }
            : undefined,
        hourKnown: input.time !== null,
        solarTimeCorrected: input.useTrueSolarTime,
      },
    },
    pillars: { year: by.year, month: by.month, day: by.day, hour: by.hour ?? null },
    luckPillars: r.luck.pillars.map((p) => ({
      startAge: p.startAge,
      startYear: p.startYear,
      // Each luck pillar starts on the same day of the year, ten years apart.
      startDate: `${p.startYear}-${pad2(r.luck.startDate.month)}-${pad2(r.luck.startDate.day)}`,
      stem: p.stem,
      branch: p.branch,
    })),
    notes,
  }
}
