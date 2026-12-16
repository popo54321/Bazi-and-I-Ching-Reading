// Korean Saju's registry entry (docs/architecture.md, section 8): everything the pages read about
// the art. No React here: the view and the calendar are in arts/views.ts and arts/calendars.ts, so
// the registry stays free of React and the built style sheet keeps its order.
import { systemInfo } from '../../systems/systems'
import { SYSTEMS_TH } from '../../systems/systems.th'
import type { ArtModule } from '../types'
import { saju as articleEn } from './article'
import { saju as articleTh } from './article.th'
import { sajuBase } from './base'
import { sajuExport } from './export'
import { koreanDay } from './goodDays'
import { sajuMatch } from './match'
import { yearEvents } from './yearAhead'

export const saju: ArtModule = {
  ...sajuBase,
  info: { en: systemInfo('saju'), th: SYSTEMS_TH.saju },
  goodDays: koreanDay,
  match: { read: (a, b, purpose, { lang }) => sajuMatch(a, b, purpose, lang), skip: 'unread' },
  export: sajuExport,
  exportSize: { perDay: 210, profile: 2200 },
  yearAhead: { keyDates: yearEvents },
  article: { en: articleEn, th: articleTh },
}
