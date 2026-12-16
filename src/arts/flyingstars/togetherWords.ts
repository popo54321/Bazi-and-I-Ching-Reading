// Flying Stars feng shui's words on the Read together card (systems/togetherWords.ts puts them
// under `flyingstars`).
import type { MansionStar, Palace, Star } from './flyingstars.ts'
import { KUA_TEXT, MANSION_TEXT, PALACE_EN } from './texts.ts'

export interface FlyingStarsTogetherWords {
  gua: string
  guaValue: (kua: Star, group: 'East' | 'West') => string
  good: string
  avoid: string
  mansions: (xs: { dir: Palace; m: MansionStar }[]) => string
  home: string
  noHome: string
}

export const FLYINGSTARS_TOGETHER_EN: FlyingStarsTogetherWords = {
  gua: '命卦 Gua number',
  guaValue: (kua, group) => `${kua}, ${KUA_TEXT[kua].trigram}, ${group} group`,
  good: 'Good directions',
  avoid: 'Directions to avoid',
  mansions: (xs) => xs.map(({ dir, m }) => `${PALACE_EN[dir]} (${MANSION_TEXT[m].zh} ${MANSION_TEXT[m].en})`).join(', '),
  home: 'Home',
  noHome: 'No home added yet. Add one in the Feng shui section for its Flying Star chart.',
}
