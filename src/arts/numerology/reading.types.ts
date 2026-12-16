// The shape of a worked-out numerology chart, as a type only, so the plain texts can name it
// without importing reading.ts, which imports them.
import type { chaldeanBirth, ChaldeanName, CycleNumber, DateNumbers, Essence, NameNumbers, Reduced, YMD, YRule } from './numerology.ts'
import type { Kalakini, ThaiName } from './thaiNumbers.ts'

export interface NumerologyChart {
  birth: YMD
  time: { hour: number; minute: number } | null
  today: YMD
  age: number
  date: DateNumbers
  birthName?: string
  currentName?: string
  y: YRule
  full: NameNumbers | null
  /** Numbers of the name in use now (the "minor" numbers). */
  minor: NameNumbers | null
  maturity: Reduced | null
  years: { year: number; py: CycleNumber }[]
  pm: CycleNumber
  uy: CycleNumber
  pinnacle: number
  essence: Essence[]
  chaldean: { birth: ReturnType<typeof chaldeanBirth>; name: ChaldeanName | null; nameUsed?: string }
  thai: { name: ThaiName; text: string; kalakini: Kalakini } | null
}
