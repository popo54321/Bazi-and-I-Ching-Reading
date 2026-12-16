// Western astrology's registry entry (docs/architecture.md, section 8): everything the pages
// read about the art. No React here: the view and the calendar are in arts/views.ts and
// arts/calendars.ts, so the registry stays free of React and the built style sheet keeps its order.
import { systemInfo } from '../../systems/systems.ts'
import { SYSTEMS_TH } from '../../systems/systems.th.ts'
import type { ArtModule } from '../types.ts'
import { western as articleEn } from './article.ts'
import { western as articleTh } from './article.th.ts'
import { westernBase } from './base.ts'
import { westernExport } from './export.ts'
import { westernDay } from './goodDays.ts'
import { westernPerson } from './lucky.ts'
import { westernMatch } from './match.ts'
import { yearEvents, yearMonth } from './yearAhead.ts'
import { westernTopics } from './topics.ts'

export const western: ArtModule = {
  ...westernBase,
  info: { en: systemInfo('western'), th: SYSTEMS_TH.western },
  goodDays: westernDay,
  match: { read: (a, b, purpose, { lang }) => westernMatch(a, b, purpose, lang), skip: 'unread' },
  export: westernExport,
  exportSize: { perDay: 230, profile: 1700 },
  lucky: { person: westernPerson },
  yearAhead: { month: yearMonth, keyDates: yearEvents },
  topics: westernTopics,
  article: { en: articleEn, th: articleTh },
}
