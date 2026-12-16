// Korean Saju's words on the Year ahead page (yearahead/words.ts puts them under `saju`): the
// 입춘 that opens each of the three 삼재 years.
import type { Samjae } from './sinsal.ts'

export interface SajuYaWords {
  title: (kind: Samjae) => string
  text: string
  term: (stem: string, branch: string, kind: Samjae) => string
}

const SAMJAE_WAY: Record<Samjae, string> = { 들삼재: 'coming in', 눌삼재: 'staying', 날삼재: 'going out' }
const SAMJAE_TITLE: Record<Samjae, string> = {
  들삼재: 'The first of three careful years begins',
  눌삼재: 'The second of three careful years begins',
  날삼재: 'The last of three careful years begins',
}

export const SAJU_YA_EN: SajuYaWords = {
  title: (kind) => SAMJAE_TITLE[kind],
  text: 'Korean folk belief gives everyone three careful years in every twelve. Keep big starts modest and well prepared, and take extra care with risky deals, contracts and travel.',
  term: (stem, branch, kind) => `삼재 (三災), ${kind} (${SAMJAE_WAY[kind]}): the ${stem}${branch} year, from 입춘`,
}
