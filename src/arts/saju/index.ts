// Korean Saju's registry entry (docs/architecture.md, section 8): everything the pages read about
// the art. No React here: the view and the calendar are in arts/views.ts and arts/calendars.ts, so
// the registry stays free of React and the built style sheet keeps its order.
import { systemInfo } from '../../systems/systems.ts'
import { SYSTEMS_TH } from '../../systems/systems.th.ts'
import type { ArtModule } from '../types.ts'
import { saju as articleEn } from './article.ts'
import { saju as articleTh } from './article.th.ts'
import { sajuBase } from './base.ts'
import { sajuExport } from './export.ts'
import { koreanDay } from './goodDays.ts'
import { sajuMatch } from './match.ts'
import { yearEvents } from './yearAhead.ts'
import { sajuTopics } from './topics.ts'

export const saju: ArtModule = {
  ...sajuBase,
  info: { en: systemInfo('saju'), th: SYSTEMS_TH.saju },
  goodDays: koreanDay,
  match: { read: (a, b, purpose, { lang }) => sajuMatch(a, b, purpose, lang), skip: 'unread' },
  export: sajuExport,
  exportSize: { perDay: 210, profile: 2200 },
  yearAhead: { keyDates: yearEvents },
  topics: sajuTopics,
  article: { en: articleEn, th: articleTh },
}
