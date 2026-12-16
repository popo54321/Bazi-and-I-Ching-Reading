// Thai astrology's entry in the art registry (arts/registry.ts): its light part, its
// All systems text and its code for each page. No React: the view and the calendar
// are read from arts/views.ts and arts/calendars.ts.
import { systemInfo } from '../../systems/systems'
import { SYSTEMS_TH } from '../../systems/systems.th'
import type { ArtModule } from '../types'
import { thai as articleEn } from './article'
import { thai as articleTh } from './article.th'
import { thaiBase } from './base'
import { thaiExport } from './export'
import { thaiDay } from './goodDays'
import { thaiLucky } from './lucky'
import { thaiMatch } from './match'

export const thai: ArtModule = {
  ...thaiBase,
  info: { en: systemInfo('thai'), th: SYSTEMS_TH.thai },
  goodDays: thaiDay,
  match: { read: (a, b, purpose, { lang }) => thaiMatch(a, b, purpose, lang), skip: 'unread' },
  export: thaiExport,
  exportSize: { perDay: 420, profile: 1300 },
  lucky: thaiLucky,
  article: { en: articleEn, th: articleTh },
}
