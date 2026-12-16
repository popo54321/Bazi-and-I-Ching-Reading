// The Ming Gua (命卦, life trigram) from the birth year, and the year of a year pillar.
import { BRANCHES, STEMS, type Branch, type Stem } from '../../core/ganzhi/index.ts'

// ---------- Ming Gua (命卦, life trigram) ----------

export interface MingGua {
  number: number
  trigram: string
  group: 'East' | 'West'
  /** The trigram's own direction (伏位). */
  direction: string
  /** Best direction for wealth and health (生氣). */
  bestDirection: string
}

const GUA: Record<number, { trigram: string; direction: string; best: string }> = {
  1: { trigram: '坎 Kan', direction: 'North', best: 'South-east' },
  2: { trigram: '坤 Kun', direction: 'South-west', best: 'North-east' },
  3: { trigram: '震 Zhen', direction: 'East', best: 'South' },
  4: { trigram: '巽 Xun', direction: 'South-east', best: 'North' },
  6: { trigram: '乾 Qian', direction: 'North-west', best: 'West' },
  7: { trigram: '兌 Dui', direction: 'West', best: 'North-west' },
  8: { trigram: '艮 Gen', direction: 'North-east', best: 'South-west' },
  9: { trigram: '離 Li', direction: 'South', best: 'East' },
}

/** `baziYear` is the Gregorian year whose Start of Spring began the birth year. */
export function mingGua(baziYear: number, gender: 'male' | 'female'): MingGua {
  const r = ((baziYear % 9) + 9) % 9
  let n = gender === 'male' ? (11 - r) % 9 : (r + 4) % 9
  if (n === 0) n = 9
  if (n === 5) n = gender === 'male' ? 2 : 8
  const g = GUA[n]
  return { number: n, trigram: g.trigram, group: [1, 3, 4, 9].includes(n) ? 'East' : 'West', direction: g.direction, bestDirection: g.best }
}

/** Gregorian year of a year pillar, the nearest one at or before `approxYear`. */
export function yearOfPillar(stem: Stem, branch: Branch, approxYear: number): number {
  for (let y = approxYear; y > approxYear - 60; y--) {
    if (STEMS[(((y - 4) % 10) + 10) % 10] === stem && BRANCHES[(((y - 4) % 12) + 12) % 12] === branch) return y
  }
  return approxYear
}
