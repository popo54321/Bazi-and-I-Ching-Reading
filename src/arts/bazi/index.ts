// Bazi's registry entry (docs/architecture.md, section 8): everything the pages read about the
// art. No React here: the view and the calendar are in arts/views.ts and arts/calendars.ts, so
// the registry stays free of React and the built style sheet keeps its order.
import { systemInfo } from '../../systems/systems'
import { SYSTEMS_TH } from '../../systems/systems.th'
import type { ArtModule } from '../types'
import { bazi as articleEn } from './article'
import { bazi as articleTh } from './article.th'
import { baziBase } from './base'
import { baziExport } from './export'
import { chineseDay } from './goodDays'
import { baziDay, baziPerson } from './lucky'
import { baziMatch } from './match'
import { baziEvents, baziMonth } from './yearAhead'

export const bazi: ArtModule = {
  ...baziBase,
  info: { en: systemInfo('bazi'), th: SYSTEMS_TH.bazi },
  goodDays: chineseDay,
  match: { read: (a, b, purpose, { lang }) => baziMatch(a, b, purpose, lang), skip: 'unread' },
  export: baziExport,
  exportSize: { perDay: 330, profile: 2400 },
  lucky: { person: baziPerson, day: baziDay },
  yearAhead: { month: baziMonth, keyDates: baziEvents },
  article: { en: articleEn, th: articleTh },
}
