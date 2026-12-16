// Flying Stars feng shui's entry in the art registry (arts/registry.ts): its light part, its
// All systems text and its code for each page. No React: the view and the calendar are read
// from arts/views.ts and arts/calendars.ts.
import { systemInfo } from '../../systems/systems'
import { SYSTEMS_TH } from '../../systems/systems.th'
import type { ArtModule } from '../types'
import { flyingstars as articleEn } from './article'
import { flyingstars as articleTh } from './article.th'
import { flyingstarsBase } from './base'
import { flyingStarsExport } from './export'
import { flyingStarsDay } from './goodDays'
import { fengShuiMatch } from './match'

export const flyingstars: ArtModule = {
  ...flyingstarsBase,
  info: { en: systemInfo('flyingstars'), th: SYSTEMS_TH.flyingstars },
  goodDays: flyingStarsDay,
  match: { read: (a, b, purpose, { lang }) => fengShuiMatch(a, b, purpose, lang), skip: 'unread' },
  export: flyingStarsExport,
  exportSize: { perDay: 150, profile: 500 },
  article: { en: articleEn, th: articleTh },
}
