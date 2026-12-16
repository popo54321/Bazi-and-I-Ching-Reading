// The shapes of the words in plainView.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { NumerologyMatchPlainWords } from '../arts/numerology/matchWords'
import type { ThaiMatchPlainWords } from '../arts/thai/matchWords'
import type { VedicMatchPlainWords } from '../arts/vedic/matchWords'
import type { ZiweiMatchPlainWords } from '../arts/ziwei/matchWords'
import type { NineStarMatchPlainWords } from '../arts/ninestar/matchWords'
import type { FlyingStarsMatchPlainWords } from '../arts/flyingstars/matchWords'
import type { SajuMatchPlainWords } from '../arts/saju/matchWords'
import type { BaziMatchPlainWords } from '../arts/bazi/matchWords'
import type { Aspect } from '../arts/western/western'
import type { BranchKind } from './kinds'
import type { ArtId } from '../arts/ids'

export interface MatchPlainWords extends BaziMatchPlainWords, NumerologyMatchPlainWords, ThaiMatchPlainWords, VedicMatchPlainWords, NineStarMatchPlainWords, ZiweiMatchPlainWords, FlyingStarsMatchPlainWords, SajuMatchPlainWords {
  // The page
  looksAt: (method: string) => string
  details: (art: string) => string
  compared: (method: string) => string
  method: Record<ArtId, string> & { vedicWork: string; westernWork: string; vedicKin: string; westernKin: string }

  // Bazi and Saju: branches, stems and elements
  branch: Record<BranchKind, string>
  branchTerm: Record<BranchKind, string>
  dayBranch: (love: boolean, kind: BranchKind) => string
  dayTerm: (x: string, y: string, love: boolean, kind: BranchKind) => string
  yearAnimals: (x: string, y: string, kind: BranchKind) => string
  yearTerm: (x: string, y: string, kind: BranchKind) => string

  // Hindu and Western
  noTimes: string

  // Western
  point: Record<Aspect['a'], string>
  verb: Record<Aspect['name'], string>
  contact: (a: string, pa: string, verb: string, b: string, pb: string) => string
  contactTerm: (pa: string, name: string, pb: string, orb: string) => string
  lighter: (n: number, easy: boolean) => string
  lighterTerm: string
  sameElement: Record<'Sun' | 'Moon', string>
  complement: Record<'Sun' | 'Moon', string>
  elementTerm: (body: 'Sun' | 'Moon', x: string, y?: string) => string
}
