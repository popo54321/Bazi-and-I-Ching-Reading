// Numerology's Read together words in Thai (see togetherWords.ts).
import type { NumerologyTogetherWords } from './togetherWords.ts'

/** Cheiro's planets for the single numbers, with the Indian shadow planets he paired with 4 and 7. */
const CHEIRO_PLANET: Record<number, string> = {
  1: 'ดาวอาทิตย์', 2: 'ดาวจันทร์', 3: 'ดาวพฤหัสบดี', 4: 'ดาวยูเรนัส (ราหู)', 5: 'ดาวพุธ', 6: 'ดาวศุกร์', 7: 'ดาวเนปจูน (เกตุ)', 8: 'ดาวเสาร์', 9: 'ดาวอังคาร',
}

export const NUMEROLOGY_TOGETHER_TH: NumerologyTogetherWords = {
  lifePath: 'เลขเส้นทางชีวิต',
  expression: 'เลขแสดงออก',
  birthday: 'เลขวันเกิด',
  year: (y) => `เลขปีส่วนตัว ${y}`,
  cheiro: 'เลขวันเกิดแบบไคโร',
  cheiroValue: (n) => `${n} ${CHEIRO_PLANET[n]}`,
}
