// Plum Blossom (梅花易數): its button name and the I Ching article, with no art code.
import type { OracleBase } from '../types'
import { iching } from './article'
import { iching as ichingTh } from './article.th'

export const base: OracleBase = {
  id: 'plum',
  name: { en: 'Plum Blossom 梅花易數', th: 'ดอกเหมย 梅花易數' },
  article: { en: iching, th: ichingTh },
}
