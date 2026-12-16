// Nine Star Ki's entry in the art registry (arts/registry.ts): its light part, its
// All systems text and its code for each page. No React: the view and the calendar
// are read from arts/views.ts and arts/calendars.ts.
import { systemInfo } from '../../systems/systems'
import { SYSTEMS_TH } from '../../systems/systems.th'
import type { ArtModule } from '../types'
import { ninestar as articleEn } from './article'
import { ninestar as articleTh } from './article.th'
import { ninestarBase } from './base'
import { nineStarExport } from './export'
import { japaneseDay } from './goodDays'
import { ninestarLucky } from './lucky'
import { nineStarMatch } from './match'
import { nineStarYaEvents, nineStarYaMonth } from './yearAhead'

export const ninestar: ArtModule = {
  ...ninestarBase,
  info: { en: systemInfo('ninestar'), th: SYSTEMS_TH.ninestar },
  goodDays: japaneseDay,
  match: { read: (a, b, purpose, { lang }) => nineStarMatch(a, b, purpose, lang), skip: 'unread' },
  export: nineStarExport,
  exportSize: { perDay: 230, profile: 1600 },
  lucky: ninestarLucky,
  yearAhead: { month: nineStarYaMonth, keyDates: nineStarYaEvents },
  article: { en: articleEn, th: articleTh },
}
