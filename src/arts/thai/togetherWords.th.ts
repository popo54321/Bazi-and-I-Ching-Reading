// Thai astrology's Read together words in Thai (see togetherWords.ts).
import type { ThaiTogetherWords } from './togetherWords.ts'
import { TH as TT } from './words.th.ts'

export const THAI_TOGETHER_TH: ThaiTogetherWords = {
  born: 'วันเกิด',
  bornValue: (p) => `${TT.weekday[p].day} (${TT.dayPlanetName(p)}) สีประจำวันคือสี${TT.weekday[p].colour}`,
  rising: 'ลัคนา',
  moon: 'ดาวจันทร์',
  sign: (s) => TT.sign(s),
  maha: 'มหาทักษา',
  mahaValue: (p, a, b) => `ช่วง${TT.dayPlanetName(p)} ${TT.date(a)} ถึง ${TT.date(b)}`,
  animal: 'ปีนักษัตร',
  animalValue: (_en, th) => `ปี${th}`,
}
