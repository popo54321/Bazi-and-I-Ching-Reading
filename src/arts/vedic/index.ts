// Hindu (Vedic) astrology's registry entry (docs/architecture.md, section 8): everything the pages
// read about the art. No React here: the view and the calendar are in arts/views.ts and
// arts/calendars.ts, so the registry stays free of React and the built style sheet keeps its order.
import { systemInfo } from '../../systems/systems.ts'
import { SYSTEMS_TH } from '../../systems/systems.th.ts'
import type { ArtModule } from '../types.ts'
import { vedic as articleEn } from './article.ts'
import { vedic as articleTh } from './article.th.ts'
import { vedicBase } from './base.ts'
import { vedicExport } from './export.ts'
import { vedicDay } from './goodDays.ts'
import { vedicLuckDay, vedicPerson } from './lucky.ts'
import { vedicMatch } from './match.ts'
import { yearEvents, yearMonth } from './yearAhead.ts'
import { vedicTopics } from './topics.ts'

export const vedic: ArtModule = {
  ...vedicBase,
  info: { en: systemInfo('vedic'), th: SYSTEMS_TH.vedic },
  goodDays: vedicDay,
  match: { read: (a, b, purpose, { lang }) => vedicMatch(a, b, purpose, lang), skip: 'unread' },
  export: vedicExport,
  exportSize: { perDay: 400, profile: 3500 },
  lucky: { person: vedicPerson, day: vedicLuckDay },
  yearAhead: { month: yearMonth, keyDates: yearEvents },
  topics: vedicTopics,
  article: { en: articleEn, th: articleTh },
}
