// Bazi's registry entry (docs/architecture.md, section 8): everything the pages read about the
// art. No React here: the view and the calendar are in arts/views.ts and arts/calendars.ts, so
// the registry stays free of React and the built style sheet keeps its order.
import { systemInfo } from '../../systems/systems.ts'
import { SYSTEMS_TH } from '../../systems/systems.th.ts'
import type { ArtModule } from '../types.ts'
import { bazi as articleEn } from './article.ts'
import { bazi as articleTh } from './article.th.ts'
import { baziBase } from './base.ts'
import { baziExport } from './export.ts'
import { chineseDay } from './goodDays.ts'
import { baziDay, baziPerson } from './lucky.ts'
import { baziMatch } from './match.ts'
import { baziEvents, baziMonth } from './yearAhead.ts'
import { baziTopics } from './topics.ts'

export const bazi: ArtModule = {
  ...baziBase,
  info: { en: systemInfo('bazi'), th: SYSTEMS_TH.bazi },
  goodDays: chineseDay,
  match: { read: (a, b, purpose, { lang }) => baziMatch(a, b, purpose, lang), skip: 'unread' },
  export: baziExport,
  exportSize: { perDay: 330, profile: 2400 },
  lucky: { person: baziPerson, day: baziDay },
  yearAhead: { month: baziMonth, keyDates: baziEvents },
  topics: baziTopics,
  article: { en: articleEn, th: articleTh },
}
