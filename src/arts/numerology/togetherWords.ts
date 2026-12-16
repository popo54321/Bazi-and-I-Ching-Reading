// Numerology's words on the Read together card (systems/togetherWords.ts puts them under `numerology`).
import { CHEIRO_SINGLE } from './texts.ts'

export interface NumerologyTogetherWords {
  lifePath: string
  expression: string
  birthday: string
  year: (y: number) => string
  cheiro: string
  cheiroValue: (n: number) => string
}

export const NUMEROLOGY_TOGETHER_EN: NumerologyTogetherWords = {
  lifePath: 'Life Path',
  expression: 'Expression',
  birthday: 'Birthday number',
  year: (y) => `Personal Year ${y}`,
  cheiro: 'Cheiro birth number',
  cheiroValue: (n) => `${n}, ${CHEIRO_SINGLE[n].split(':')[0]}`,
}
