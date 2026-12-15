import type { Reading } from '../../../reading/types'
import type { SystemId } from '../../../systems/systems'
import type { ExportCtx, ExportPerson } from '../context'

/** Scratch space an art keeps while its day lines are built in chunks (e.g. terms for a glossary). */
export type ArtState = Record<string, unknown>

/** How one art takes part in the calendar export. Every function calls the art's own calculation code. */
export interface ArtExport {
  id: SystemId
  /** Section title, English then native, e.g. "Bazi 八字". */
  title: string
  /** One line: the school and the main rules this app follows for the art. */
  school: (p: ExportPerson) => string
  /** One line: which clock and calendar the day lines use. */
  timing: (ctx: ExportCtx) => string
  /** The art's "Copy chart data" text. */
  profile: (p: ExportPerson, today: Date) => string
  /** The art's profile reading, or null when the art cannot read this chart. */
  reading: (p: ExportPerson, today: Date) => Reading | null
  /** Month- and year-level periods that fall in the range. */
  periods: (ctx: ExportCtx) => string[]
  /** The field order of the day lines, e.g. "date | day pillar | …". */
  dayFields: string
  /** One line per day of `ctx.days`, in the order of `dayFields`. */
  days: (ctx: ExportCtx, state: ArtState) => string[]
  /** Lines after the days, such as a glossary of the terms used. */
  notes?: (ctx: ExportCtx, state: ArtState) => string[]
}
