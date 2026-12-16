// Flying Stars feng shui's entry in the art registry (arts/registry.ts): its light part, its
// All systems text and its code for each page. No React: the view and the calendar are read
// from arts/views.ts and arts/calendars.ts.
import { systemInfo } from '../../systems/systems.ts'
import { SYSTEMS_TH } from '../../systems/systems.th.ts'
import type { ArtModule } from '../types.ts'
import { flyingstars as articleEn } from './article.ts'
import { flyingstars as articleTh } from './article.th.ts'
import { flyingstarsBase } from './base.ts'
import { flyingStarsExport } from './export.ts'
import { flyingStarsDay } from './goodDays.ts'
import { fengShuiMatch } from './match.ts'
import { flyingstarsTopics } from './topics.ts'

export const flyingstars: ArtModule = {
  ...flyingstarsBase,
  info: { en: systemInfo('flyingstars'), th: SYSTEMS_TH.flyingstars },
  goodDays: flyingStarsDay,
  match: { read: (a, b, purpose, { lang }) => fengShuiMatch(a, b, purpose, lang), skip: 'unread' },
  export: flyingStarsExport,
  exportSize: { perDay: 150, profile: 500 },
  topics: flyingstarsTopics,
  article: { en: articleEn, th: articleTh },
}
