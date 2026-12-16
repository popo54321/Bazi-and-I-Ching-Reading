// Zi Wei Dou Shu's registry entry (docs/architecture.md, section 8): everything the pages read about
// the art. No React here: the view and the calendar are in arts/views.ts and arts/calendars.ts, so
// the registry stays free of React and the built style sheet keeps its order.
import { systemInfo } from '../../systems/systems'
import { SYSTEMS_TH } from '../../systems/systems.th'
import type { ArtModule } from '../types'
import { ziwei as articleEn } from './article'
import { ziwei as articleTh } from './article.th'
import { ziweiBase } from './base'
import { ziweiExport } from './export'
import { ziweiDay } from './goodDays'
import { ziweiMatch } from './match'
import { yearEvents, yearMonth } from './yearAhead'

export const ziwei: ArtModule = {
  ...ziweiBase,
  info: { en: systemInfo('ziwei'), th: SYSTEMS_TH.ziwei },
  goodDays: ziweiDay,
  match: { read: (a, b, purpose, { lang }) => ziweiMatch(a, b, purpose, lang), skip: 'needsTime' },
  export: ziweiExport,
  exportSize: { perDay: 190, profile: 1200 },
  yearAhead: { month: yearMonth, keyDates: yearEvents },
  article: { en: articleEn, th: articleTh },
}
