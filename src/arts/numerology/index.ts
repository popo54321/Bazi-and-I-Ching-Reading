// Numerology's entry in the art registry (arts/registry.ts): its light part, its
// All systems text and its code for each page. No React: the view and the calendar
// are read from arts/views.ts and arts/calendars.ts.
import { systemInfo } from '../../systems/systems.ts'
import { SYSTEMS_TH } from '../../systems/systems.th.ts'
import type { ArtModule } from '../types.ts'
import { numerology as articleEn } from './article.ts'
import { numerology as articleTh } from './article.th.ts'
import { numerologyBase } from './base.ts'
import { numerologyExport } from './export.ts'
import { numerologyDay } from './goodDays.ts'
import { numerologyLucky } from './lucky.ts'
import { numerologyMatch } from './match.ts'
import { numerologyEvents, numerologyMonth } from './yearAhead.ts'
import { numerologyTopics } from './topics.ts'

export const numerology: ArtModule = {
  ...numerologyBase,
  info: { en: systemInfo('numerology'), th: SYSTEMS_TH.numerology },
  goodDays: numerologyDay,
  match: { read: (a, b, purpose, { today, lang }) => numerologyMatch(a, b, purpose, today, lang), skip: 'unread' },
  export: numerologyExport,
  exportSize: { perDay: 170, profile: 1500 },
  lucky: numerologyLucky,
  yearAhead: { month: numerologyMonth, keyDates: numerologyEvents },
  topics: numerologyTopics,
  article: { en: articleEn, th: articleTh },
}
