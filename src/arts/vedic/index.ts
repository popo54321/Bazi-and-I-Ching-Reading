// Hindu (Vedic) astrology's registry entry (docs/architecture.md, section 8): everything the pages
// read about the art. No React here: the view and the calendar are in arts/views.ts and
// arts/calendars.ts, so the registry stays free of React and the built style sheet keeps its order.
import { systemInfo } from '../../systems/systems'
import { SYSTEMS_TH } from '../../systems/systems.th'
import type { ArtModule } from '../types'
import { vedic as articleEn } from './article'
import { vedic as articleTh } from './article.th'
import { vedicBase } from './base'
import { vedicExport } from './export'
import { vedicDay } from './goodDays'
import { vedicLuckDay, vedicPerson } from './lucky'
import { vedicMatch } from './match'
import { yearEvents, yearMonth } from './yearAhead'

export const vedic: ArtModule = {
  ...vedicBase,
  info: { en: systemInfo('vedic'), th: SYSTEMS_TH.vedic },
  goodDays: vedicDay,
  match: { read: (a, b, purpose, { lang }) => vedicMatch(a, b, purpose, lang), skip: 'unread' },
  export: vedicExport,
  exportSize: { perDay: 400, profile: 3500 },
  lucky: { person: vedicPerson, day: vedicLuckDay },
  yearAhead: { month: yearMonth, keyDates: yearEvents },
  article: { en: articleEn, th: articleTh },
}
