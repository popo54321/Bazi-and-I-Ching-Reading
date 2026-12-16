// Western astrology's registry entry (docs/architecture.md, section 8): everything the pages
// read about the art. No React here: the view and the calendar are in arts/views.ts and
// arts/calendars.ts, so the registry stays free of React and the built style sheet keeps its order.
import { systemInfo } from '../../systems/systems'
import { SYSTEMS_TH } from '../../systems/systems.th'
import type { ArtModule } from '../types'
import { western as articleEn } from './article'
import { western as articleTh } from './article.th'
import { westernBase } from './base'
import { westernExport } from './export'
import { westernDay } from './goodDays'
import { westernPerson } from './lucky'
import { westernMatch } from './match'
import { yearEvents, yearMonth } from './yearAhead'

export const western: ArtModule = {
  ...westernBase,
  info: { en: systemInfo('western'), th: SYSTEMS_TH.western },
  goodDays: westernDay,
  match: { read: (a, b, purpose, { lang }) => westernMatch(a, b, purpose, lang), skip: 'unread' },
  export: westernExport,
  exportSize: { perDay: 230, profile: 1700 },
  lucky: { person: westernPerson },
  yearAhead: { month: yearMonth, keyDates: yearEvents },
  article: { en: articleEn, th: articleTh },
}
