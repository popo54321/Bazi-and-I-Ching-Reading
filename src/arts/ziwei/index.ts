// Zi Wei Dou Shu's registry entry (docs/architecture.md, section 8): everything the pages read about
// the art. No React here: the view and the calendar are in arts/views.ts and arts/calendars.ts, so
// the registry stays free of React and the built style sheet keeps its order.
import { systemInfo } from '../../systems/systems.ts'
import { SYSTEMS_TH } from '../../systems/systems.th.ts'
import type { ArtModule } from '../types.ts'
import { ziwei as articleEn } from './article.ts'
import { ziwei as articleTh } from './article.th.ts'
import { ziweiBase } from './base.ts'
import { ziweiExport } from './export.ts'
import { ziweiDay } from './goodDays.ts'
import { ziweiMatch } from './match.ts'
import { purposeFocus } from './purposeFocus.ts'
import { yearEvents, yearMonth } from './yearAhead.ts'
import { ziweiTopics } from './topics.ts'

export const ziwei: ArtModule = {
  ...ziweiBase,
  info: { en: systemInfo('ziwei'), th: SYSTEMS_TH.ziwei },
  goodDays: ziweiDay,
  goodDaysFocus: purposeFocus,
  match: { read: (a, b, purpose, { lang }) => ziweiMatch(a, b, purpose, lang), skip: 'needsTime' },
  export: ziweiExport,
  exportSize: { perDay: 190, profile: 1200 },
  yearAhead: { month: yearMonth, keyDates: yearEvents },
  topics: ziweiTopics,
  article: { en: articleEn, th: articleTh },
}
