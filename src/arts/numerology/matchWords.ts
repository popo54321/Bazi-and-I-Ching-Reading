// Numerology's words on the Compatibility page. match/words.ts and match/plainView.ts
// take these fields into their word sets (MatchWords, MatchPlainWords).
import { andList as list } from '../../core/text/index.ts'
import { THEME } from './texts.ts'

export interface NumerologyMatchWords {
  numberHead: (what: string, a: string, na: string, b: string, nb: string) => string
  sameNumber: (head: string) => string
  sameFamily: (head: string, family: string) => string
  diffFamily: (head: string, x: number, y: number) => string
  numberLabel: { lifePath: string; birthday: string; expression: string; soul: string }
  addNames: (names: string[]) => string
  sameYear: (n: number, y: number) => string
  yearNote: (y: number, a: string, pa: number, b: string, pb: number) => string
}

/** The plain words the page shows first, with the art's term kept apart. */
export interface NumerologyMatchPlainWords {
  numberLabel: { lifePath: string; birthday: string; expression: string; soul: string }
  sameNumber: (label: string) => string
  sameFamily: (label: string) => string
  diffFamily: (label: string, a: string, x: number, b: string, y: number) => string
  numberTerm: (what: string, na: string, nb: string, family?: string) => string
  sameYear: (n: number) => string
  yearNote: (a: string, pa: number, b: string, pb: number) => string
  phaseTerm: (y: number, pa: number, pb?: number) => string
}

export const NUMEROLOGY_MATCH_EN: NumerologyMatchWords = {
  numberHead: (what, a, na, b, nb) => `${what}: ${a} ${na}, ${b} ${nb}`,
  sameNumber: (h) => `${h}. The same number: you see the world alike, and share the same weak spots.`,
  sameFamily: (h, fam) => `${h}. The same number family (${fam}): a natural fit.`,
  diffFamily: (h, x, y) => `${h}. Different number families: ${x} is about ${THEME[x]}, ${y} about ${THEME[y]}. You learn from the difference, but it takes give and take.`,
  numberLabel: { lifePath: 'Life Path', birthday: 'Birthday number', expression: 'Expression (from the full name)', soul: 'Soul Urge (what the heart wants)' },
  addNames: (names) => `To compare name numbers too, add the full birth name of ${list(names)} on the Numerology page.`,
  sameYear: (n, y) => `Both are in Personal Year ${n} in ${y}, a year of ${THEME[n]}: you are in step.`,
  yearNote: (y, a, pa, b, pb) => `In ${y}, ${a} is in Personal Year ${pa} (${THEME[pa]}) and ${b} in ${pb} (${THEME[pb]}).`,
}

export const NUMEROLOGY_MATCH_PLAIN_EN: NumerologyMatchPlainWords = {
  numberLabel: { lifePath: 'Your paths in life', birthday: 'Your birthdays', expression: 'Your names', soul: 'What your hearts want' },
  sameNumber: (l) => `${l}: the same number, so you see things alike and share the same weak spots.`,
  sameFamily: (l) => `${l}: a natural fit.`,
  diffFamily: (l, a, x, b, y) => `${l}: different. ${a}'s is about ${THEME[x]}, ${b}'s about ${THEME[y]}. You learn from the difference, but it takes give and take.`,
  numberTerm: (what, na, nb, fam) => `${what} ${na} + ${nb}${fam ? `, ${fam} family` : ''}`,
  sameYear: (n) => `This year you are both in the same phase, a time of ${THEME[n]}, so you are in step.`,
  yearNote: (a, pa, b, pb) => `This year ${a} is in a time of ${THEME[pa]}, and ${b} in a time of ${THEME[pb]}.`,
  phaseTerm: (y, pa, pb) => `Personal Year ${pa}${pb === undefined ? '' : ` and ${pb}`} in ${y}`,
}
