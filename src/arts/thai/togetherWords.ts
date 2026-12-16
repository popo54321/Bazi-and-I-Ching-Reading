// Thai astrology's words on the Read together card (systems/togetherWords.ts puts them under `thai`).
import { DAY_PLANET_EN, SIGN_EN as THAI_SIGN_EN, type DayPlanet, type YMD } from './thai.ts'
import { fmtDate as thaiDate } from './reading.ts'
import { WEEKDAY_TEXT } from './texts.ts'

export interface ThaiTogetherWords {
  born: string
  bornValue: (p: DayPlanet) => string
  rising: string
  moon: string
  sign: (s: number) => string
  maha: string
  mahaValue: (p: DayPlanet, start: YMD, end: YMD) => string
  animal: string
  animalValue: (en: string, th: string) => string
}

export const THAI_TOGETHER_EN: ThaiTogetherWords = {
  born: 'Born on',
  bornValue: (p) => `${WEEKDAY_TEXT[p].day} (${DAY_PLANET_EN[p]}), lucky colour ${WEEKDAY_TEXT[p].colour}`,
  rising: 'ลัคนา Rising sign',
  moon: 'Moon',
  sign: (s) => `${THAI_SIGN_EN[s]}`,
  maha: 'มหาทักษา Life period',
  mahaValue: (p, a, b) => `${DAY_PLANET_EN[p]} period, ${thaiDate(a)} to ${thaiDate(b)}`,
  animal: 'Year animal',
  animalValue: (en, th) => `${en} (ปี${th})`,
}
