// Numerology's entry in the art registry (arts/registry.ts): its light part, its
// All systems text and its code for each page. No React: the view and the calendar
// are read from arts/views.ts and arts/calendars.ts.
import { systemInfo } from '../../systems/systems'
import { SYSTEMS_TH } from '../../systems/systems.th'
import type { ArtModule } from '../types'
import { numerology as articleEn } from './article'
import { numerology as articleTh } from './article.th'
import { numerologyBase } from './base'
import { numerologyExport } from './export'
import { numerologyDay } from './goodDays'
import { numerologyLucky } from './lucky'
import { numerologyMatch } from './match'
import { numerologyEvents, numerologyMonth } from './yearAhead'

export const numerology: ArtModule = {
  ...numerologyBase,
  info: { en: systemInfo('numerology'), th: SYSTEMS_TH.numerology },
  goodDays: numerologyDay,
  match: { read: (a, b, purpose, { today, lang }) => numerologyMatch(a, b, purpose, today, lang), skip: 'unread' },
  export: numerologyExport,
  exportSize: { perDay: 170, profile: 1500 },
  lucky: numerologyLucky,
  yearAhead: { month: numerologyMonth, keyDates: numerologyEvents },
  article: { en: articleEn, th: articleTh },
}
