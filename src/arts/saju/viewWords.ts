// The English words of the Korean Saju reading views. The Thai is in viewWords.th.ts.
import type { SajuViewWords } from './viewWords.types.ts'
import { TH } from './viewWords.th.ts'

export type { SajuViewWords } from './viewWords.types.ts'

export const EN: SajuViewWords = {
  koreanChartsRunRight: "Korean charts run right to left: 년주 (year) on the right, 시주 (hour) on the left. 십성 (ten gods) are read against the 일간. 지장간 (hidden stems) show 여기, 중기 and 정기 with the days each rules after the month's solar term (월률분야). 12운성 is your 일간's life stage in each branch; 자좌 is each stem's stage in its own branch. 12신살 are counted from the year branch (년) and from the day branch (일).",
  atBirthTheRuling: (x, stem, role, day, term) => `At birth the ruling stem (사령) was ${x}${stem} (${role}), day ${day} after ${term}.`,
  profileReading: 'Profile reading',
}

export const SAJU_VIEW_WORDS = { en: EN, th: TH }
