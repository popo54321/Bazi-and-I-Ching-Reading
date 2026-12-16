// Nine Star Ki's entry in the art registry (arts/registry.ts): its light part, its
// All systems text and its code for each page. No React: the view and the calendar
// are read from arts/views.ts and arts/calendars.ts.
import { systemInfo } from '../../systems/systems.ts'
import { SYSTEMS_TH } from '../../systems/systems.th.ts'
import type { ArtModule } from '../types.ts'
import { ninestar as articleEn } from './article.ts'
import { ninestar as articleTh } from './article.th.ts'
import { ninestarBase } from './base.ts'
import { nineStarExport } from './export.ts'
import { japaneseDay } from './goodDays.ts'
import { ninestarLucky } from './lucky.ts'
import { nineStarMatch } from './match.ts'
import { nineStarYaEvents, nineStarYaMonth } from './yearAhead.ts'
import { ninestarTopics } from './topics.ts'

export const ninestar: ArtModule = {
  ...ninestarBase,
  info: { en: systemInfo('ninestar'), th: SYSTEMS_TH.ninestar },
  goodDays: japaneseDay,
  match: { read: (a, b, purpose, { lang }) => nineStarMatch(a, b, purpose, lang), skip: 'unread' },
  export: nineStarExport,
  exportSize: { perDay: 230, profile: 1600 },
  lucky: ninestarLucky,
  yearAhead: { month: nineStarYaMonth, keyDates: nineStarYaEvents },
  topics: ninestarTopics,
  article: { en: articleEn, th: articleTh },
}
